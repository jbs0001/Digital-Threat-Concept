"""Check the ice formulas in the model with methods that share nothing with them.

Radio: layered transmission matrices with ice loss, compared with the closed form.
Structure: a beam finite element model of the antenna wing, compared with the closed form.
Spread: random ice, permittivity and radar losses around the design point.
Writes evidence/ice_checks.json.
"""
import json
from math import pi, sqrt
import numpy as np
from modelio import ROOT, load, evaluate

model, _ = load()
V = evaluate(model)


def two_way_loss(mm, er, f_mhz, tan_d=0.001):
    """Normal incidence on an ice layer in air, from the ABCD matrix."""
    n = np.sqrt(er * (1 - 1j * tan_d))
    d = 2 * pi * f_mhz * 1e6 / 299792458 * n * mm / 1000
    A, B, C = np.cos(d), 1j * np.sin(d) / n, 1j * n * np.sin(d)
    t = 2 / (2 * A + B + C)
    return -40 * np.log10(abs(t))


def wing_fe(p, elements=60):
    """Cantilever wing from the support rail to the tip under pressure p."""
    H, d, t, k, E = V["antennaHeight"], V["panelDepth"], V["skinThickness"], V["slotFactor"], 69e9
    L, I = V["antennaWidth"] / 2 - V["supportHalfSpacing"], H * t * d * d / 2 * k
    h, n = L / elements, 2 * (elements + 1)
    K, F = np.zeros((n, n)), np.zeros(n)
    ke = E * I / h**3 * np.array([[12, 6 * h, -12, 6 * h], [6 * h, 4 * h * h, -6 * h, 2 * h * h], [-12, -6 * h, 12, -6 * h], [6 * h, 2 * h * h, -6 * h, 4 * h * h]])
    fe = p * H * np.array([h / 2, h * h / 12, h / 2, -h * h / 12])
    for e in range(elements):
        i = slice(2 * e, 2 * e + 4)
        K[i, i] += ke
        F[i] += fe
    u = np.zeros(n)
    u[2:] = np.linalg.solve(K[2:, 2:], F[2:])
    M = abs((K @ u - F)[1])
    return M, V["skinYield"] * 1e6 / (M * (d / 2) / I), abs(u[-2]) * 1000


f = V["psrFrequency"]
loss = lambda mm: float(two_way_loss(mm, V["icePermittivity"], f))
rng = lambda mm: V["psrDetectionRange"] * 10 ** (-loss(mm) / 40)
p = 0.5 * 1.225 * V["operationalWind"] ** 2 * V["antennaDragCoefficient"] * V["iceDragFactor"]
M, sf, tip = wing_fe(p)
lo, hi = 0.0, 13.0
for _ in range(50):
    mid = (lo + hi) / 2
    lo, hi = (mid, hi) if rng(mid) >= 60 else (lo, mid)
g = np.random.default_rng(1)
N = 20000
ice, er, extra = g.normal(13, 1.5, N), g.normal(3.17, .05, N), g.normal(0, .4, N)
spread = np.array([V["psrDetectionRange"] * 10 ** (-(two_way_loss(a, b, f) + c) / 40) for a, b, c in zip(ice, er, extra)])
heated = np.array([V["psrDetectionRange"] * 10 ** (-(two_way_loss(a, b, f) + c) / 40) for a, b, c in zip(np.clip(g.normal(2, .7, N), 0, None), er, extra)])
out = {"formula_loss_db": V["iceLoss"], "matrix_loss_db": loss(V["faceIce"]), "formula_range_nm": V["icedDetectionRange"], "matrix_range_nm": rng(V["faceIce"]),
       "limit_thickness_mm": lo, "band_edge_loss_db": {str(q): float(two_way_loss(13, V["icePermittivity"], q)) for q in (2700, 2800, 2900)},
       "ssr_loss_1090_db": float(two_way_loss(13, V["icePermittivity"], 1090)) / 2,
       "formula_strength_factor": V["icedStrengthFactor"], "fe_strength_factor": sf, "fe_moment_nm": M, "fe_tip_deflection_mm": tip,
       "share_below_60_unheated": float((spread < 60).mean()), "share_below_60_heated": float((heated < 60).mean()), "samples": N,
       "curve": [[float(x), loss(x), rng(x)] for x in np.linspace(0, 30, 61)]}
json.dump(out, open(ROOT / "evidence/ice_checks.json", "w"), indent=1)
if __name__ == "__main__":
    print({k: v if not isinstance(v, float) else round(v, 4) for k, v in out.items() if k != "curve"})
