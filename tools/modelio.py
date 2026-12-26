"""Read the CAIRN SysML v2 text model into plain data and evaluate its formulas.

The model files are the source of truth. Nothing here holds a requirement, a
parameter or a link of its own.
"""
import re
from math import log10, sin, sqrt
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FN = {"log10": log10, "sqrt": sqrt, "sin": sin, "max": max, "__builtins__": {}}


def _doc(block):
    m = re.search(r"doc /\* (.*?) \*/", block, re.S)
    return " ".join(m.group(1).split()) if m else ""


def _blocks(text, pattern):
    """Yield (match, body, line) for each `pattern {` with balanced braces."""
    for m in re.finditer(pattern, text):
        i, depth = m.end(), 1
        while depth:
            depth += {"{": 1, "}": -1}.get(text[i], 0)
            i += 1
        yield m, text[m.end():i - 1], text.count("\n", 0, m.start()) + 1


def load(root=ROOT / "model"):
    src = {p.name: p.read_text() for p in sorted(Path(root).glob("*.sysml"))}
    f = lambda k: next((n, t) for n, t in src.items() if k in n)
    out = {"params": {}, "measures": {}, "needs": {}, "reqs": {}, "tcs": {}, "usecases": {}, "parts": {},
           "derive": [], "satisfy": [], "verify": [], "files": list(src)}
    fn, t = f("Parameters")
    for m, b, ln in _blocks(t, r"attribute (\w+) : Real = ([^{]+?) \{"):
        meta = re.search(r'@(Parameter|Measure) \{ id = "([^"]+)"; unit = "([^"]+)"', b)
        d = {"id": meta[2], "name": m[1], "unit": meta[3], "expr": m[2], "doc": _doc(b), "file": fn, "line": ln}
        out["params" if meta[1] == "Parameter" else "measures"][m[1]] = d
    byname = {}
    fn, t = f("Needs")
    for m, b, ln in _blocks(t, r"requirement <'([\w-]+)'> (\w+) \{"):
        out["needs"][m[1]] = {"id": m[1], "name": m[2], "text": _doc(b), "file": fn, "line": ln,
                              "stakeholder": re.search(r"stakeholder source : (\w+)", b)[1]}
        byname[m[2]] = m[1]
    fn, t = f("Requirements")
    for m, b, ln in _blocks(t, r"requirement <'([\w-]+)'> (\w+) \{"):
        c = re.search(r"require constraint \{ baseline\.(\w+) (>=|<=) ([\d.]+) \}", b)
        out["reqs"][m[1]] = {"id": m[1], "name": m[2], "text": _doc(b), "file": fn, "line": ln,
                             "rev": re.search(r'rev = "(\w)"', b)[1], "method": re.search(r'method = "(\w)"', b)[1],
                             "constraint": [c[1], c[2], float(c[3])] if c else None}
        byname[m[2]] = m[1]
    ref = lambda q: byname[q.rsplit("::", 1)[-1]]
    fn, t = f("Traceability")
    for m, b, ln in _blocks(t, r"#derivation connection (\w+) \{"):
        o = ref(re.search(r"#original ::> ([\w:]+)", b)[1])
        out["derive"] += [[o, ref(d)] for d in re.findall(r"#derive ::> ([\w:]+)", b)]
    out["satisfy"] = [[ref(a), b] for a, b in re.findall(r"satisfy ([\w:]+) by CAIRN_Architecture::([\w.]+);", t)]
    fn, t = f("Verification")
    for m, b, ln in _blocks(t, r"verification <'([\w-]+)'> (\w+) \{"):
        out["tcs"][m[1]] = {"id": m[1], "name": m[2], "text": _doc(b), "kind": re.search(r'kind = "(\w+)"', b)[1],
                            "file": fn, "line": ln}
        out["verify"] += [[m[1], ref(q)] for q in re.findall(r"verify ([\w:]+);", b)]
    fn, t = f("UseCases")
    for m, b, ln in _blocks(t, r"use case <'([\w-]+)'> (\w+) \{"):
        out["usecases"][m[1]] = {"id": m[1], "name": m[2], "text": _doc(b), "file": fn, "line": ln,
                                 "subject": re.search(r"subject \w+ : (\w+)", b)[1],
                                 "actors": re.findall(r"actor \w+ : (\w+)", b),
                                 "objective": _doc(b.split("objective", 1)[1]),
                                 "includes": re.findall(r"include use case (\w+)", b)}
    fn, t = f("Architecture")
    defs = {}
    for m, b, ln in _blocks(t, r"part def (\w+)(?: :> \w+)? \{"):
        defs[m[1]] = {"name": m[1], "doc": _doc(b), "file": fn, "line": ln,
                      "ports": re.findall(r"port (\w+) : (~?)Ports::(\w+)", b),
                      "parts": re.findall(r"^\s+part (\w+) : (\w+)", b, re.M),
                      "connections": re.findall(r"connection (\w+) connect ([\w.]+) to ([\w.]+);", b)}
    out["partdefs"] = defs

    def walk(path, d):
        out["parts"][path] = {"path": path, "type": d, "doc": defs[d]["doc"], "file": fn, "line": defs[d]["line"]}
        for n, k in defs[d]["parts"]:
            walk(f"{path}.{n}", k)
    walk("network", "SurveillanceNetwork")
    walk("netsim", "NetworkSimulator")
    return out, src


def evaluate(model, overrides=None):
    v = {n: float(eval(p["expr"], FN)) for n, p in model["params"].items()}
    v.update(overrides or {})
    for n, m in model["measures"].items():
        v[n] = float(eval(m["expr"], FN, v))
    return v


def check(req, v):
    if not req["constraint"]:
        return None
    n, op, lim = req["constraint"]
    return v[n] >= lim if op == ">=" else v[n] <= lim


if __name__ == "__main__":
    m, _ = load()
    v = evaluate(m)
    for n, d in m["measures"].items():
        print(f'{d["id"]} {n:24s}{v[n]:14.5g} {d["unit"]}')
    for i, r in m["reqs"].items():
        c = check(r, v)
        if c is not None:
            print("ok  " if c else "FAIL", i, r["constraint"], round(v[r["constraint"][0]], 4))
    print({k: len(m[k]) for k in m})
