"""Build the document set and the digital thread.

Reads the model, evidence, change records, code, CAD and document sources.
Writes Word files, console data and an audit. Fails on an unknown identifier.
"""
import csv, html, json, re, sys
from collections import defaultdict
from pathlib import Path
import markdown
from modelio import ROOT, load, evaluate, check

model, SRC = load()
V = evaluate(model)
P, M, NEED, REQ, TC, UC, PART = (model[k] for k in ("params", "measures", "needs", "reqs", "tcs", "usecases", "parts"))
ev = json.load(open(ROOT / "evidence/network_scenarios.json"))
SCN = ev["scenarios"]
SWT = json.load(open(ROOT / "evidence/software_tests.json"))
ICE = json.load(open(ROOT / "evidence/ice_checks.json"))
SIM = json.load(open(ROOT / "evidence/simulator_validation.json"))
HWR = json.load(open(ROOT / "evidence/hardware_records.json"))["records"]
CHG = json.load(open(ROOT / "changes/changes.json"))
VER = defaultdict(list)
for t, r in model["verify"]:
    VER[t].append(r)
parents, children, sat = defaultdict(list), defaultdict(list), defaultdict(list)
for a, b in model["derive"]:
    parents[b].append(a); children[a].append(b)
for r, p in model["satisfy"]:
    sat[r].append(p)


# --- numbers -------------------------------------------------------------
def num(x, sig=3):
    if x == 0: return "0"
    if abs(x) < 1e-3: return f"{x:.1e}"
    if float(x).is_integer() and abs(x) < 1e6: return f"{x:,.0f}" if abs(x) >= 10000 else f"{x:.0f}"
    if 0.99 < x < 1: return f"{x:.6f}".rstrip("0")
    if abs(x) >= 1000: return f"{x:,.0f}" if abs(x) >= 10000 else f"{x:.0f}"
    r = f"{x:.{max(0, sig - 1 - int(__import__('math').floor(__import__('math').log10(abs(x)))))}f}"
    return r.rstrip("0").rstrip(".") if "." in r else r


U = {"1": "", "degC": " °C", "deg": "°", "m2": " m²", "us": " µs", "units": " units", "%": " %", "N.m": " N·m", "kN.m": " kN·m", "kg/m3": " kg/m³", "degC/W": " °C/W", "W/m2": " W/m²", "modules": " power modules", "aircraft": " aircraft", "sectors": " sectors"}
unit = lambda u: U.get(u, " " + u)
val = lambda n: num(V[n]) + unit((P.get(n) or M.get(n))["unit"])


# --- results -------------------------------------------------------------
RES = []          # verification case, requirement, text, state, source


def add(tc, req, text, state, src):
    RES.append({"tc": tc, "req": req, "text": text, "state": state, "source": src})


OPS = {">=": lambda a, b: a >= b, "<=": lambda a, b: a <= b}
S = lambda k, f: SCN[k][f]
steady_ok = lambda k: S(k, "rms_m") <= 50 and S(k, "continuity") >= .97 and S(k, "false_tracks_per_update") <= 1
NET = {("TC-NET-01", "SYS-050"): (f'{S("steady", "rms_m"):.1f} m RMS, limit 50 m', S("steady", "rms_m") <= 50),
       ("TC-NET-01", "SYS-080"): (f'{S("steady", "continuity"):.1%} of updates, limit 97 %', S("steady", "continuity") >= .97),
       ("TC-NET-01", "SYS-090"): (f'{S("steady", "false_tracks_per_update"):.2f} false tracks per update, limit 1', S("steady", "false_tracks_per_update") <= 1),
       ("TC-NET-02", "SYS-060"): (f'{S("manoeuvre", "rms_m"):.1f} m RMS, limit 100 m', S("manoeuvre", "rms_m") <= 100),
       ("TC-NET-02", "SYS-070"): (f'{S("manoeuvre", "speed_rms_ms"):.1f} m/s RMS, limit 20 m/s', S("manoeuvre", "speed_rms_ms") <= 20),
       ("TC-NET-03", "SYS-100"): (f'{S("unit_loss", "rms_m"):.1f} m RMS and {S("unit_loss", "continuity"):.1%} continuity with one unit out', steady_ok("unit_loss")),
       ("TC-NET-04", "SYS-140"): (f'Two units {S("two_units", "rms_m"):.1f} m, three units {S("three_units", "rms_m"):.1f} m, twelve units {S("twelve_units", "rms_m"):.1f} m, limit 50 m', all(steady_ok(k) for k in ("two_units", "three_units", "twelve_units"))),
       ("TC-NET-05", "SYS-040"): (f'{V["scanTime"]:.1f} s for each rotation as simulated, limit 5 s', V["scanTime"] <= 5)}
hw = {(r["tc"], x[0]): (r, x) for r in HWR for x in r["results"]}
for t, rs in VER.items():
    k = TC[t]["kind"]
    for r in rs:
        if k == "analysis":
            c = REQ[r]["constraint"]
            if c: add(t, r, f"{val(c[0])}, limit {'at least' if c[1] == '>=' else 'at most'} {num(c[2])}{unit((P.get(c[0]) or M.get(c[0]))['unit'])}", "Pass" if check(REQ[r], V) else "Fail", "Model constraint")
            else: add(t, r, "Analysis not finished", "Planned", "None")
        elif k == "software":
            ts = [x for x in SWT["tests"] if r in x["reqs"]]
            if ts: add(t, r, f"{sum(x['cases'] - x['failed'] for x in ts)} of {sum(x['cases'] for x in ts)} test cases passed", "Fail" if any(x["failed"] for x in ts) else "Pass", "Executed software test")
            else: add(t, r, "No test found", "Planned", "None")
        elif k == "network":
            x, ok = NET[t, r]
            add(t, r, x, ok if isinstance(ok, str) else "Pass" if ok else "Fail", "Executed simulation")
        elif (t, r) in hw:
            rec, x = hw[t, r]
            add(t, r, f"{x[1]}: {num(x[2])} {x[3]}, limit {'at least' if x[4] == '>=' else 'at most'} {num(x[5])}", "Pass" if OPS[x[4]](x[2], x[5]) else "Fail", "Notional record")
        elif t == "TC-INS-02":
            add(t, r, "Accredited with limits, CAIRN-MSV-004", "Pass" if all(s["pass"] for s in SIM) else "Fail", "Notional review of executed checks")
        else: add(t, r, "Not run yet", "Planned", "None")


def verdict(r):
    s = [x["state"] for x in RES if x["req"] == r]
    if not s: return "No verification"
    if "Fail" in s: return "Fail"
    if set(s) == {"Pass"}: return "Pass"
    return "Planned" if set(s) == {"Planned"} else "Partial"


VD = {r: verdict(r) for r in REQ}

# --- document tokens -----------------------------------------------------
MN = {"A": "Analysis", "T": "Test", "I": "Inspection", "D": "Demonstration"}
tbl = lambda head, rows: "\n" + "| " + " | ".join(head) + " |\n|" + "---|" * len(head) + "\n" + "\n".join("| " + " | ".join(str(c).replace("|", "/") for c in r) + " |" for r in rows) + "\n"
uses, lists = defaultdict(set), defaultdict(set)
current = None


def pick(a, pool):
    if a == "all": return list(pool)
    if a.startswith("prefix="): return [r for r in pool if r.startswith(a[7:])]
    out = a.split(",")
    for o in out:
        if o not in pool: sys.exit(f"{current}: unknown identifier {o}")
    return out


def formula(e):
    e = re.sub(r"\b(\d+)\.0\b", r"\1", e).replace(" ** ", "^")
    return e


FIGN = 0


# Private-use characters carry "this text is item X" through Markdown into the web page. They are stripped for Word and PDF.
mark = lambda i, text, kind="ref": f"\ue000{kind}:{i}\ue001{text}\ue002"
unmark = lambda t: re.sub("\ue000[^\ue001]*\ue001|\ue002", "", t)
ident = lambda n: (P.get(n) or M[n])["id"]
live = lambda n: mark(ident(n), val(n), "v")


def token(m0):
    global FIGN
    k, _, a = m0.group(1).partition(":")
    use = lambda xs, weak=False: (lists if weak else uses)[current].update(xs)
    if k == "p":
        if a not in V: sys.exit(f"{current}: unknown value {a}")
        use([(P.get(a) or M[a])["id"]]); return live(a)
    if k == "reqs":
        r = pick(a, REQ); use(r)
        return tbl(["ID", "Requirement", "Verified by"], [[f"{x} ({REQ[x]['rev']})", REQ[x]["text"] + (f" *Now {live(REQ[x]['constraint'][0])}.*" if REQ[x]["constraint"] and REQ[x]["constraint"][0] in M else ""), MN[REQ[x]["method"]]] for x in r])
    if k == "needs":
        use(NEED); return tbl(["ID", "Stakeholder", "Need"], [[n, re.sub(r"(?<!^)([A-Z])", r" \1", d["stakeholder"]).capitalize(), d["text"]] for n, d in NEED.items()])
    if k == "params":
        r = pick(a, {**P, **M}); use([(P.get(x) or M[x])["id"] for x in r], a == "all")
        if a == "all": r = list(P)
        return tbl(["ID", "Parameter", "Value", "Meaning"], [[(P.get(x) or M[x])["id"], x, live(x), (P.get(x) or M[x])["doc"]] for x in r])
    if k in ("measures", "measuretable"):
        r = pick(a, {**M, **P} if a != "all" else M); use([(M.get(x) or P[x])["id"] for x in r], a == "all")
        return tbl(["ID", "Measure", "Value", "Meaning"], [[(M.get(x) or P[x])["id"], x, live(x), (M.get(x) or P[x])["doc"]] for x in r])
    if k == "formulas":
        r = pick(a, M); use([M[x]["id"] for x in r])
        return "\n" + "\n".join(f"```\n{mark(ident(x), x)} = {re.sub(r'[A-Za-z]\w*', lambda w: mark(ident(w[0]), w[0]) if w[0] in P or w[0] in M else w[0], formula(M[x]['expr']))}\n```\n" for x in r)
    if k == "fig":
        n, cap = a.split("|"); FIGN += 1
        return f"\n![Figure {FIGN}. {cap}](figures/{n}.png)\n"
    if k == "usecases":
        use(UC); return tbl(["ID", "Use case", "Subject", "Goal"], [[i, u["text"], u["subject"], u["objective"]] for i, u in UC.items()])
    if k == "parts":
        rows = [[mark(x["path"], x["path"]), x["doc"]] for p, x in PART.items() if p == a or p.startswith(a + ".")]; use([unmark(r[0]) for r in rows]); return tbl(["Element", "Description"], rows)
    if k == "connections":
        d = model["partdefs"][a]; pt = {p: t for c in model["partdefs"].values() for p, _, t in c["ports"]}
        use([f"network.rsu.{x.split('.')[0]}" for c in d["connections"] for x in c[1:]])
        return tbl(["Connection", "From", "To", "Port type"], [[c[0], *[mark(f"network.rsu.{e.split('.')[0]}", e) for e in c[1:3]], pt.get(c[1].split(".")[1], "")] for c in d["connections"]])
    if k == "modules":
        rows = []
        for f in a.split(","):
            s = (ROOT / "software/cairn" / f).read_text(); tr = re.findall(r"S\w+-\w+-\d+", re.search(r"@trace (.*)", s)[1]); use(["code:" + f])
            rows.append([mark('code:' + f, f), s.split('"""')[1].split("\n")[0], len(s.splitlines()), ", ".join(tr)])
        return tbl(["Module", "Purpose", "Lines", "Requirements"], rows)
    if k == "ev":
        n, f = a.split("."); c = "TC-NET-02" if "man" in n else "TC-NET-03" if "loss" in n else "TC-NET-01"; use([c]); x = SCN[n][f]
        return mark(c, str(x) if isinstance(x, int) else f"{x:.1f}")
    if k == "ev120": n, f = a.split("."); return f"{SCN[n][f] * 1.2:.1f}"
    if k == "ice":
        use(["TC-ANA-07"])
        return mark("TC-ANA-07", f"{ICE[a[:-1]]:.0%}" if a.endswith("%") else num(ICE[a]))
    if k == "scenarios":
        use(["TC-NET-01", "TC-NET-02", "TC-NET-03", "TC-NET-04"])
        L = {"steady": "Four units, steady", "manoeuvre": "Four units, hard turns", "unit_loss": "One unit lost at 300 s", "three_units": "Three units", "two_units": "Two units", "twelve_units": "Twelve units, wider area", "manoeuvre_v1_2_two_models": "Hard turns, version 1.2 filter", "steady_v1_0_no_registration": "Four units, registration off (version 1.0 behaviour)", "ecr005_15rpm_manoeuvre": "Hard turns at 15 rpm, version 1.2 filter (ECR-005)"}
        at = lambda n: "TC-NET-02" if "man" in n else "TC-NET-03" if n == "unit_loss" else "TC-NET-04" if "units" in n else "TC-NET-01"
        return tbl(["Scenario", "Position RMS, m", "Worst run, m", "Speed RMS, m/s", "Continuity", "Number changes"], [[mark(at(n), t), f'{SCN[n]["rms_m"]:.1f}', f'{SCN[n]["rms_worst_run_m"]:.1f}', f'{SCN[n]["speed_rms_ms"]:.1f}', f'{SCN[n]["continuity"]:.2%}', SCN[n]["id_changes"]] for n, t in L.items()])
    if k == "simval":
        use(["TC-INS-02", "TC-NET-01", "code:netsim.py"])
        f = lambda x: x if isinstance(x, str) else num(x)
        return tbl(["ID", "Check", "Reference", "Result", "Expected", "Tolerance", "Outcome"], [[mark("code:netsim.py", s["id"]), mark("TC-NET-01", s["what"]) if s["id"] == "SV-06" else s["what"], s["reference"], mark("TC-INS-02", f"{f(s['simulator'])} {s['unit'] if s['unit'] not in ('1',) else ''}"), f(s["expected"]), f(s["tolerance"]) if s["tolerance"] != "" else "", "Pass" if s["pass"] else "Fail"] for s in SIM])
    if k == "hw":
        rows = []
        for r in HWR:
            if r["tc"].startswith(a):
                for x in r["results"]:
                    use([r["tc"], x[0]]); rows.append([r["tc"], r["date"], x[0], x[1], f"{num(x[2])} {x[3]}", f"{'at least' if x[4] == '>=' else 'at most'} {num(x[5])}", "Pass" if OPS[x[4]](x[2], x[5]) else "**Fail**"])
        return tbl(["Case", "Date", "Requirement", "Reading", "Result", "Limit", "Outcome"], rows)
    if k == "tctable":
        use(TC); return tbl(["Case", "Level", "Description", "Requirements"], [[i, t["kind"].capitalize(), t["text"].rstrip("."), ", ".join(VER[i])] for i, t in TC.items()])
    if k == "tests":
        if a == "all":
            use(["TC-SFT-0%d" % i for i in range(1, 6)]); return tbl(["Test", "File", "Verifies"], [[t["name"], mark(next((f"TC-SFT-0{i}" for i in range(1, 6) if set(t["reqs"]) & set(VER[f"TC-SFT-0{i}"])), "TC-SFT-01"), t["file"]), ", ".join(t["reqs"])] for t in SWT["tests"]])
        rows = []
        for i in range(1, 6):
            c = f"TC-SFT-0{i}"; use([c]); ts = [t for t in SWT["tests"] if set(t["reqs"]) & set(VER[c])]
            rows.append([c, TC[c]["text"].rstrip("."), len(ts), sum(t["cases"] for t in ts), sum(t["failed"] for t in ts), "Pass" if not any(t["failed"] for t in ts) else "Fail"])
        return tbl(["Case", "Title", "Tests", "Cases run", "Failed", "Outcome"], rows)
    if k == "testsummary":
        n, c, f = len(SWT["tests"]), sum(t["cases"] for t in SWT["tests"]), sum(t["failed"] for t in SWT["tests"])
        return f"Version {SWT['version']} was tested with {n} tests covering {c} cases. {'All passed.' if not f else f'{f} failed.'}"
    if k in ("hex048", "hex062"):
        sys.path.insert(0, str(ROOT / "software"))
        from cairn import asterix as x
        b = x.encode_048([x.Plot(25, 11, 43200.5, 42.25, 181.25, 5, 0o1200, 350.25, 0xABCDEF)]) if k == "hex048" else x.encode_062([x.SystemTrack(25, 1, 4711, 100.0, -51234.5, 80000.0, -210.25, 33.5, 240.0)])
        return "\n```\n" + b.hex(" ").upper() + f"\n```\n\nLength {len(b)} octets."
    if k == "domains":
        return tbl(["Domain", "Owns"], [["Operations", "Needs, use cases and the concept of operations"], ["Systems engineering", "System requirements, architecture and engineering plans"], ["Radar and RF", "Antennas, transmitter, receiver, secondary radar and time"], ["Mechanical", "Trailer, mast, pedestal, drive, shelter, mass and CAD"], ["Power and thermal", "Generator, battery, electrical loads and cooling"], ["Reliability and support", "Failure rates, availability, maintenance and spares"], ["Safety and security", "Hazards, exposure limits and cybersecurity"], ["Test and evaluation", "Verification cases, procedures, automated tests and reports"], ["Analysis and simulation", "The network simulator, its accreditation and system studies"], ["Software and networks", "Software requirements, designs, code, interfaces and data links"], ["Program and change", "Baselines, change requests, problems and risks"]])
    if k == "verdict": use([a]); return mark(a, VD[a])
    if k == "statussummary":
        L = [("System", "SYS"), ("Hardware", "HW"), ("Software", "SW")]; st = ["Pass", "Partial", "Fail", "Planned", "No verification"]
        return tbl(["Level", "Total"] + st, [[n, sum(r.startswith(p) for r in REQ)] + [sum(VD[r] == s for r in REQ if r.startswith(p)) for s in st] for n, p in L])
    if k == "openitems":
        return tbl(["Requirement", "Status", "Why"], [[r, VD[r], "; ".join(x["text"] for x in RES if x["req"] == r and x["state"] != "Pass") or "No verification case is assigned"] for r in REQ if VD[r] != "Pass"])
    if k == "rtm":
        r = [x for x in REQ if x.startswith(a)]; use(r, True)
        return tbl(["ID", "Comes from", "Satisfied by", "Verified by", "Status"], [[f"{x} ({REQ[x]['rev']})", ", ".join(parents[x]), ", ".join(s.replace("network.", "") for s in sat[x]), ", ".join(t for t in TC if x in VER[t]) or "None", VD[x]] for x in r])
    if k == "baselines":
        use([b["id"] for b in CHG["baselines"]]); return tbl(["ID", "Name", "Set at", "Date", "Includes"], [[mark(b["id"], b["id"]), b["name"], b["event"], b["date"], ", ".join(b["after"]) or "First issue"] for b in CHG["baselines"]])
    if k == "ecrs":
        use([e["id"] for e in CHG["ecrs"]]); return tbl(["ID", "Title", "Status", "Date"], [[e["id"], e["title"], e["status"], e["date"]] for e in CHG["ecrs"]])
    if k == "rpmtrade":
        use(["P-001"]); E = {r: evaluate(model, {"rotationRate": r}) for r in (10, 12.5, 15)}
        row = lambda t, k, u, f: [t] + [f"{E[r][k]:.{f}f} {u}" for r in E]
        return tbl(["Measure", "10 rpm", mark("P-001", "12.5 rpm"), "15 rpm"], [row("Update interval", "scanTime", "s", 1), row("Detection range", "psrDetectionRange", "NM", 1), row("Range margin", "psrRangeMargin", "dB", 1), row("Drive power", "drivePower", "kW", 1), row("Power reserve", "powerMargin", "%", 1),
                   ["Requirements failed"] + [", ".join(i for i, q in REQ.items() if q["constraint"] and not check(q, E[r])) or "None" for r in E]])
    sys.exit(f"{current}: unknown token {k}")


IDRE = re.compile(r"\b(?:NEED-\d\d|SYS-\d{3}|HW-\d{3}|SW-[A-Z]{3}-\d{3}|UC-\d\d|TC-[A-Z]{3}-\d\d|ECR-\d{3}|PR-\d{3}|CAIRN-[A-Z]{3}-\d{3}|HAZ-\d\d|RSK-\d\d)\b")
DOCS = {}
for f in sorted((ROOT / "docs/src").glob("*.md")):
    for part in re.split(r"^=== ", f.read_text(), flags=re.M)[1:]:
        head, body = part.split("\n", 1)
        i, title, phase, rev, date = [x.strip() for x in head.split("|")]
        meta = {}
        while (m0 := re.match(r"(hist|revs): (.*)\n", body)):
            meta[m0[1]] = m0[2]; body = body[m0.end():]
        DOCS[i] = {"id": i, "title": title, "phase": phase, "rev": rev, "date": date, "hist": [re.match(r"(\w) (\S+) (.*)", h.strip()).groups() for h in meta["hist"].split(";")],
                   "oldrevs": dict(x.strip().split("=") for x in meta.get("revs", "").split(",") if x), "src": body, "file": f.name}
        if DOCS[i]["hist"][-1][:2] != (rev, date): sys.exit(f"{i}: history does not end at the present revision")
known = set(NEED) | set(REQ) | set(UC) | set(TC) | set(DOCS) | {e["id"] for e in CHG["ecrs"] + CHG["prs"]}
haz, risk = {}, {}
for m0 in re.finditer(r"^\| (HAZ-\d\d) \| ([^|]+) \| (\d) \| ([^|]+) \| ([^|]+) \|", DOCS["CAIRN-SAF-001"]["src"], re.M):
    haz[m0[1]] = {"text": m0[2].strip(), "severity": int(m0[3]), "control": m0[4].strip(), "reqs": IDRE.findall(m0[5])}
for d in DOCS.values():
    current = d["id"]
    FIGN = 0
    d["live"] = re.sub(r"\{\{([^}]+)\}\}", token, d["src"])
    d["md"] = unmark(d["live"])
    left = set(IDRE.findall(d["src"])) - {d["id"]}
    uses[current] |= left
for m0 in re.finditer(r"^\| (RSK-\d\d) \| ([^|]+) \| (\d) \| (\d) \| (\d+) \| ([^|]+) \|", DOCS["CAIRN-PLN-004"]["md"], re.M):
    if int(m0[3]) * int(m0[4]) != int(m0[5]): sys.exit(f"{m0[1]}: score is wrong")
    risk[m0[1]] = {"text": m0[2].strip(), "score": int(m0[5]), "response": m0[6].strip(), "refs": [x for x in IDRE.findall(m0[2] + m0[6])]}
known |= set(haz) | set(risk)
for i, u in uses.items():
    bad = {x for x in u if IDRE.fullmatch(x)} - known
    if bad: sys.exit(f"{i}: unknown identifiers {bad}")

# --- thread nodes and links ----------------------------------------------
N, L = {}, []


def node(i, type_, title, text="", **k):
    N[i] = {"id": i, "type": type_, "title": title, "text": text, **k}


def link(a, b, t, **k):
    if a not in N or b not in N: sys.exit(f"link to a missing item: {a} -> {b}")
    L.append({"from": a, "to": b, "type": t, **k})


ACR = {"psr": "PSR", "ssr": "SSR", "adsb": "ADS-B", "rcs": "RCS", "prf": "PRF", "mtbf": "MTBF", "mtbcf": "MTBCF", "rf": "RF", "imm": "IMM", "lru": "LRU", "mode s": "Mode S", "psr": "PSR", "rsu": "Radar unit", "nfn": "Fusion node", "nmc": "Management centre", "netsim": "Network simulator"}
def human(s):
    s = re.sub(r"(?<=[a-z0-9])([A-Z])", lambda x: " " + x[1].lower(), s)
    return re.sub(r"\b(" + "|".join(ACR) + r")\b", lambda x: ACR[x[1]], s)
cap = lambda s: s[:1].upper() + s[1:]
for i, d in NEED.items(): node(i, "need", cap(human(d["name"])), d["text"], file="model/" + d["file"], line=d["line"], owner=human(d["stakeholder"]))
for i, d in REQ.items():
    node(i, "requirement", cap(human(d["name"])), d["text"], file="model/" + d["file"], line=d["line"], rev=d["rev"], method=MN[d["method"]], constraint=d["constraint"], status=VD[i], level=i.split("-")[0])
for i, d in UC.items(): node(i, "usecase", d["text"].rstrip("."), d["objective"], file="model/" + d["file"], line=d["line"])
for i, d in PART.items(): node(i, "part", cap(human(i.split(".")[-1])) if "." in i else cap(i), d["doc"], file="model/" + d["file"], line=d["line"])
for d in P.values(): node(d["id"], "parameter", cap(human(d["name"])), d["doc"], file="model/" + d["file"], line=d["line"], name=d["name"], unit=d["unit"], value=V[d["name"]])
for d in M.values(): node(d["id"], "measure", cap(human(d["name"])), d["doc"], file="model/" + d["file"], line=d["line"], name=d["name"], unit=d["unit"], value=V[d["name"]], expr=d["expr"])
for i, d in TC.items():
    st = {x["state"] for x in RES if x["tc"] == i}
    node(i, "case", cap(human(d["name"])), d["text"], file="model/" + d["file"], line=d["line"], kind=d["kind"], status="Fail" if "Fail" in st else "Pass" if st == {"Pass"} else "Planned" if st == {"Planned"} else "Partial")
for t in SWT["tests"]: node("test:" + t["name"], "test", t["name"], f"{t['cases']} cases run, {t['failed']} failed", file="software/tests/" + t["file"], status="Fail" if t["failed"] else "Pass")
code = {}
for f in sorted((ROOT / "software/cairn").glob("*.py")):
    s = f.read_text(); m0 = re.search(r"@trace (.*)", s)
    if m0: code[f.name] = m0[1].split(); node("code:" + f.name, "code", f.name, s.split('"""')[1].split("\n")[0], file=f"software/cairn/{f.name}")
for d in DOCS.values(): node(d["id"], "document", d["title"], "", phase=d["phase"], rev=d["rev"], date=d["date"], file=f"docs/word/{d['id']}.docx")
for i, h in haz.items(): node(i, "hazard", h["text"], "Control: " + h["control"], severity=h["severity"])
for i, r in risk.items(): node(i, "risk", r["text"], r["response"], score=r["score"])
for e in CHG["ecrs"]: node(e["id"], "change", e["title"], e["reason"], status=e["status"], date=e["date"])
for e in CHG["prs"]: node(e["id"], "problem", e["title"], e["text"], status=e["status"], severity=e["severity"], date=e["opened"])
for b in CHG["baselines"]: node(b["id"], "baseline", b["name"], f"Set at {b['event']}.", date=b["date"])
cadp = {}
for r in csv.DictReader(open(ROOT / "cad/CAIRN_EBOM.csv")):
    if r["Part number"]:
        i = r["Part number"]; node(i, "cad", r["Description"], f"{r['Make or buy']}. Mass {r['Unit mass kg']}{' kg' if r['Unit mass kg'][0].isdigit() else ''}.", file="cad/CAIRN_RSU_assembly.step"); cadp[i] = r["Model element"]
for a, b in model["derive"]: link(a, b, "derives")
for r, p in model["satisfy"]: link(r, p, "satisfied by")
for t, r in model["verify"]: link(r, t, "verified by")
for d in M.values():
    for n in set(re.findall(r"[A-Za-z]\w+", d["expr"])) & (set(P) | set(M)): link((P.get(n) or M[n])["id"], d["id"], "feeds")
for i, d in REQ.items():
    if d["constraint"]: n = d["constraint"][0]; link((P.get(n) or M[n])["id"], i, "constrains")
for f, rs in code.items():
    for r in rs: link(r, "code:" + f, "implemented by")
for t in SWT["tests"]:
    for c in {c for c in TC if TC[c]["kind"] == "software" and set(VER[c]) & set(t["reqs"])}: link(c, "test:" + t["name"], "run by")
for i, h in haz.items():
    for r in h["reqs"]: link(i, r, "controlled by")
for i, r in risk.items():
    for x in dict.fromkeys(r["refs"]):
        if x in N and N[x]["type"] != "document": link(i, x, "concerns")
for i, p in cadp.items(): link(p, i, "built as")
for k in ("rotationRate", "ssrRangeSigma", "ssrAzimuthSigma", "ssrInstrumentedRange", "unitCount", "unitSpacing", "trackCoastLimit", "softwareRegistration", "trackerTurnModel"):
    for t in [t for t in TC if TC[t]["kind"] == "network"]: link(P[k]["id"], t, "input to")
geom = {"antennaWidth": ["CRN-1100"], "antennaHeight": ["CRN-1100"], "antennaCentreHeight": ["CRN-1040"], "outriggerHalfSpan": ["CRN-1030"]}
import importlib.util
sp = importlib.util.spec_from_file_location("bc", ROOT / "cad/build_cad.py"); bc = importlib.util.module_from_spec(sp); sp.loader.exec_module(bc)
rows = [(n, k) for n, _, _, _, k, _ in bc.ITEMS] + [("Transmitter and receiver cabinet", "transmitterMass"), ("Processing cabinet", "processingMass"), ("Cables, earthing kit and spares", "ancillaryMass")]
desc = {N[i]["title"]: i for i in cadp}
for n, k in rows:
    if k: link(P[k]["id"], desc[n], "sizes")
for k, xs in geom.items():
    for x in xs: link(P[k]["id"], x, "sizes")
uc_sec = re.split(r"^## (UC-\d\d)", DOCS["CAIRN-CON-004"]["src"], flags=re.M)
for i, b in zip(uc_sec[1::2], uc_sec[2::2]):
    for r in dict.fromkeys(re.findall(r"S(?:YS|W-\w+)-\d{3}|HW-\d{3}", b)): link(i, r, "needs")
for e in CHG["ecrs"]:
    for n in e["params"]: link(e["id"], P[n]["id"], "changes")
    for r in e["reqs"]: link(e["id"], r, "changes")
for b in CHG["baselines"]:
    if b["after"]: link(b["after"][-1], b["id"], "included in")
for e in CHG["prs"]:
    for r in e["reqs"]: link(e["id"], r, "affects")
    for r in e["tcs"]: link(r, e["id"], "raised")
    if e["ecr"]: link(e["id"], e["ecr"], "leads to")
suspect = []
for i, u in uses.items():
    for x in sorted(u):
        if x not in N: sys.exit(f"{i}: uses {x}, which is not in the thread")
        if x == i: continue
        old = DOCS[i]["oldrevs"].get(x)
        k = {"suspect": True, "written": old} if old and old != REQ[x]["rev"] else {}
        if k: suspect.append([i, x, old, REQ[x]["rev"]])
        link(x, i, "cited in" if N[x]["type"] == "document" else "used in", **k)
for i, u in lists.items():
    for x in u - uses[i]: link(x, i, "listed in")

# --- engineering domains -------------------------------------------------
DOMAINS = {"ops": "Operations", "se": "Systems engineering", "rf": "Radar and RF", "mech": "Mechanical", "pwr": "Power and thermal", "rel": "Reliability and support",
           "saf": "Safety and security", "te": "Test and evaluation", "ms": "Analysis and simulation", "sw": "Software and networks", "cm": "Program and change"}
HWD = {"rf": "010 020 060 070 080 130 140 150 160", "mech": "030 040 050 100 110 120 200 210 220 230", "pwr": "090 170 180 190"}
PARTD = {"rf": "psr ssr adsb transmitter timeUnit", "mech": "pedestal trailer shelter", "pwr": "power cooling", "sw": "processor control nfn tracker registration gateway nmc monitor backhaul", "ms": "netsim", "se": "network rsu"}
DOCD = {"se": "SPC-001 SPC-002 SPC-003 ARC-001 ICD-003 PLN-001 PLN-003", "rf": "HDD-001 HDD-004 ANA-001", "mech": "HDD-002 HDD-003 ANA-003 ANA-004", "pwr": "ANA-005 ANA-006",
        "rel": "PLN-005 ANA-007 SAF-002", "saf": "SAF-001 SEC-001", "te": "SPC-004 VER-001 TPR-001 TRP-001 TPR-002 TRP-002 TPR-003 TRP-003", "ms": "ANA-002 ANA-008 ANA-009 ANA-010 MSV-001 MSV-002 MSV-003 MSV-004",
        "sw": "SDP-001 SRS-001 SRS-002 SDD-001 SDD-002 IDD-001 SVD-001 ICD-001 ICD-002", "cm": "PLN-002 PLN-004"}
VALD = [("rel", "[mM]tb|DownTime|Availability"), ("saf", "fence|exposure"), ("mech", "Mass|mass|antenna(Width|Height|Centre|Drag)|yaw|Wind|wind|bearing|drive|outrigger|overturning|stability|rotationRate|setup"),
        ("pwr", "Power$|generator|battery|solar|cooling|ambient|module|Load$|powerMargin|heat|junction|transmitterEfficiency"), ("sw", "sector|Delay|aircraftPer|bytes|backhaul|clock|holdover|track|software|Latency"),
        ("rf", "psr|ssr|rcs|Rcs|detection|transponder|dwell|scanTime|averageRf|crossRange"), ("se", "unit(Count|Spacing)|dualCoverage")]
back = lambda table: {x: d for d, xs in table.items() for x in xs.split()}
HWB, PARTB, DOCB = back(HWD), back(PARTD), back(DOCD)


def domain(n):
    i, t = n["id"], n["type"]
    if t in ("need", "usecase") or i.startswith("CAIRN-CON"): return "ops"
    if t == "requirement": return "se" if i.startswith("SYS") else HWB[i[3:]] if i.startswith("HW") else "ms" if "SIM" in i else "sw"
    if t == "part": return PARTB[i.split(".")[-1]]
    if t in ("parameter", "measure"):
        if n["name"] in ("averageRfPower", "psrPeakPower"): return "rf"
        if n["name"] in ("transponderPower", "faceIce", "icePermittivity", "iceLoss", "icedDetectionRange"): return "rf"
        if n["name"] in ("heaterDemand", "icingLoad", "coldCoolingPower", "rainHeating", "icingTemperatureRise"): return "pwr"
        if re.match("ic(e|ing)|cold|panel|skin|slot|support", n["name"]): return "mech"
        if n["name"].startswith("backhaul"): return "sw"
        return next((d for d, r in VALD if re.search(r, n["name"])), None) or sys.exit(f"no domain for {n['name']}")
    if t == "document": return DOCB[i[6:]]
    if t in ("case", "test"): return "te"
    if t == "code": return "ms" if "netsim" in i else "sw"
    return {"cad": "mech", "hazard": "saf"}.get(t, "cm")


for n in N.values(): n["domain"] = domain(n)

# --- plain English -------------------------------------------------------
PLAIN = json.load(open(ROOT / "docs/plain_language.json"))
SPELL = [(r"\bPSR\b", "main radar"), (r"\bSSR\b", "transponder radar"), (r"\bMTBF\b", "time between failures,"), (r"(?i)manoeuvr", "maneuver"), (r"\bRCS\b", "echo size"), (r"\bLRU\b", "part")]
left = set(PLAIN["names"])
for n in N.values():
    k = n["id"] if n["id"] in PLAIN["names"] else n.get("name")
    if k in PLAIN["names"]: n["plain"] = PLAIN["names"][k]; left.discard(k)
    elif n["type"] == "case": n["plain"] = n["text"].rstrip(".")
    elif n["type"] == "test": n["plain"] = cap(n["title"].removeprefix("test_").replace("_", " "))
    else:
        t = n["title"]
        for a, b in SPELL: t = re.sub(a, b, t)
        n["plain"] = cap(t)
    if n["type"] == "document":
        body = re.split(r"^## .*$", DOCS[n["id"]]["md"], flags=re.M)[1].strip().split("\n\n")[0]
        n["text"] = re.sub(r"[*`]", "", " ".join(re.split(r"(?<=[.?]) ", body)[:2]))
if left: sys.exit(f"plain names for unknown items: {left}")
need = {"|".join(sorted((N[l["from"]]["domain"], N[l["to"]]["domain"]))) for l in L if l["type"] != "listed in"}
need = {k for k in need if len(set(k.split("|"))) == 2}
if need - set(PLAIN["pairs"]): sys.exit(f"no plain sentence for {need - set(PLAIN['pairs'])}")
ids = {n["name"]: n["id"] for n in N.values() if n.get("name")}
PLAIN["web"] = {d: [ids.get(x, x) for x in xs] for d, xs in PLAIN["web"].items()}
wrong = [x for d, xs in PLAIN["web"].items() for x in xs if x not in N or N[x]["domain"] != d]
if wrong: sys.exit(f"opening web: unknown item or wrong team for {wrong}")
if {l["type"] for l in L} - set(PLAIN["links"]) or {l["type"] for l in L} - set(PLAIN["short"]): sys.exit("a link type has no plain sentence")

# --- audit ---------------------------------------------------------------
deg = defaultdict(int)
for l in L: deg[l["from"]] += 1; deg[l["to"]] += 1
audit = {"items": len(N), "links": len(L), "isolated": [i for i in N if not deg[i]],
         "needs_without_requirement": [n for n in NEED if not children[n]],
         "requirements_without_parent": [r for r in REQ if not parents[r]],
         "requirements_without_part": [r for r in REQ if not sat[r]],
         "requirements_without_verification": [r for r in REQ if VD[r] == "No verification"],
         "system_requirements_failed": [r for r in REQ if VD[r] == "Fail"], "planned": [r for r in REQ if VD[r] == "Planned"], "partial": [r for r in REQ if VD[r] == "Partial"],
         "software_requirements_without_code": [r for r in REQ if r[:2] == "SW" and "RDP" not in r and not any(r in c for c in code.values())],
         "suspect_links": suspect, "open_problems": [e["id"] for e in CHG["prs"] if e["status"] == "Open"], "open_changes": [e["id"] for e in CHG["ecrs"] if e["status"] not in ("Approved", "Rejected")]}
json.dump(audit, open(ROOT / "data/audit.json", "w"), indent=1)
for d in DOCS.values():
    h = markdown.markdown(d["live"], extensions=["tables", "fenced_code"])
    h = re.sub(r'alt="[^"]*"', lambda m0: unmark(m0[0]), h)
    h = re.sub("\ue000(\\w+):([^\ue001]*)\ue001", r'<span data-\1="\2">', h).replace("\ue002", "</span>")
    count = iter(range(10 ** 6))                                             # number every block, so a link can land on it
    d["html"] = re.sub(r"<(p|li|tr|pre|h2|h3)>", lambda m0: f'<{m0[1]} data-b="{next(count)}">', h)
# Where each item appears: document -> item -> block numbers. A link that lands nowhere stops the build.
WEBID = re.compile(IDRE.pattern[:-3] + r"|CRN-\d{4}|[PM]-\d{3})\b")
places = {}
for d in DOCS.values():
    at = defaultdict(list)
    for b in re.split(r'(?=<(?:p|li|tr|pre|h2|h3) data-b=)', d["html"])[1:]:
        n = int(re.match(r'<\w+ data-b="(\d+)"', b)[1])
        for x in dict.fromkeys(re.findall(r'data-(?:v|ref)="([^"]+)"', b) + WEBID.findall(re.sub(r"<[^>]+>", " ", b))):
            if x in N and x != d["id"]: at[x].append(n)
    places[d["id"]] = at
lost = [(l["to"], l["from"]) for l in L if l["type"] in ("used in", "cited in", "listed in") and l["to"] in DOCS and l["from"] not in places[l["to"]]]
if lost: sys.exit(f"{len(lost)} document links have no passage to land on: {lost[:40]}")
W = ROOT / "web/data"
W.mkdir(parents=True, exist_ok=True)
json.dump({"domains": {k: v["name"] for k, v in PLAIN["domains"].items()}, "plain": {k: v for k, v in PLAIN.items() if k != "names"}, "nodes": list(N.values()), "links": L, "results": RES, "changes": CHG, "audit": audit, "scenarios": SCN, "simulation": SIM,
           "requirement_order": list(REQ), "documents": [{k: d[k] for k in ("id", "title", "phase", "rev", "date", "hist")} for d in DOCS.values()]}, open(W / "thread.json", "w"), ensure_ascii=False, separators=(",", ":"))
json.dump({i: d["html"] for i, d in DOCS.items()}, open(W / "documents.json", "w"), ensure_ascii=False)
json.dump(places, open(W / "places.json", "w"), separators=(",", ":"))
json.dump({i: d["md"] for i, d in DOCS.items()}, open(W / "text.json", "w"), ensure_ascii=False)
files = {"model/" + k: t for k, t in SRC.items()}
files |= {f"software/cairn/{f.name}": f.read_text() for f in (ROOT / "software/cairn").glob("*.py")} | {f"software/tests/{f.name}": f.read_text() for f in (ROOT / "software/tests").glob("*.py")}
files |= {"cad/build_cad.py": (ROOT / "cad/build_cad.py").read_text()}
json.dump(files, open(W / "files.json", "w"), ensure_ascii=False)
json.dump([{k: d[k] for k in ("id", "title", "phase", "rev", "date", "hist", "md")} for d in DOCS.values()], open(ROOT / "data/documents_resolved.json", "w"), ensure_ascii=False)
if __name__ == "__main__":
    from collections import Counter
    print(Counter(n["type"] for n in N.values())); print(json.dumps(audit)); print(Counter(n["domain"] for n in N.values()), sum(N[l["from"]]["domain"] != N[l["to"]]["domain"] for l in L), "links cross domains"); print(len(DOCS), "documents", sum(len(re.sub(r"\|[-|]+\|", "", d["md"]).split()) for d in DOCS.values()), "words")
