import type { PracticeProblem, PracticeTest } from '../content/types';
import type { WorkerRequest, WorkerResponse } from './pyodide.worker';

export interface TestResult {
  ok: boolean;
  actual?: unknown;
  error?: string;
  stdout?: string;
  ms?: number;
}

export type RunOutcome =
  | { kind: 'results'; results: TestResult[]; tests: PracticeTest[] }
  | { kind: 'compile-error'; message: string }
  | { kind: 'timeout'; seconds: number }
  | { kind: 'runtime-unavailable'; message: string };

export type RuntimeStatus = 'idle' | 'loading' | 'ready' | 'error';

/** One recorded line of execution. Values use the snapshot encoding from the Python tracer. */
export interface TraceStep {
  line: number;
  event: 'call' | 'line' | 'return';
  func: string;
  depth: number;
  locals: Record<string, unknown>;
  ret?: unknown;
}

export interface TraceData {
  steps: TraceStep[];
  truncated: boolean;
  error: string | null;
  result: unknown;
  stdout: string;
}

export type TraceOutcome =
  | { kind: 'trace'; trace: TraceData }
  | { kind: 'compile-error'; message: string }
  | { kind: 'timeout'; seconds: number }
  | { kind: 'runtime-unavailable'; message: string };

const RUN_TIMEOUT_MS = 6000;

/**
 * Owns one Pyodide worker. Runs are serialized; a run that exceeds the time
 * limit kills the worker (the only way to stop an infinite loop) and a fresh
 * one is started for the next run.
 */
class PythonRunner {
  private worker: Worker | null = null;
  private ready: Promise<void> | null = null;
  private nextId = 1;
  private queue: Promise<unknown> = Promise.resolve();
  private listeners = new Set<(s: RuntimeStatus) => void>();
  status: RuntimeStatus = 'idle';

  onStatus(fn: (s: RuntimeStatus) => void): () => void {
    this.listeners.add(fn);
    fn(this.status);
    return () => this.listeners.delete(fn);
  }

  private setStatus(s: RuntimeStatus) {
    this.status = s;
    this.listeners.forEach((fn) => fn(s));
  }

  /** Start downloading Python in the background (call early, e.g. on page open). */
  warmUp(): Promise<void> {
    if (this.ready) return this.ready;
    this.setStatus('loading');
    const worker = new Worker(new URL('./pyodide.worker.ts', import.meta.url), { type: 'module' });
    this.worker = worker;
    this.ready = new Promise<void>((resolve, reject) => {
      const onMsg = (e: MessageEvent<WorkerResponse>) => {
        if (e.data.type === 'ready') {
          worker.removeEventListener('message', onMsg);
          this.setStatus('ready');
          resolve();
        } else if (e.data.type === 'init-error') {
          worker.removeEventListener('message', onMsg);
          this.reset('error');
          reject(new Error(e.data.message));
        }
      };
      worker.addEventListener('message', onMsg);
      worker.postMessage({ type: 'init' } satisfies WorkerRequest);
    });
    return this.ready;
  }

  private reset(status: RuntimeStatus) {
    this.worker?.terminate();
    this.worker = null;
    this.ready = null;
    this.setStatus(status);
  }

  /** Record a line-by-line execution trace of `code` on one test's arguments. */
  trace(problem: PracticeProblem, code: string, args: unknown[]): Promise<TraceOutcome> {
    const job = this.queue.then(() => this.traceNow(problem, code, args));
    this.queue = job.catch(() => undefined);
    return job;
  }

  private async traceNow(problem: PracticeProblem, code: string, args: unknown[]): Promise<TraceOutcome> {
    try {
      await this.warmUp();
    } catch (err) {
      return {
        kind: 'runtime-unavailable',
        message: 'Could not load the Python runtime. ' + (err instanceof Error ? `(${err.message})` : ''),
      };
    }
    const worker = this.worker!;
    const id = this.nextId++;
    return new Promise<TraceOutcome>((resolve) => {
      const timer = setTimeout(() => {
        worker.removeEventListener('message', onMsg);
        this.reset('idle');
        void this.warmUp().catch(() => undefined);
        resolve({ kind: 'timeout', seconds: RUN_TIMEOUT_MS / 1000 });
      }, RUN_TIMEOUT_MS);
      const onMsg = (e: MessageEvent<WorkerResponse>) => {
        const data = e.data;
        if ((data.type === 'trace-result' || data.type === 'compile-error') && data.id === id) {
          clearTimeout(timer);
          worker.removeEventListener('message', onMsg);
          if (data.type === 'compile-error') resolve({ kind: 'compile-error', message: data.message });
          else resolve({ kind: 'trace', trace: data.trace as TraceData });
        }
      };
      worker.addEventListener('message', onMsg);
      worker.postMessage({
        type: 'trace',
        id,
        code,
        functionName: problem.functionName,
        args,
        paramKinds: problem.paramKinds ?? [],
        mode: problem.mode ?? 'function',
      } satisfies WorkerRequest);
    });
  }

  run(problem: PracticeProblem, code: string, tests: PracticeTest[]): Promise<RunOutcome> {
    const job = this.queue.then(() => this.runNow(problem, code, tests));
    this.queue = job.catch(() => undefined);
    return job;
  }

  private async runNow(problem: PracticeProblem, code: string, tests: PracticeTest[]): Promise<RunOutcome> {
    try {
      await this.warmUp();
    } catch (err) {
      return {
        kind: 'runtime-unavailable',
        message:
          'Could not load the Python runtime. Check your internet connection and try again. ' +
          (err instanceof Error ? `(${err.message})` : ''),
      };
    }
    const worker = this.worker!;
    const id = this.nextId++;

    return new Promise<RunOutcome>((resolve) => {
      const timer = setTimeout(() => {
        worker.removeEventListener('message', onMsg);
        // Kill the runaway worker; the next run will boot a fresh one.
        this.reset('idle');
        void this.warmUp().catch(() => undefined);
        resolve({ kind: 'timeout', seconds: RUN_TIMEOUT_MS / 1000 });
      }, RUN_TIMEOUT_MS);

      const onMsg = (e: MessageEvent<WorkerResponse>) => {
        const data = e.data;
        if ((data.type === 'result' || data.type === 'compile-error') && data.id === id) {
          clearTimeout(timer);
          worker.removeEventListener('message', onMsg);
          if (data.type === 'compile-error') resolve({ kind: 'compile-error', message: data.message });
          else resolve({ kind: 'results', results: data.results as TestResult[], tests });
        }
      };
      worker.addEventListener('message', onMsg);
      worker.postMessage({
        type: 'run',
        id,
        code,
        functionName: problem.functionName,
        tests,
        paramKinds: problem.paramKinds ?? [],
        returnKind: problem.returnKind ?? 'plain',
        compare: problem.compare ?? 'exact',
        mode: problem.mode ?? 'function',
      } satisfies WorkerRequest);
    });
  }
}

export const pythonRunner = new PythonRunner();
