"""Network Fusion Tracker (NFT): plots from every radar unit into one track set.

@trace SW-NFT-010 SW-NFT-020 SW-NFT-030 SW-NFT-080 SW-NFT-090 SW-NFT-100
"""
from math import radians, sin, cos
import numpy as np
from scipy.optimize import linear_sum_assignment
from .geo import Frame, polar_to_system, NM, FT
from .imm import Imm, H
from .registration import BiasEstimator
from .asterix import SystemTrack

GATE = 13.8          # chi-square, 2 dof, 0.999


class Track:
    __slots__ = ("number", "imm", "address", "fl", "hits", "last", "confirmed", "history")

    def __init__(self, number, imm, plot, t):
        self.number, self.imm, self.address, self.fl = number, imm, plot.address, plot.fl
        self.hits, self.last, self.confirmed, self.history = 1, t, False, [t]


class NetworkFusionTracker:
    def __init__(self, sites, system: Frame, sigma_rng=60.0, sigma_az=0.07, registration=True,
                 confirm_hits=3, confirm_window=20.0, coast_limit=25.0, imm=None):
        self.sites, self.system = sites, system
        self.sr, self.sa = sigma_rng, sigma_az
        self.registration = registration
        self.bias = {s: BiasEstimator(sigma_rng, sigma_az) for s in sites}
        self.confirm_hits, self.confirm_window, self.coast_limit = confirm_hits, confirm_window, coast_limit
        self.imm = imm or {}
        self.tracks, self._next, self.clock = {}, 1, 0.0
        self.stats = {"plots": 0, "late": 0, "unknown_site": 0, "associated": 0, "initiated": 0, "dropped": 0}

    # --- registration input -------------------------------------------------
    def reference(self, sic, rng, az, true_rng, true_az, t):
        if sic in self.bias:
            self.bias[sic].observe(rng - true_rng, az - true_az, t)

    # --- plot processing ----------------------------------------------------
    def _measure(self, p):
        site = self.sites[p.sic]
        rng, az = p.rho_nm * NM, p.theta_deg
        if self.registration and self.bias[p.sic].converged:
            rng, az = rng - self.bias[p.sic].x[0], az - self.bias[p.sic].x[1]
        alt = (p.fl if p.fl is not None else 100.0) * 100 * FT
        z = polar_to_system(rng, az, alt, site, self.system)
        a = radians(az)
        c = max(self.sa * np.pi / 180 * rng, 1.0) ** 2
        r = self.sr ** 2 if p.fl is not None else (self.sr * 4) ** 2
        u, n = np.array([sin(a), cos(a)]), np.array([cos(a), -sin(a)])
        return z, r * np.outer(u, u) + c * np.outer(n, n)

    def process(self, plots):
        """Process one time-ordered batch of plots (one radar sector)."""
        batch = []
        for p in plots:
            self.stats["plots"] += 1
            if p.sic not in self.sites:
                self.stats["unknown_site"] += 1
                continue
            # Checked before association: a late plot that misses the gate must not
            # start a new track (PR-004).
            if p.tod < self.clock - 2.0:
                self.stats["late"] += 1
                continue
            self.clock = max(self.clock, p.tod)
            z, R = self._measure(p)
            batch.append((p, z, R))
        if not batch:
            return
        ts = list(self.tracks.values())
        used = set()
        if ts:
            cost = np.full((len(batch), len(ts)), 1e6)
            pred = {}
            for i, (p, z, R) in enumerate(batch):
                for j, k in enumerate(ts):
                    if p.address and k.address and p.address != k.address:
                        continue
                    if abs(k.imm.xs[0][0] - z[0]) + abs(k.imm.xs[0][2] - z[1]) > 25000:
                        continue
                    pr = k.imm.predict(p.tod)
                    x, P = Imm.combine(*pr)
                    v = z - H @ x
                    S = H @ P @ H.T + R
                    d = v @ np.linalg.solve(S, v)
                    same = p.address is not None and p.address == k.address
                    if d < (GATE * 4 if same else GATE):
                        cost[i, j] = d + np.log(np.linalg.det(S)) - (40 if same else 0)
                        pred[i, j] = pr
            for i, j in zip(*linear_sum_assignment(cost)):
                if cost[i, j] < 1e5:
                    p, z, R = batch[i]
                    k = ts[j]
                    k.imm.update(z, R, p.tod, pred[i, j])
                    k.address = k.address or p.address
                    k.fl = p.fl if p.fl is not None else k.fl
                    k.last = max(k.last, p.tod)
                    k.history = [h for h in k.history if h > p.tod - self.confirm_window] + [p.tod]
                    k.confirmed = k.confirmed or len(k.history) >= self.confirm_hits
                    self.stats["associated"] += 1
                    used.add(i)
        for i, (p, z, R) in enumerate(batch):
            if i not in used:
                self.tracks[self._next] = Track(self._next, Imm(z, R, p.tod, **self.imm), p, p.tod)
                self._next = self._next % 65535 + 1
                self.stats["initiated"] += 1

    def maintain(self, t):
        for n in [n for n, k in self.tracks.items() if t - k.last > (self.coast_limit if k.confirmed else self.confirm_window)]:
            del self.tracks[n]
            self.stats["dropped"] += 1

    def output(self, t, update_period=5.0):
        """System tracks extrapolated to a common time of applicability."""
        out = []
        for k in self.tracks.values():
            if k.confirmed:
                x, _ = k.imm.estimate(t)
                out.append(SystemTrack(25, 1, k.number, t, x[0], x[2], x[1], x[3], k.fl, t - k.last > 2 * update_period))
        return out
