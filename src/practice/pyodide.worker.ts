/// <reference lib="webworker" />
// Runs user Python in Pyodide, off the main thread, so an infinite loop can be
// killed by terminating the worker.
import { PY_HARNESS } from './harness';

export const PYODIDE_VERSION = '0.27.7';
const PYODIDE_BASE = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

interface PyodideLike {
  runPython(code: string): unknown;
  globals: { get(name: string): unknown; set(name: string, value: unknown): void };
}

let pyodideReady: Promise<PyodideLike> | null = null;

function loadRuntime(): Promise<PyodideLike> {
  if (!pyodideReady) {
    pyodideReady = (async () => {
      const mod = (await import(/* @vite-ignore */ `${PYODIDE_BASE}pyodide.mjs`)) as {
        loadPyodide: (opts: { indexURL: string }) => Promise<PyodideLike>;
      };
      const py = await mod.loadPyodide({ indexURL: PYODIDE_BASE });
      py.runPython(PY_HARNESS);
      return py;
    })();
    pyodideReady.catch(() => {
      pyodideReady = null;
    });
  }
  return pyodideReady;
}

export type WorkerRequest =
  | { type: 'init' }
  | {
      type: 'run';
      id: number;
      code: string;
      functionName: string;
      tests: unknown[];
      paramKinds: string[];
      returnKind: string;
      compare: string;
      mode: string;
    }
  | {
      type: 'trace';
      id: number;
      code: string;
      functionName: string;
      args: unknown[];
      paramKinds: string[];
      mode: string;
    };

export type WorkerResponse =
  | { type: 'ready' }
  | { type: 'init-error'; message: string }
  | { type: 'result'; id: number; results: unknown[] }
  | { type: 'compile-error'; id: number; message: string }
  | { type: 'trace-result'; id: number; trace: unknown };

const ctx = self as unknown as DedicatedWorkerGlobalScope;

ctx.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const msg = event.data;
  if (msg.type === 'init') {
    try {
      await loadRuntime();
      ctx.postMessage({ type: 'ready' } satisfies WorkerResponse);
    } catch (err) {
      ctx.postMessage({
        type: 'init-error',
        message: err instanceof Error ? err.message : String(err),
      } satisfies WorkerResponse);
    }
    return;
  }

  if (msg.type === 'run' || msg.type === 'trace') {
    const py = await loadRuntime();
    py.globals.set('_user_code', msg.code);
    try {
      // Fresh namespace per run, seeded with the harness globals (ListNode, TreeNode, imports).
      py.runPython(`
_ns = {k: v for k, v in globals().items() if not k.startswith("_user")}
exec(compile(_user_code, "<user>", "exec"), _ns)
`);
    } catch (err) {
      const raw = err instanceof Error ? err.message : String(err);
      // Keep only the user-facing part of the traceback.
      const idx = raw.indexOf('File "<user>"');
      ctx.postMessage({
        type: 'compile-error',
        id: msg.id,
        message: (idx >= 0 ? raw.slice(idx) : raw).replace('File "<user>", ', '').trim(),
      } satisfies WorkerResponse);
      return;
    }
    if (msg.type === 'trace') {
      py.globals.set('_fn_name', msg.functionName);
      py.globals.set('_args_json', JSON.stringify(msg.args));
      py.globals.set('_kinds_json', JSON.stringify(msg.paramKinds));
      py.globals.set('_mode', msg.mode);
      try {
        const out = py.runPython(`_algostage_trace(_ns, _fn_name, _args_json, _kinds_json, _mode)`) as string;
        ctx.postMessage({ type: 'trace-result', id: msg.id, trace: JSON.parse(out) } satisfies WorkerResponse);
      } catch (err) {
        ctx.postMessage({
          type: 'compile-error',
          id: msg.id,
          message: err instanceof Error ? err.message : String(err),
        } satisfies WorkerResponse);
      }
      return;
    }
    py.globals.set('_fn_name', msg.functionName);
    py.globals.set('_tests_json', JSON.stringify(msg.tests));
    py.globals.set('_kinds_json', JSON.stringify(msg.paramKinds));
    py.globals.set('_ret_kind', msg.returnKind);
    py.globals.set('_cmp', msg.compare);
    py.globals.set('_mode', msg.mode);
    try {
      const out = py.runPython(
        `_algostage_run(_ns, _fn_name, _tests_json, _kinds_json, _ret_kind, _cmp, _mode)`
      ) as string;
      ctx.postMessage({ type: 'result', id: msg.id, results: JSON.parse(out) } satisfies WorkerResponse);
    } catch (err) {
      ctx.postMessage({
        type: 'compile-error',
        id: msg.id,
        message: err instanceof Error ? err.message : String(err),
      } satisfies WorkerResponse);
    }
  }
};
