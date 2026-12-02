// Python test harness shared by the in-browser runner (Pyodide) and the
// offline verifier (scripts/verify-practice.ts, which uses local python3).
// Keep it dependency-free and Python 3.10+ compatible.

export const PY_HARNESS = String.raw`
import json as _json, io as _io, sys as _sys, time as _time, traceback as _tb, copy as _copy
from typing import List, Optional, Dict, Tuple, Set
import collections, heapq, math, bisect, functools, itertools, string, re
from collections import defaultdict, deque, Counter, OrderedDict
from heapq import heappush, heappop, heapify
from functools import lru_cache, cache
from math import inf

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next
    def __repr__(self):
        return "ListNode(" + repr(_from_list_node(self)) + ")"

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right
    def __repr__(self):
        return "TreeNode(" + repr(_from_tree(self)) + ")"

def _to_list_node(arr):
    dummy = ListNode()
    cur = dummy
    for v in (arr or []):
        cur.next = ListNode(v)
        cur = cur.next
    return dummy.next

def _from_list_node(node):
    out, steps = [], 0
    while node is not None:
        out.append(node.val)
        node = node.next
        steps += 1
        if steps > 100000:
            raise RuntimeError("Linked list looks cyclic (more than 100000 nodes).")
    return out

def _to_tree(arr):
    if not arr or arr[0] is None:
        return None
    root = TreeNode(arr[0])
    q = deque([root])
    i = 1
    while q and i < len(arr):
        node = q.popleft()
        if i < len(arr) and arr[i] is not None:
            node.left = TreeNode(arr[i]); q.append(node.left)
        i += 1
        if i < len(arr) and arr[i] is not None:
            node.right = TreeNode(arr[i]); q.append(node.right)
        i += 1
    return root

def _from_tree(root):
    if root is None:
        return []
    out, q = [], deque([root])
    while q:
        node = q.popleft()
        if node is None:
            out.append(None)
            continue
        out.append(node.val)
        q.append(node.left)
        q.append(node.right)
    while out and out[-1] is None:
        out.pop()
    return out

def _convert_in(v, kind):
    if kind == "list_node":
        return _to_list_node(v)
    if kind == "tree_node":
        return _to_tree(v)
    return v

def _convert_out(v, kind):
    if kind == "list_node":
        return _from_list_node(v)
    if kind == "tree_node":
        return _from_tree(v)
    if isinstance(v, (ListNode,)):
        return _from_list_node(v)
    if isinstance(v, (TreeNode,)):
        return _from_tree(v)
    return v

def _jsonable(v):
    return _json.loads(_json.dumps(v, default=lambda o: sorted(o) if isinstance(o, (set, frozenset)) else str(o)))

def _key(x):
    return _json.dumps(x, sort_keys=True)

def _normalize(v, mode):
    if mode == "unordered" and isinstance(v, list):
        return sorted(v, key=_key)
    if mode == "nested_unordered" and isinstance(v, list):
        inner = [sorted(x, key=_key) if isinstance(x, list) else x for x in v]
        return sorted(inner, key=_key)
    return v

def _equal(actual, expected, mode):
    if mode == "float":
        try:
            return abs(float(actual) - float(expected)) <= 1e-5
        except Exception:
            return False
    return _normalize(actual, mode) == _normalize(expected, mode)

def _short_tb(exc):
    # Show only the learner's own frames, then the error line.
    frames = [f for f in _tb.extract_tb(exc.__traceback__) if f.filename == "<user>"]
    lines = ["line %d, in %s\n    %s" % (f.lineno, f.name, (f.line or "").strip()) for f in frames[-4:]]
    lines.append("".join(_tb.format_exception_only(type(exc), exc)).strip())
    return "\n".join(lines)

class Node:
    """Graph node (clone-graph style)."""
    def __init__(self, val=0, neighbors=None):
        self.val = val
        self.neighbors = neighbors if neighbors is not None else []
    def __repr__(self):
        return "Node(" + repr(self.val) + ")"

_INPUT_IDS = set()

def _to_graph(adj):
    # Adjacency list, nodes numbered 1..n; returns node 1.
    if not adj:
        return None
    nodes = [Node(i + 1) for i in range(len(adj))]
    for i, nbrs in enumerate(adj):
        nodes[i].neighbors = [nodes[j - 1] for j in nbrs]
    for n in nodes:
        _INPUT_IDS.add(id(n))
    return nodes[0]

def _from_graph(node):
    if node is None:
        return []
    seen = {node.val: node}
    q = deque([node])
    while q:
        cur = q.popleft()
        if id(cur) in _INPUT_IDS:
            raise RuntimeError("You returned an original node. Build new nodes so the result is a deep copy.")
        for nb in cur.neighbors:
            if nb.val not in seen:
                seen[nb.val] = nb
                q.append(nb)
    return [[nb.val for nb in seen[i].neighbors] if i in seen else [] for i in range(1, max(seen) + 1)]

def _to_cyclic_list(spec):
    # {"values": [...], "pos": p}: tail links to index p (-1 = no cycle).
    vals = spec.get("values", []) if isinstance(spec, dict) else spec
    pos = spec.get("pos", -1) if isinstance(spec, dict) else -1
    head = _to_list_node(vals)
    if head is not None and pos is not None and pos >= 0:
        target, tail, i, cur = None, None, 0, head
        while cur is not None:
            if i == pos:
                target = cur
            tail = cur
            cur = cur.next
            i += 1
        tail.next = target
    return head

def _find_tree_node(root, val):
    q = deque([root] if root else [])
    while q:
        n = q.popleft()
        if n.val == val:
            return n
        if n.left: q.append(n.left)
        if n.right: q.append(n.right)
    return None

def _convert_args(args, param_kinds):
    out, last_tree = [], None
    for i, a in enumerate(args):
        kind = param_kinds[i] if i < len(param_kinds) else "plain"
        if kind == "tree_node":
            last_tree = _to_tree(a)
            out.append(last_tree)
        elif kind == "tree_node_ref":
            out.append(_find_tree_node(last_tree, a))
        elif kind == "cyclic_list":
            out.append(_to_cyclic_list(a))
        elif kind == "list_node_array":
            out.append([_to_list_node(x) for x in a])
        elif kind == "graph":
            out.append(_to_graph(a))
        else:
            out.append(_convert_in(a, kind))
    return out

def _convert_result(v, kind):
    if kind == "node_val":
        return None if v is None else v.val
    if kind == "graph":
        return _from_graph(v)
    return _convert_out(v, kind)

def _run_design(ns, class_name, t):
    # LeetCode design format: args = [operations, arguments], expected = outputs.
    ops, op_args = t.get("args", [[], []])
    cls = ns.get(class_name)
    if cls is None:
        raise RuntimeError("Could not find a class named " + class_name + ". Keep the class name from the starter code.")
    obj = cls(*op_args[0])
    outs = [None]
    for op, a in zip(ops[1:], op_args[1:]):
        outs.append(_jsonable(_convert_out(getattr(obj, op)(*a), "plain")))
    return outs

def _design_equal(actual, expected, mode):
    if mode != "float":
        return actual == expected
    if not isinstance(actual, list) or not isinstance(expected, list) or len(actual) != len(expected):
        return False
    for a, e in zip(actual, expected):
        if e is None or a is None:
            if a != e:
                return False
        elif not _equal(a, e, "float"):
            return False
    return True

def _algostage_run(ns, fn_name, tests_json, param_kinds_json, return_kind, compare, mode="function"):
    tests = _json.loads(tests_json)
    param_kinds = _json.loads(param_kinds_json) or []
    if mode == "design":
        results = []
        for t in tests:
            buf = _io.StringIO()
            old = _sys.stdout
            _sys.stdout = buf
            start = _time.perf_counter()
            try:
                actual = _run_design(ns, fn_name, _copy.deepcopy(t))
                elapsed = (_time.perf_counter() - start) * 1000
                _sys.stdout = old
                ok = _design_equal(actual, t.get("expected"), compare or "exact")
                results.append({"ok": ok, "actual": actual, "ms": round(elapsed, 2), "stdout": buf.getvalue()[:2000]})
            except Exception as exc:
                _sys.stdout = old
                results.append({"ok": False, "error": _short_tb(exc), "stdout": buf.getvalue()[:2000]})
        return _json.dumps(results)
    fn = ns.get(fn_name)
    if fn is None or not callable(fn):
        sol = ns.get("Solution")
        if sol is not None and hasattr(sol, fn_name):
            fn = getattr(sol(), fn_name)
    if fn is None or not callable(fn):
        return _json.dumps([{"ok": False, "error": "Could not find a function named " + fn_name + "(...). Keep the function name from the starter code."}])
    results = []
    for t in tests:
        args = _copy.deepcopy(t.get("args", []))
        _INPUT_IDS.clear()
        buf = _io.StringIO()
        old = _sys.stdout
        _sys.stdout = buf
        start = _time.perf_counter()
        try:
            conv = _convert_args(args, param_kinds)
            out = fn(*conv)
            elapsed = (_time.perf_counter() - start) * 1000
            _sys.stdout = old
            actual = _jsonable(_convert_result(out, return_kind or "plain"))
            ok = _equal(actual, t.get("expected"), compare or "exact")
            results.append({"ok": ok, "actual": actual, "ms": round(elapsed, 2), "stdout": buf.getvalue()[:2000]})
        except Exception as exc:
            _sys.stdout = old
            results.append({"ok": False, "error": _short_tb(exc), "stdout": buf.getvalue()[:2000]})
    return _json.dumps(results)

# ---------------------------------------------------------------------------
# Execution tracer: records every line the learner's code runs, with a
# JSON-safe snapshot of local variables, so the UI can replay it visually.
# ---------------------------------------------------------------------------
import types as _types

class _TraceLimit(Exception):
    pass

def _short_repr(v):
    r = repr(v)
    return r if len(r) <= 60 else r[:57] + "..."

def _safe_list_items(node, limit=40):
    out, seen = [], set()
    while node is not None and len(out) < limit:
        if id(node) in seen:
            return out, True
        seen.add(id(node))
        out.append(_snap(node.val, 3))
        node = node.next
    return out, False

def _snap(v, depth=0):
    if v is None or isinstance(v, bool) or isinstance(v, int):
        return v
    if isinstance(v, float):
        if v != v or v in (float("inf"), float("-inf")):
            return {"__t": "num", "repr": repr(v)}
        return v
    if isinstance(v, str):
        return v if len(v) <= 200 else v[:200] + "..."
    if isinstance(v, ListNode):
        items, cyc = _safe_list_items(v)
        return {"__t": "list_node", "items": items, "cycle": cyc}
    if isinstance(v, TreeNode):
        try:
            return {"__t": "tree", "items": [_snap(x, 3) for x in _from_tree(v)[:63]]}
        except Exception:
            return {"__t": "ref", "repr": "TreeNode(" + repr(v.val) + ")"}
    if isinstance(v, Node):
        return {"__t": "ref", "repr": "Node(" + repr(v.val) + ")"}
    if depth > 2:
        return {"__t": "ref", "repr": _short_repr(v)}
    if isinstance(v, (list, tuple, deque)):
        items = list(v)
        return {"__t": "list", "kind": type(v).__name__, "items": [_snap(x, depth + 1) for x in items[:60]], "len": len(items)}
    if isinstance(v, (set, frozenset)):
        items = sorted(v, key=repr)
        return {"__t": "set", "items": [_snap(x, depth + 1) for x in items[:60]], "len": len(items)}
    if isinstance(v, dict):
        items = list(v.items())
        return {"__t": "dict", "items": [[_snap(k, depth + 1), _snap(x, depth + 1)] for k, x in items[:40]], "len": len(items)}
    return {"__t": "ref", "repr": _short_repr(v)}

_SKIP_TYPES = (_types.FunctionType, _types.BuiltinFunctionType, _types.MethodType, _types.ModuleType, type)

def _snap_locals(frame):
    out = {}
    for k, v in frame.f_locals.items():
        if k.startswith("__") or isinstance(v, _SKIP_TYPES):
            continue
        if k == "self" and hasattr(v, "__dict__"):
            out["self"] = {"__t": "obj", "cls": type(v).__name__,
                           "attrs": [[a, _snap(x)] for a, x in list(vars(v).items())[:12] if not isinstance(x, _SKIP_TYPES)]}
            continue
        out[k] = _snap(v)
    return out

def _user_depth(frame):
    d = 0
    while frame is not None:
        if frame.f_code.co_filename == "<user>":
            d += 1
        frame = frame.f_back
    return d

def _algostage_trace(ns, fn_name, args_json, kinds_json, mode="function", max_steps=400):
    args = _json.loads(args_json)
    kinds = _json.loads(kinds_json) or []
    steps = []
    state = {"truncated": False}

    def tracer(frame, event, arg):
        if frame.f_code.co_filename != "<user>":
            return None
        if event in ("call", "line", "return"):
            if len(steps) >= max_steps:
                state["truncated"] = True
                raise _TraceLimit()
            step = {"line": frame.f_lineno, "event": event, "func": frame.f_code.co_name,
                    "depth": _user_depth(frame), "locals": _snap_locals(frame)}
            if event == "return":
                step["ret"] = _snap(arg)
            steps.append(step)
        return tracer

    buf = _io.StringIO()
    old = _sys.stdout
    _sys.stdout = buf
    result, error = None, None
    try:
        if mode == "design":
            ops, op_args = args
            cls = ns.get(fn_name)
            _sys.settrace(tracer)
            obj = cls(*op_args[0])
            outs = [None]
            for op, a in zip(ops[1:], op_args[1:]):
                outs.append(_snap(getattr(obj, op)(*a)))
            _sys.settrace(None)
            result = outs
        else:
            fn = ns.get(fn_name)
            if fn is None or not callable(fn):
                raise RuntimeError("Could not find a function named " + fn_name + "(...).")
            _INPUT_IDS.clear()
            conv = _convert_args(_copy.deepcopy(args), kinds)
            _sys.settrace(tracer)
            out = fn(*conv)
            _sys.settrace(None)
            result = _snap(out)
    except _TraceLimit:
        _sys.settrace(None)
    except Exception as exc:
        _sys.settrace(None)
        error = _short_tb(exc)
    finally:
        _sys.settrace(None)
        _sys.stdout = old
    return _json.dumps({"steps": steps, "truncated": state["truncated"], "error": error,
                        "result": result, "stdout": buf.getvalue()[:2000]})
`;
