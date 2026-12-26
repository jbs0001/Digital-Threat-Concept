"""Draw every document figure from model values and evidence files."""
import json, sys
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, Circle, FancyArrowPatch, Rectangle
from modelio import ROOT, load, evaluate

OUT = ROOT / "docs/figures"
OUT.mkdir(exist_ok=True)
INK, BLUE, PALE, GREY, RED, TEAL = "#111827", "#1240e0", "#dfe6fd", "#8791a3", "#c8321e", "#0b7f86"
plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 10, "axes.edgecolor": GREY, "axes.labelcolor": INK, "text.color": INK,
                     "xtick.color": INK, "ytick.color": INK, "axes.spines.top": False, "axes.spines.right": False, "savefig.dpi": 160})
m, _ = load()
v = evaluate(m)
ev = json.load(open(ROOT / "evidence/network_scenarios.json"))["scenarios"]


def save(f, n):
    f.savefig(OUT / f"{n}.png", bbox_inches="tight", facecolor="white")
    plt.close(f)


def boxes(size, items, arrows, name, lim):
    f, a = plt.subplots(figsize=size)
    a.set(xlim=(0, lim[0]), ylim=(0, lim[1])); a.axis("off")
    for x, y, w, h, t, c in items:
        a.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.02,rounding_size=0.12", fc=c, ec=BLUE if c != BLUE else BLUE, lw=1.2))
        a.text(x + w / 2, y + h / 2, t, ha="center", va="center", color="white" if c == BLUE else INK, fontsize=9.5)
    for (x1, y1), (x2, y2), t, off in arrows:
        a.add_patch(FancyArrowPatch((x1, y1), (x2, y2), arrowstyle="-|>", mutation_scale=13, lw=1.3, color=INK, shrinkA=2, shrinkB=2))
        if t:
            a.text((x1 + x2) / 2 + off[0], (y1 + y2) / 2 + off[1], t, fontsize=8.5, color="#374151", ha="center", va="center")
    save(f, name)


W = "white"
boxes((9, 4.6), [(0.2, 6.6 - i * 2.05, 2.5, 1.3, f"Radar unit {i + 1}", PALE) for i in range(4)] +
      [(5, 4.7, 2.7, 1.5, "Fusion node\n(active)", BLUE), (5, 2.3, 2.7, 1.5, "Fusion node\n(standby)", PALE), (10, 4.7, 2.8, 1.5, "Existing\nautomation", W),
       (10, .4, 2.8, 1.5, "Management\ncentre", PALE)],
      [((2.75, 7.25 - i * 2.05), (4.95, 5.7 - i * .2), "", (0, 0)) for i in range(4)] + [((7.75, 5.45), (9.95, 5.45), "Tracks\nCat 062", (0, .6)),
       ((6.35, 4.65), (6.35, 3.85), "Same inputs", (1.0, 0)), ((9.95, 1.1), (2.75, 1.0), "Status and commands, every unit", (0, .3))], "network", (13, 8.2))
f = plt.figure(); plt.close(f)
boxes((9.2, 4.4), [(4.6, 3.4, 3.2, 1.5, "SysML v2 model\nsource of truth", BLUE), (.2, 6, 2.6, 1.1, "Analyses", PALE), (.2, 3.6, 2.6, 1.1, "CAD and parts list", PALE), (.2, 1.2, 2.6, 1.1, "Documents", PALE),
      (9.6, 6, 2.8, 1.1, "Fusion software", PALE), (9.6, 3.6, 2.8, 1.1, "Verification cases", PALE), (9.6, 1.2, 2.8, 1.1, "Evidence", PALE)],
      [((4.55, 4.6), (2.85, 6.3), "", (0, 0)), ((4.55, 4.15), (2.85, 4.15), "values", (0, .28)), ((4.55, 3.7), (2.85, 2.0), "", (0, 0)), ((7.85, 4.6), (9.55, 6.3), "", (0, 0)),
       ((7.85, 4.15), (9.55, 4.15), "verify", (0, .28)), ((11, 3.55), (11, 2.35), "", (0, 0)), ((9.55, 1.75), (7.0, 3.35), "results", (-.2, -.35)), ((11, 5.95), (11, 4.75), "", (0, 0))], "thread", (12.6, 7.5))
S = {"standby": (0.3, 3.4), "starting": (3.6, 3.4), "operational": (7.2, 3.4), "degraded": (11, 3.4), "wind stow": (7.2, 6.2), "safe stop": (5.4, .5)}
boxes((9.4, 4.2), [(x, y, 2.3, 1.1, n.capitalize(), BLUE if n == "operational" else PALE) for n, (x, y) in S.items()],
      [((2.65, 4.1), (3.55, 4.1), "start", (0, .32)), ((5.95, 4.1), (7.15, 4.1), "test\npassed", (0, .5)), ((9.55, 4.2), (10.95, 4.2), "fault", (0, .28)), ((10.95, 3.7), (9.55, 3.7), "cleared", (0, -.3)),
       ((8.35, 4.55), (8.35, 6.15), "wind", (.55, 0)), ((7.15, 6.5), (5.2, 4.55), "calm", (-.5, .2)), ((7.9, 3.35), (7.1, 1.65), "interlock", (.85, 0)), ((5.35, 1.0), (1.5, 3.35), "reset", (-.4, -.25)),
       ((12.2, 4.55), (9.55, 6.6), "wind", (.4, .2)), ((12.2, 3.35), (7.75, 1.05), "interlock", (.5, -.35)), ((4.7, 3.35), (5.9, 1.65), "", (0, 0))], "states", (13.6, 7.6))
boxes((8.4, 1.9), [(.1, .9, 2.1, 1.1, "Tentative", PALE), (4, .9, 2.2, 1.1, "Confirmed", BLUE), (8, .9, 2.2, 1.1, "Coasted", PALE), (12, .9, 2.2, 1.1, "Deleted", W)],
      [((2.25, 1.45), (3.95, 1.45), "3 plots\nin 20 s", (0, .5)), ((6.25, 1.7), (7.95, 1.7), "10 s\nsilent", (0, .5)), ((7.95, 1.2), (6.25, 1.2), "plot", (0, -.28)), ((10.25, 1.45), (11.95, 1.45), "25 s\nsilent", (0, .5))], "tracklife", (14.3, 2.7))

# --- charts --------------------------------------------------------------
f, a = plt.subplots(figsize=(8, 3.6))
r = np.linspace(20, 100, 300)
for rpm, c, off in ((10, GREY, .93), (12.5, BLUE, .8), (15, RED, .62)):
    d = evaluate(m, {"rotationRate": rpm})["psrDetectionRange"]
    snr = 10 ** (v["detectionSnr"] / 10) * (d / r) ** 4
    pd = np.exp(np.log(1e-6) / (1 + snr))
    a.plot(r, pd, color=c, lw=2.4 if rpm == 12.5 else 1.6, label=f"{rpm:g} rpm")
a.axvline(60, color=INK, lw=1, ls="--"); a.axhline(.8, color=INK, lw=1, ls="--")
a.text(60.8, .06, "Required range, 60 NM", fontsize=9); a.text(21, .75, "Required probability", fontsize=9)
a.set(xlabel="Range, NM", ylabel="Detection probability", ylim=(0, 1.02), xlim=(20, 100)); a.legend(frameon=False, loc="lower left")
save(f, "detection")

f, a = plt.subplots(figsize=(5.6, 5.2))
g = np.linspace(-100, 100, 500); X, Y = np.meshgrid(g, g); h = v["unitSpacing"] / 2
P = [(-h, -h), (h, -h), (h, h), (-h, h)]
n = sum((np.hypot(X - x, Y - y) <= v["psrDetectionRange"]).astype(int) for x, y in P)
a.contourf(X, Y, n, levels=[-.5, .5, 1.5, 2.5, 3.5, 4.5], colors=["white", "#eaeefe", "#b9c8fb", "#7d98f5", "#3f63ea"])
a.add_patch(Circle((0, 0), 50, fill=False, ec=INK, lw=1.4, ls="--"))
for i, (x, y) in enumerate(P):
    a.plot(x, y, "o", color=INK, ms=6); a.text(x + 3, y + 3, f"Unit {i + 1}", fontsize=9, color="white", weight="bold")
a.annotate("50 NM\nrequirement", (35.5, -35.5), (76, -80), fontsize=9, ha="center", arrowprops=dict(arrowstyle="-", color=INK, lw=.8))
for x, t in ((0, "4 units"), (0, None)):
    if t: a.text(x, 0, t, ha="center", color="white", fontsize=10)
a.text(0, 70, "2 units", ha="center", fontsize=9); a.text(68, 57, "1 unit", ha="center", fontsize=9)
a.set(aspect="equal", xlabel="East, NM", ylabel="North, NM"); save(f, "coverage")

f, a = plt.subplots(figsize=(8, 1.9))
x = 0
for (n, k), c in zip({"Sector": v["scanTime"] / v["sectorCount"], "Plots": v["plotProcessingDelay"], "Backhaul": v["backhaulDelay"], "Fusion": v["fusionDelay"], "Output": v["outputDelay"]}.items(),
                     ("#b9c8fb", "#7d98f5", "#0b7f86", BLUE, "#0a2aa0")):
    a.barh(0, k, left=x, color=c, edgecolor="white", height=.55); lo = n in ("Plots", "Fusion"); a.text(x + k / 2, -.32 if lo else .32, f"{n}\n{k:.2f} s", ha="center", va="top" if lo else "bottom", fontsize=8.5); x += k
a.axvline(1.5, color=RED, lw=1.6); a.text(1.49, .42, "Limit 1.5 s", ha="right", color=RED, fontsize=9)
a.set(xlim=(0, 1.55), ylim=(-1.0, 1.0), yticks=[], xlabel="Seconds after illumination"); a.spines["left"].set_visible(False); save(f, "latency")

f, a = plt.subplots(figsize=(8, 4.1))
ks = sorted([k for k in m["params"] if k.endswith("Mass")], key=lambda k: v[k])
lab = lambda k: (k[:-4].replace("psr", "primary ").replace("ssr", "secondary ").replace("powerUnit", "power unit")).strip().lower().capitalize()
a.barh([lab(k) for k in ks], [v[k] for k in ks], color=BLUE, height=.66)
for i, k in enumerate(ks): a.text(v[k] + 50, i, f"{v[k]:,.0f}", va="center", fontsize=9)
a.set(xlabel="Mass, kg", xlim=(0, 5900)); a.text(5850, 1, f"Total {v['grossMass']:,.0f} kg\nLimit {v['grossMassLimit']:,.0f} kg\nMargin {v['massMargin']:,.0f} kg", ha="right", fontsize=11, weight="bold"); save(f, "mass")

f, a = plt.subplots(figsize=(8, 2.2)); x = 0
for (n, k), c in zip({"Drive": v["drivePower"], "Cooling": v["coolingPower"], "Transmitter": v["transmitterPower"], "Processing": v["processingPower"], "Control": v["controlPower"], "SSR": v["ssrPower"]}.items(),
                     (BLUE, "#7d98f5", "#0a2aa0", TEAL, "#5fb4b9", GREY)):
    a.barh(0, k, left=x, color=c, edgecolor="white", height=.5); a.text(x + k / 2, .32 if n != "Control" else -.3, f"{n}\n{k:.1f}", ha="center", va="bottom" if n != "Control" else "top", fontsize=8.5); x += k
a.axvline(24, color=INK, ls="--", lw=1.2); a.text(24.1, .72, "80 % line", fontsize=9); a.axvline(30, color=RED, lw=1.6); a.text(29.9, .72, "Rating", ha="right", color=RED, fontsize=9)
a.set(xlim=(0, 30.6), ylim=(-.75, 1), yticks=[], xlabel="Kilowatts"); a.spines["left"].set_visible(False); save(f, "power")

f, a = plt.subplots(figsize=(8, 3.5))
N = [("Four units, no registration", "steady_v1_0_no_registration", 50), ("Four units", "steady", 50), ("One unit lost", "unit_loss", 50), ("Three units", "three_units", 50), ("Two units", "two_units", 50), ("Twelve units", "twelve_units", 50), ("Hard turns", "manoeuvre", 100)][::-1]
for i, (n, k, lim) in enumerate(N):
    x = ev[k]["rms_m"]; a.barh(i, x, color=RED if x > lim else BLUE, height=.6); a.plot([lim, lim], [i - .38, i + .38], color=INK, lw=2.2); a.text(max(x, lim) + 1.5, i, f"{x:.0f} m", va="center", fontsize=9.5)
a.set(yticks=range(len(N)), yticklabels=[n for n, _, _ in N], xlabel="Position error, m RMS. The black mark is the limit.", xlim=(0, 115)); save(f, "accuracy")

f, a = plt.subplots(figsize=(8, 3.3)); R = np.linspace(8, 18, 60); E = [evaluate(m, {"rotationRate": x}) for x in R]
a.plot(R, [e["powerMargin"] for e in E], color=BLUE, lw=2.4); a.plot(R, [e["psrRangeMargin"] * 10 for e in E], color=TEAL, lw=2.4)
a.axhline(20, color=RED, lw=1.2, ls="--"); a.text(8.1, 17.2, "Power margin limit, 20 %", color=RED, fontsize=9)
a.axvspan(8, 12, color="#f1f3f7"); a.text(10, 41, "Update slower than 5 s", ha="center", fontsize=9)
a.text(17.9, E[-1]["powerMargin"] + 9, "Power margin, %", color=BLUE, ha="right", fontsize=9.5); a.text(13.2, 11, "Range margin,\ntenths of a dB", color=TEAL, ha="center", fontsize=9.5)
for x in (10, 12.5, 15): a.axvline(x, color=GREY, lw=.8, ls=":")
a.set(xlabel="Rotation rate, rpm", ylim=(0, 45), xlim=(8, 18)); save(f, "trade")

f, a = plt.subplots(figsize=(8, 2.2))
for i, (n, k) in enumerate([("Version 1.2", "manoeuvre_v1_2_two_models"), ("Version 1.2 at 15 rpm", "ecr005_15rpm_manoeuvre"), ("Version 1.3, turn model", "manoeuvre")][::-1]):
    x = ev[k]["speed_rms_ms"]; a.barh(i, x, color=RED if x > 20 else BLUE, height=.6); a.text(x + .4, i, f"{x:.1f} m/s", va="center", fontsize=9.5)
a.axvline(20, color=INK, lw=2); a.text(20.2, 2.42, "Limit 20 m/s", fontsize=9)
a.set(yticks=range(3), yticklabels=["Version 1.3, turn model", "Version 1.2 at 15 rpm", "Version 1.2"], xlabel="Speed error in hard turns, m/s RMS", xlim=(0, 33)); save(f, "turnspeed")

ice = json.load(open(ROOT / "evidence/ice_checks.json"))
f, a = plt.subplots(figsize=(8, 3.4)); x, _, y = zip(*ice["curve"])
a.plot(x, y, color=BLUE, lw=2.6); a.axhline(60, color=RED, lw=1.3, ls="--"); a.text(.3, 60.25, "Required range, 60 NM", color=RED, fontsize=9)
for mm, t, dx, dy, ha in ((2, "Heated face, 2 mm (ECR-008)", 1.2, .9, "left"), (13, "Design storm, 13 mm", -1.2, -1.9, "right")):
    q = v["icedDetectionRange"] if mm == 13 else float(np.interp(mm, x, y)); a.plot(mm, q, "o", color=BLUE if q >= 60 else RED, ms=8, zorder=5); a.annotate(f"{t}\n{q:.1f} NM", (mm, q), (mm + dx, q + dy), fontsize=9.5, ha=ha)
a.set(xlabel="Ice on the antenna face, mm", ylabel="Detection range, NM", xlim=(0, 30), ylim=(55.5, 69.5)); save(f, "ice")

# --- general arrangement drawing -----------------------------------------
import cairosvg
from PIL import Image, ImageChops
ROT = {"iso": 180, "side": -90, "front": 90, "top": 0}
im = {}
for k, rot in ROT.items():
    cairosvg.svg2png(url=str(ROOT / f"cad/view_{k}.svg"), write_to="/tmp/_v.png", background_color="white", output_width=3600)
    i = Image.open("/tmp/_v.png").convert("RGB").rotate(rot, expand=True, fillcolor="white")
    im[k] = i.crop(ImageChops.invert(i).getbbox())
im["iso"].resize([int(d * 1100 / max(im["iso"].size)) for d in im["iso"].size], Image.LANCZOS).save(OUT / "iso.png")
f = plt.figure(figsize=(16.5, 11.7)); a = f.add_axes([0, 0, 1, 1]); a.set(xlim=(0, 420), ylim=(0, 297)); a.axis("off")
a.add_patch(Rectangle((8, 8), 404, 281, fill=False, ec=INK, lw=1.6))
s = 10.5                                             # millimetres of sheet for each metre
def put(k, x, y, w_m):
    w = w_m * s; h = w * im[k].size[1] / im[k].size[0]
    a.imshow(im[k], extent=(x, x + w, y, y + h), interpolation="lanczos", aspect="auto"); return w, h
a.set_aspect("auto")
def dim(x1, y1, x2, y2, t, vert=False):
    a.annotate("", (x1, y1), (x2, y2), arrowprops=dict(arrowstyle="<|-|>", color=INK, lw=.9))
    a.text((x1 + x2) / 2 + (-3 if vert else 0), (y1 + y2) / 2 + (0 if vert else 2), t, ha="center", va="center" if vert else "bottom", rotation=90 if vert else 0, fontsize=10)
w, h = put("side", 28, 150, 12.45); dim(28, 143, 28 + w, 143, "12.45 m"); dim(22, 150, 22, 150 + h, "11.18 m", True); a.text(28, 280, "Side view, deployed", fontsize=11, weight="bold")
w, h = put("front", 185, 150, 5.72); dim(185, 143, 185 + w, 143, f"Outrigger pads, {2 * v['outriggerHalfSpan']:.2f} m centre to centre"); a.text(185, 280, "Front view, deployed", fontsize=11, weight="bold")
w, h = put("top", 28, 62, 12.45); a.text(28, 126, "Top view, deployed", fontsize=11, weight="bold")
w, h = put("iso", 278, 130, 11.8); a.text(278, 280, "Pictorial view, not to scale", fontsize=11, weight="bold")
a.text(172, 122, "Notes", fontsize=11, weight="bold")
for i, t in enumerate([f"1. Primary antenna {v['antennaWidth']} m by {v['antennaHeight']} m, centre {v['antennaCentreHeight']:g} m above ground.", f"2. Transport gross mass {v['grossMass']:,.0f} kg. Rating {v['grossMassLimit']:,.0f} kg.",
                       "3. Antenna folds to 2.45 m or less for transport.", "4. Dimensions in metres. Notional solids, not for manufacture.", "5. Built from CAIRN_RSU_assembly.step."]):
    a.text(172, 114 - i * 7, t, fontsize=9.5)
for x, y, w, h, l, t in ((252, 8, 160, 16, "Title", "General arrangement, radar surveillance unit"), (252, 24, 80, 14, "Drawing number", "CRN-1000"), (332, 24, 40, 14, "Revision", "B"), (372, 24, 40, 14, "Sheet", "1 of 1"),
                         (252, 38, 80, 14, "Program", "CAIRN (notional)"), (332, 38, 80, 14, "Date", "2026-08-20")):
    a.add_patch(Rectangle((x, y), w, h, fill=False, ec=INK, lw=1)); a.text(x + 2, y + h - 2, l, fontsize=7.5, va="top", color="#4b5563"); a.text(x + 2, y + 3, t, fontsize=11.5, va="bottom")
f.savefig(ROOT / "cad/CRN-1000_general_arrangement.pdf"); f.savefig(OUT / "drawing.png", dpi=125); plt.close(f)
