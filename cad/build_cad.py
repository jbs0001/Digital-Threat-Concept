"""Build the unit CAD from model parameters: STEP, GLB, bill of materials and views.

Notional solids for illustration and interface checks, not for manufacture.
"""
import csv, sys
from pathlib import Path
import cadquery as cq
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from modelio import load, evaluate

HERE = Path(__file__).parent
m, _ = load()
P = evaluate(m)
M = 1000.0
W, H, ZC = P["antennaWidth"] * M, P["antennaHeight"] * M, P["antennaCentreHeight"] * M
SPAN = P["outriggerHalfSpan"] * M
box = lambda x, y, z, c, f=0: (lambda b: b.edges("|Z").fillet(f) if f else b)(cq.Workplane("XY").box(x, y, z)).translate(c)
cyl = lambda r, h, c, ax="XY": cq.Workplane(ax).circle(r).extrude(h).translate(c)


def trailer():
    b = box(11000, 300, 260, (0, -550, 950)).union(box(11000, 300, 260, (0, 550, 950))).union(box(11000, 2450, 90, (0, 0, 1125)))
    for x in range(-5000, 5001, 1250):
        b = b.union(box(140, 2300, 180, (x, 0, 980)))
    return b.union(box(1500, 180, 180, (-6200, 0, 900))).union(cyl(90, 700, (-6700, 0, 250)))


def wheels():
    b = None
    for x in (1700, 2950, 4200):
        for y in (-1225, 905):
            w = cq.Workplane("XZ").circle(480).extrude(-320).edges().fillet(45).cut(
                cq.Workplane("XZ").circle(250).extrude(-90)).translate((x, y, 480))
            b = w if b is None else b.union(w)
    return b


def outriggers():
    b = None
    for x in (-3600, 5000):
        for s in (-1, 1):
            o = box(200, SPAN - 900, 160, (x, s * (SPAN + 900) / 2, 860)).union(cyl(70, 860, (x, s * SPAN, 60))).union(cyl(260, 60, (x, s * SPAN, 0)))
            b = o if b is None else b.union(o)
    return b


def shelter():
    b = box(4300, 2400, 2350, (-300, 0, 2345), 60)
    b = b.cut(box(900, 40, 1950, (-1500, -1200, 2230))).union(box(860, 30, 1910, (-1500, -1190, 2230)))
    for x in (0, 700, 1400):
        b = b.cut(box(560, 60, 420, (x, -1200, 2900)))
    for i in range(4):
        b = b.union(box(900, 280, 40, (-1500, -1340 - i * 260, 1080 - i * 250)))
    return b


def power_unit():
    b = box(1900, 2200, 1900, (-4450, 0, 2120), 80)
    for i in range(9):
        b = b.cut(box(1300, 60, 60, (-4450, -1100, 1600 + i * 130)))
    return b.union(cyl(70, 500, (-4950, 700, 3050)))


def cooling_unit():
    b = box(900, 2200, 1500, (-2980, 0, 1920), 40)
    for y in (-550, 550):
        b = b.cut(cyl(420, 80, (-2980, y, 2600))).union(cyl(110, 90, (-2980, y, 2590)))
        for a in range(0, 180, 45):
            b = b.union(box(800, 60, 20, (0, 0, 0)).rotate((0, 0, 0), (0, 0, 1), a).translate((-2980, y, 2640)))
    return b


MX = 3400


def mast():
    b, z = box(1500, 1500, 500, (MX, 0, 1420)), 1670
    top = ZC - H / 2 - 900
    n = 5
    for i in range(n):
        a, h = 1150 - i * 90, (top - 1670) / n
        s = a / 2 - 40
        for x in (-s, s):
            for y in (-s, s):
                b = b.union(box(80, 80, h, (MX + x, y, z + h / 2)))
        for y in (-s, s):
            d = cq.Workplane("XZ").polyline([(-s, 0), (-s + 90, 0), (s, h), (s - 90, h)]).close().extrude(40).translate((MX, y + 20, z))
            b = b.union(d).union(d.mirror("YZ", (MX, 0, 0)))
        for x in (-s, s):
            d = cq.Workplane("YZ").polyline([(-s, 0), (-s + 90, 0), (s, h), (s - 90, h)]).close().extrude(40).translate((MX + x - 20, 0, z))
            b = b.union(d)
        b = b.union(box(a, a, 60, (MX, 0, z + h)))
        z += h
    return b


def pedestal():
    z = ZC - H / 2 - 870
    return cyl(560, 180, (MX, 0, z)).union(cyl(430, 420, (MX, 0, z + 180))).union(cyl(520, 120, (MX, 0, z + 600))).union(
        box(520, 380, 360, (MX, -560, z + 300)))


def turntable():
    z = ZC - H / 2 - 150
    b = box(900, 1500, 160, (MX, 0, z + 80))
    for y in (-520, 520):
        b = b.union(cq.Workplane("XZ").polyline([(-380, 0), (260, 0), (260, 1900), (120, 1900)]).close().extrude(80).translate((MX, y + 40, z + 160)))
    return b.union(box(140, 200, 3200, (MX + 200, 0, z + 1650)))


def primary_antenna():
    x = MX + 400
    b = box(170, W, H, (x, 0, ZC))
    n = 26
    for i in range(n):                                       # horizontal feed rows
        b = b.cut(box(30, W - 160, 34, (x + 85, 0, ZC - H / 2 + (i + .5) * H / n)))
    for y in (-W / 6 * 1.35, W / 6 * 1.35):                  # fold lines
        b = b.cut(box(200, 14, H + 10, (x, y, ZC)))
        for z in (-H / 3, 0, H / 3):
            b = b.union(cyl(38, 260, (x - 110, y, ZC + z - 130)))
    for y in range(int(-W / 2 + 300), int(W / 2), 600):
        b = b.union(box(110, 50, H - 200, (x - 130, y, ZC)))
    return b


def secondary_antenna():
    x, z = MX + 330, ZC + H / 2 + 620
    b = box(140, 4200, 520, (x, 0, z), 30)
    for i in range(33):
        b = b.union(box(60, 34, 470, (x + 95, -2020 + i * 126, z)))
    return b.union(box(100, 900, 500, (x - 90, 0, z - 380)))


def small_antennas():
    b = cyl(28, 1400, (1500, 900, 3520)).union(cyl(55, 900, (1500, 900, 4900)))      # ADS-B
    b = b.union(cyl(110, 120, (900, 900, 3520))).union(cyl(110, 120, (900, 500, 3520)))   # time
    dish = cq.Workplane("XZ").circle(330).extrude(120).faces("<Y").workplane().circle(290).cutBlind(-60)
    return b.union(cyl(35, 900, (300, 950, 3520))).union(dish.translate((300, 940, 4400)))


ITEMS = [  # item, builder, colour, model part, mass expression, make or buy
    ("Trailer chassis", trailer, (.20, .23, .27), "trailer", "trailerMass", "Make"), ("Wheels and axles", wheels, (.07, .07, .08), "trailer", None, "Buy"),
    ("Outriggers", outriggers, (.85, .45, .10), "trailer", None, "Make"), ("Lift mast", mast, (.58, .61, .65), "trailer", "mastMass", "Make"),
    ("Equipment shelter", shelter, (.93, .94, .95), "shelter", "shelterMass", "Buy"), ("Power unit", power_unit, (.80, .82, .84), "power", "powerUnitMass", "Buy"),
    ("Cooling unit", cooling_unit, (.68, .72, .77), "cooling", "coolingMass", "Buy"), ("Pedestal and drive", pedestal, (.30, .33, .38), "pedestal", "pedestalMass", "Make"),
    ("Antenna turntable", turntable, (.42, .45, .50), "pedestal", None, "Make"), ("Primary antenna", primary_antenna, (.96, .96, .93), "psr", "psrAntennaMass", "Make"),
    ("Secondary radar antenna", secondary_antenna, (.90, .28, .20), "ssr", "ssrAntennaMass", "Buy"), ("ADS-B, time and link antennas", small_antennas, (.88, .89, .90), "adsb", None, "Buy")]

if __name__ == "__main__":
    asm, whole = cq.Assembly(name="CAIRN_RSU"), []
    for i, (n, f, c, part, _, _) in enumerate(ITEMS):
        s = f()
        whole.append(s.val())
        asm.add(s, name=f"{i + 1:02d}_{part}_{n.replace(' ', '_').replace(',', '')}", color=cq.Color(*c))
    asm.export(str(HERE / "CAIRN_RSU_assembly.step"))
    asm.export(str(HERE / "CAIRN_RSU_assembly.glb"), tolerance=4.0, angularTolerance=0.35)
    comp = cq.Compound.makeCompound(whole)
    bb = comp.BoundingBox()
    print("deployed envelope m", round(bb.xlen / M, 2), round(bb.ylen / M, 2), round(bb.zlen / M, 2))
    for v, d in {"side": (0, -1, 0), "front": (1, 0, 0), "top": (0, 0, 1), "iso": (.8, -1, .55)}.items():
        cq.exporters.export(cq.Workplane(obj=comp), str(HERE / f"view_{v}.svg"),
                            opt={"width": 1400, "height": 1000, "marginLeft": 20, "marginTop": 20, "showAxes": False, "projectionDir": d,
                                 "strokeWidth": 9.0, "strokeColor": (20, 30, 50), "showHidden": False})
    extra = [("Transmitter and receiver cabinet", "transmitter", "transmitterMass", "Make"), ("Processing cabinet", "processor", "processingMass", "Buy"),
             ("Cables, earthing kit and spares", "trailer", "ancillaryMass", "Buy")]
    rows = [(n, p, k, b) for n, _, _, p, k, b in ITEMS] + extra
    with open(HERE / "CAIRN_EBOM.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["Item", "Part number", "Description", "Model element", "Quantity", "Unit mass kg", "Make or buy"])
        for i, (n, p, k, b) in enumerate(rows, 1):
            w.writerow([i, f"CRN-{1000 + i * 10}", n, f"network.rsu.{p}", 1, f"{P[k]:g}" if k else "included in parent", b])
        w.writerow(["", "", "Total", "", "", f"{P['grossMass']:g}", ""])
