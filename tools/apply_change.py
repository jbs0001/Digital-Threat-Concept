"""Apply an approved change request to the SysML v2 model.

  python tools/apply_change.py ECR-004            apply a request held in changes/changes.json
  python tools/apply_change.py draft.json         add and apply a draft exported from the console
  add --check to see the effect without writing anything

Values, requirement limits and revisions change in the model text. Run
tools/build_all.sh afterwards so that everything else follows.
"""
import json, re, sys
from modelio import ROOT, load, evaluate, check

args = [a for a in sys.argv[1:] if a != "--check"]
dry = "--check" in sys.argv
path = ROOT / "changes/changes.json"
book = json.load(open(path))
if args[0].endswith(".json"):
    ecr = json.load(open(args[0]))
    if any(e["id"] == ecr["id"] for e in book["ecrs"]):
        sys.exit(f"{ecr['id']} already exists")
    book["ecrs"].append({"reqs": {}, "limits": {}, **{k: v for k, v in ecr.items() if k != "effect"}})
    ecr = book["ecrs"][-1]
else:
    ecr = next((e for e in book["ecrs"] if e["id"] == args[0]), None) or sys.exit(f"no request {args[0]}")
if ecr["status"] == "Rejected":
    sys.exit(f"{ecr['id']} was rejected")
if ecr["status"] == "Approved":
    sys.exit(f"{ecr['id']} is already in the model")
model, _ = load()
now = evaluate(model)
for n, (old, new) in ecr["params"].items():
    if n not in model["params"]:
        sys.exit(f"unknown parameter {n}")
    if abs(now[n] - old) > 1e-9:
        sys.exit(f"{n} is {now[n]} in the model, but the request was written against {old}. Update the request first.")
limits = {i: v[1] for i, v in ecr.get("limits", {}).items()}
new = evaluate(model, {n: v[1] for n, v in ecr["params"].items()})
bad = []
for i, r in model["reqs"].items():
    a, b = check(r, now), check({**r, "constraint": [*r["constraint"][:2], limits[i]]} if i in limits else r, new)
    if a != b:
        print(i, "passes" if b else "FAILS", "after the change:", r["constraint"][0], round(new[r["constraint"][0]], 3))
    if a and not b:
        bad.append(i)
if dry:
    sys.exit(0)
if bad and "--accept-failures" not in sys.argv:
    sys.exit(f"Not applied. {len(bad)} requirements would fail: {', '.join(bad)}")
f = ROOT / "model/02_CAIRN_Parameters.sysml"
s = f.read_text()
for n, (_, v) in ecr["params"].items():
    s, k = re.subn(rf"(attribute {n} : Real = )[^{{]+?( \{{)", rf"\g<1>{float(v)}\2", s)
    assert k == 1
f.write_text(s)
f = ROOT / "model/05_CAIRN_Requirements.sysml"
s = f.read_text()
for i, (old, new, was, *now_text) in ecr["reqs"].items():
    r = model["reqs"][i]
    if r["rev"] != old:
        sys.exit(f"{i} is at revision {r['rev']}, not {old}")
    a = s.index(f"requirement <'{i}'>")
    b = s.index("@Control", a)
    e = s.index("\n", b)
    s = s[:a] + s[a:b].replace(was, now_text[0]) + s[b:e].replace(f'rev = "{old}"', f'rev = "{new}"') + s[e:]
for i, v in limits.items():
    a = s.index("require constraint", s.index(f"requirement <'{i}'>"))
    e = s.index("}", a)
    s = s[:a] + re.sub(r"[\d.]+(?= $)", str(float(v)), s[a:e]) + s[e:]
f.write_text(s)
ecr["status"] = "Approved"
json.dump(book, open(path, "w"), indent=1)
print(ecr["id"], "applied. Run tools/build_all.sh next.")
