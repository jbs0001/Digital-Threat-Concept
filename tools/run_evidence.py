"""Run the software tests, network scenarios and simulator validation.

Writes evidence/*.json. Every number in the software, network and simulation
reports comes from these files.
"""
import json, subprocess, sys, statistics as st
import xml.etree.ElementTree as ET
from concurrent.futures import ProcessPoolExecutor
from math import sqrt
import re
import numpy as np
from modelio import ROOT, load, evaluate
sys.path.insert(0, str(ROOT / "software"))
from cairn import netsim, __version__
from cairn.geo import Frame, lla_to_ecef, polar_to_system, system_to_polar, NM

OUT = ROOT / "evidence"
SEEDS = range(1, 9)
OLD = {"imm": {"q": (0.05, 60.0), "sojourn": (120.0, 40.0)}}      # the two-model filter of versions 1.0 to 1.2


def software_tests():
    subprocess.run([sys.executable, "-m", "pytest", "-q", "tests", "--junitxml", str(OUT / "junit.xml")], cwd=ROOT / "software")
    marks = {}
    for f in (ROOT / "software/tests").glob("test_*.py"):
        for m in re.finditer(r'@req\(([^)]*)\)\n(?:@.*\n(?:\s.*\n)*?)*?def (\w+)', f.read_text()):
            marks[m[2]] = (re.findall(r'"([\w-]+)"', m[1]), f.name)
    tests = {}
    for c in ET.parse(OUT / "junit.xml").iter("testcase"):
        n = c.get("name").split("[")[0]
        t = tests.setdefault(n, {"name": n, "file": marks[n][1], "reqs": marks[n][0], "cases": 0, "failed": 0, "time_s": 0})
        t["cases"] += 1
        t["failed"] += any(x.tag in ("failure", "error") for x in c)
        t["time_s"] = round(t["time_s"] + float(c.get("time")), 3)
    json.dump({"version": __version__, "tests": list(tests.values())}, open(OUT / "software_tests.json", "w"), indent=1)


def job(a):
    return a[0], netsim.run(**a[1])


def scenarios(v):
    base = dict(rpm=v["rotationRate"], sigma_rng=v["ssrRangeSigma"], sigma_az=v["ssrAzimuthSigma"],
                range_nm=v["ssrInstrumentedRange"], units=int(v["unitCount"]), spacing_nm=v["unitSpacing"],
                tracker={"coast_limit": v["trackCoastLimit"]})
    sc = {"steady": {}, "manoeuvre": {"manoeuvre": True}, "unit_loss": {"outage": (1, 300, 600)},
          "two_units": {"units": 2}, "three_units": {"units": 3},
          "twelve_units": {"units": 12, "n_ac": 90, "area_nm": 90.0},
          "manoeuvre_v1_2_two_models": {"manoeuvre": True, "tracker": OLD},
          "steady_v1_0_no_registration": {"registration": False, "tracker": OLD},
          "ecr005_15rpm_manoeuvre": {"manoeuvre": True, "rpm": 15.0, "tracker": OLD}}
    jobs = [(n, {**base, **k, "seed": s}) for n, k in sc.items() for s in SEEDS]
    res = {n: [] for n in sc}
    with ProcessPoolExecutor(2) as ex:
        for n, r in ex.map(job, jobs):
            res[n].append(r)
    out = {}
    for n, rs in res.items():
        pool = lambda k: sqrt(sum(r[k] ** 2 * r["samples"] for r in rs) / sum(r["samples"] for r in rs))
        out[n] = {"inputs": {k: x for k, x in sc[n].items()}, "runs": len(rs), "samples": sum(r["samples"] for r in rs),
                  "rms_m": pool("rms_m"), "rms_worst_run_m": max(r["rms_m"] for r in rs), "p95_m": st.mean(r["p95_m"] for r in rs),
                  "speed_rms_ms": pool("speed_rms_ms"), "continuity": st.mean(r["continuity"] for r in rs),
                  "false_tracks_per_update": st.mean(r["false_tracks_per_update"] for r in rs),
                  "id_changes": sum(r["id_changes"] for r in rs),
                  "worst_az_bias_error_deg": max(abs(b) for r in rs for b in r["bias_az_error"]),
                  "worst_rng_bias_error_m": max(abs(b) for r in rs for b in r["bias_rng_error"]),
                  "rms_by_run": [round(r["rms_m"], 2) for r in rs]}
    json.dump({"seeds": list(SEEDS), "common_inputs": base, "scenarios": out}, open(OUT / "network_scenarios.json", "w"), indent=1)


def validate_simulator(v):
    """Compare NETSIM with references that share no code with it."""
    from pyproj import Transformer
    from scipy.linalg import solve_discrete_are
    from cairn.imm import Imm
    r = []

    def add(i, what, ref, got, expect, tol, unit):
        r.append({"id": i, "what": what, "reference": ref, "simulator": got, "expected": expect, "tolerance": tol,
                  "unit": unit, "pass": bool(abs(got - expect) <= tol)})
    T = Transformer.from_crs("EPSG:4979", "EPSG:4978", always_xy=True)
    g = np.random.default_rng(0)
    e = max(np.linalg.norm(np.array(T.transform(lo, la, h)) - lla_to_ecef(la, lo, h)) for la, lo, h in
            zip(g.uniform(-80, 80, 500), g.uniform(-180, 180, 500), g.uniform(0, 12000, 500)))
    add("SV-01", "Geodetic to earth-centred conversion, worst of 500 points", "PROJ library", float(e), 0, 0.01, "m")
    s, sysf = netsim.layout()[1], Frame(*netsim.REF)
    w = 0
    for _ in range(500):
        ec = netsim.system_ecef(sysf, *g.uniform(-1e5, 1e5, 2), h := g.uniform(2000, 12000))
        a, b, _ = system_to_polar(ec, s)
        w = max(w, np.linalg.norm(polar_to_system(a, b, h, s, sysf) - sysf.from_ecef(ec)[:2]))
    add("SV-02", "Polar to system plane round trip, worst of 500 points", "Exact inverse geometry", float(w), 0, 1.0, "m")
    p = np.mean([netsim.run(seed=k, n_ac=40, duration=120, warmup=60, pd=0.9)["pd_measured"] for k in range(1, 5)])
    add("SV-03", "Detection probability realised", "Input value", float(p), 0.9, 0.01, "1")
    x = netsim.run(seed=1, n_ac=30, duration=240, warmup=120, false_plots=0)
    rate = x["stats"]["plots"] / x["pd_measured"]
    add("SV-04", "Plots generated compared with traffic, units and scan time", "Closed form count", float(rate), 30 * 4 * 240 / v["scanTime"], 180, "plots")
    dt, q, sig = v["scanTime"], 0.05, 60.0
    F = np.array([[1, dt], [0, 1]])
    Q = q * np.array([[dt**3 / 3, dt**2 / 2], [dt**2 / 2, dt]])
    H = np.array([[1., 0]])
    Pp = solve_discrete_are(F.T, H.T, Q, np.array([[sig**2]]))
    Pu = Pp - Pp @ H.T @ H @ Pp / (H @ Pp @ H.T + sig**2)
    err = []
    for k in range(400):
        z, f = np.zeros(2), None
        xk = np.zeros(4)
        L = np.linalg.cholesky(Q + 1e-12 * np.eye(2))
        for i in range(60):
            for a in (0, 2):
                xk[a:a + 2] = F @ xk[a:a + 2] + L @ g.normal(size=2)
            zk = xk[[0, 2]] + g.normal(0, sig, 2)
            if f is None:
                f = Imm(zk, np.eye(2) * sig**2, 0, q=(q, q), w0=0.0)
            else:
                f.update(zk, np.eye(2) * sig**2, i * dt)
        est, _ = f.combine(f.xs, f.Ps, f.mu)
        err += list(est[[0, 2]] - xk[[0, 2]])
    add("SV-05", "Tracker error in steady state, one axis", "Riccati equation solution", float(np.std(err)), float(sqrt(Pu[0, 0])), 2.0, "m")
    lo = netsim.run(seed=3, duration=360, bias_az=(0, 0, 0, 0), bias_rng=(0, 0, 0, 0), registration=False)["rms_m"]
    hi = netsim.run(seed=3, duration=360, bias_az=(.4, -.4, .4, -.4), bias_rng=(0, 0, 0, 0), registration=False)["rms_m"]
    r.append({"id": "SV-06", "what": "Error grows when azimuth bias is added and registration is off", "reference": "Expected direction of effect",
              "simulator": round(hi / lo, 2), "expected": "above 2", "tolerance": "", "unit": "ratio", "pass": hi / lo > 2})
    json.dump(r, open(OUT / "simulator_validation.json", "w"), indent=1)


if __name__ == "__main__":
    m, _ = load()
    v = evaluate(m)
    software_tests()
    validate_simulator(v)
    scenarios(v)
    for f in ("network_scenarios", "simulator_validation"):
        print(open(OUT / f"{f}.json").read()[:6000])
