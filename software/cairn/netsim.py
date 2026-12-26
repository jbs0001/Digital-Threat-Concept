"""CAIRN Network Simulator (NETSIM): traffic, radar measurement and scoring.

The simulator is the model that is verified, validated and accredited in the
CAIRN-MSV document set. It never shares code with the tracker except geodesy.
@trace SW-SIM-010 SW-SIM-020 SW-SIM-030
"""
from math import radians, sin, cos, hypot
import numpy as np
from .geo import Frame, lla_to_ecef, system_to_polar, NM, FT
from .asterix import Plot, encode_048, decode_048
from .fusion import NetworkFusionTracker

REF = (44.0, -100.0)      # fictional network reference point


def layout(n=4, spacing_nm=45.0):
    """Units on a line, triangle or square, or on a grid four wide for 5 to 12 units."""
    h = spacing_nm * NM / 2
    pts = {1: [(0, 0)], 2: [(-h, 0), (h, 0)], 3: [(-h, -h * .577), (h, -h * .577), (0, h * 1.155)],
           4: [(-h, -h), (h, -h), (h, h), (-h, h)]}
    grid = [((c - 1.5) * 2 * h, (r - 1) * 2 * h) for r in (1, 0, 2) for c in (1, 2, 0, 3)]
    pts = pts[n] if n <= 4 else grid[:n]
    out = {}
    for i, (e, no) in enumerate(pts, 1):
        out[i] = Frame(REF[0] + no / 111100.0, REF[1] + e / (111100.0 * cos(radians(REF[0]))), 300.0)
    return out


class Aircraft:
    """Straight legs with level coordinated turns at a set bank rate."""

    def __init__(self, i, rng, area=60 * NM, manoeuvre=False):
        self.i, self.address = i, 0xA00000 + i * 37
        self.e, self.n = rng.uniform(-area, area, 2)
        self.v = rng.uniform(110, 250)
        self.hdg = rng.uniform(0, 360)
        self.fl = rng.uniform(80, 380)
        self.turns, t = [], rng.uniform(20, 120)
        while t < 3600:
            d = rng.uniform(15, 60)
            self.turns.append((t, t + d, rng.choice([-1, 1]) * (3.0 if manoeuvre else rng.uniform(0.7, 1.5))))
            t += d + (rng.uniform(20, 60) if manoeuvre else rng.uniform(120, 400))
        self.t, self.area = 0.0, area

    def advance(self, t):
        while self.t < t - 1e-9:
            d = min(0.25, t - self.t)
            rate = next((r for a, b, r in self.turns if a <= self.t < b), 0.0)
            if hypot(self.e, self.n) > self.area * 1.35:            # turn back to the network
                want = np.degrees(np.arctan2(-self.e, -self.n)) % 360
                rate = 1.5 * np.sign((want - self.hdg + 180) % 360 - 180)
            self.hdg += rate * d
            self.e += self.v * sin(radians(self.hdg)) * d
            self.n += self.v * cos(radians(self.hdg)) * d
            self.t += d
        return self.e, self.n


def run(seed=1, n_ac=40, duration=600.0, units=4, spacing_nm=45.0, rpm=12.5, sigma_rng=30.0, sigma_az=0.068,
        pd=0.97, range_nm=120.0, bias_rng=(80, -60, 45, -90), bias_az=(0.18, -0.22, 0.15, -0.12),
        registration=True, adsb=0.9, outage=None, time_error=None, manoeuvre=False, warmup=240.0,
        tracker=None, false_plots=1.0, area_nm=60.0):
    """Run one scenario and score fused tracks against truth.

    outage: (unit, start, end); time_error: (unit, seconds of clock error).
    """
    bias_rng, bias_az = [(b * 3)[:units] for b in (tuple(bias_rng), tuple(bias_az))]
    g = np.random.default_rng(seed)
    system = Frame(*REF)
    sites = layout(units, spacing_nm)
    nft = NetworkFusionTracker(sites, system, sigma_rng, sigma_az, registration=registration, **(tracker or {}))
    fleet = [Aircraft(i, g, area=area_nm * NM, manoeuvre=manoeuvre) for i in range(n_ac)]
    equipped = g.random(n_ac) < adsb
    scan = 60.0 / rpm
    phase = g.uniform(0, 360, units)
    err, det, opp, cont, false_tracks, verr, swaps, coverage = [], 0, 0, [], 0, [], 0, []
    last_id, seen = {}, {}
    step, t, nbytes = 0.5, 0.0, 0
    while t < duration:
        t1 = t + step
        for a in fleet:
            a.advance(t)
        for u, site in sites.items():
            if outage and outage[0] == u and outage[1] <= t < outage[2]:
                continue
            lo = (phase[u - 1] + t / scan * 360) % 360
            width = step / scan * 360
            batch = []
            for a in fleet:
                alt = a.fl * 100 * FT
                ecef = system_ecef(system, a.e, a.n, alt)
                r, az, el = system_to_polar(ecef, site)
                d = (az - lo) % 360
                if d >= width or r > range_nm * NM or el < 0.3:
                    continue
                opp += 1
                if g.random() > pd:
                    continue
                det += 1
                tm = t + d / 360 * scan
                a_e = a.e + a.v * sin(radians(a.hdg)) * (tm - t)
                a_n = a.n + a.v * cos(radians(a.hdg)) * (tm - t)
                r, az, _ = system_to_polar(system_ecef(system, a_e, a_n, alt), site)
                mr = r + bias_rng[u - 1] + g.normal(0, sigma_rng)
                ma = (az + bias_az[u - 1] + g.normal(0, sigma_az)) % 360
                stamp = tm + (time_error[1] if time_error and time_error[0] == u else 0.0)
                batch.append(Plot(25, 10 + u, max(0, stamp), mr / NM, ma, 5, 0o1200, round(a.fl * 4) / 4, a.address))
                if equipped[a.i]:                     # ADS-B position carries its own 20 m error
                    e2, n2 = a_e + g.normal(0, 20), a_n + g.normal(0, 20)
                    rr, ra, _ = system_to_polar(system_ecef(system, e2, n2, alt), site)
                    nft.reference(u, mr, ma, rr, ra, tm)
            for _ in range(g.poisson(false_plots * step / scan)):
                batch.append(Plot(25, 10 + u, t, g.uniform(5, 60), g.uniform(lo, lo + width) % 360, 1))
            if batch:
                wire = encode_048(batch)
                nbytes += len(wire)
                plots = decode_048(wire)
                for p in plots:
                    p.sic -= 10
                nft.process(sorted(plots, key=lambda p: p.tod))
        t = t1
        nft.maintain(t)
        if abs(t / 5 - round(t / 5)) < 1e-9 and t >= warmup:
            for a in fleet:
                a.advance(t)
            out = nft.output(t)
            byaddr = {}
            for o in out:
                byaddr.setdefault(nft.tracks[o.number].address, []).append(o)
            false_tracks += len(byaddr.get(None, []))
            for a in fleet:
                if hypot(a.e, a.n) > area_nm * NM:
                    continue
                truth = system.from_ecef(system_ecef(system, a.e, a.n, a.fl * 100 * FT))[:2]
                c = byaddr.get(a.address, [])
                cont.append(bool(c) and not c[0].coasting)
                if c:
                    o = min(c, key=lambda o: hypot(o.x - truth[0], o.y - truth[1]))
                    err.append(hypot(o.x - truth[0], o.y - truth[1]))
                    verr.append(hypot(o.vx - a.v * sin(radians(a.hdg)), o.vy - a.v * cos(radians(a.hdg))))
                    if last_id.get(a.i, o.number) != o.number:
                        swaps += 1
                    last_id[a.i] = o.number
    e = np.array(err)
    return {"rms_m": float(np.sqrt((e**2).mean())), "p95_m": float(np.percentile(e, 95)),
            "speed_rms_ms": float(np.sqrt((np.array(verr)**2).mean())),
            "continuity": float(np.mean(cont)), "pd_measured": det / max(opp, 1),
            "false_tracks_per_update": false_tracks / max(1, (duration - warmup) / 5 + 1), "id_changes": swaps,
            "bias_az_error": [float(nft.bias[u].x[1] - bias_az[u - 1]) for u in sites],
            "bias_rng_error": [float(nft.bias[u].x[0] - bias_rng[u - 1]) for u in sites],
            "bytes_per_s": nbytes / duration, "samples": int(e.size), "stats": nft.stats, "seed": seed}


def system_ecef(system, e, n, alt):
    """Point at the given altitude above the ground position east, north of REF."""
    lat = system.lat + n / 111100.0
    lon = system.lon + e / (111100.0 * cos(radians(system.lat)))
    return lla_to_ecef(lat, lon, alt)
