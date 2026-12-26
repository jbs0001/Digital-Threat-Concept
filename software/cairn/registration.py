"""Sensor registration: per-radar range and azimuth bias estimation.

Uses aircraft that report a qualified ADS-B position as targets of
opportunity. Each residual drives a two-state (range bias, azimuth bias)
Kalman filter for the radar that produced the plot.
@trace SW-NFT-060 SW-NFT-070
"""
import numpy as np


class BiasEstimator:
    def __init__(self, sigma_rng, sigma_az, q=(0.02, 1e-7), limits=(500.0, 1.0)):
        self.x = np.zeros(2)
        self.P = np.diag([300.0**2, 0.5**2])
        self.R = np.diag([sigma_rng**2 + 25.0**2, sigma_az**2 + 0.02**2])
        self.Q = np.diag(q)
        self.limits, self.n, self.rejected, self.t = limits, 0, 0, None

    def observe(self, d_rng, d_az, t):
        d_az = (d_az + 180) % 360 - 180
        dt = 0 if self.t is None else max(0, t - self.t)
        self.t = t
        P = self.P + self.Q * dt
        v = np.array([d_rng, d_az]) - self.x
        S = P + self.R
        if v @ np.linalg.solve(S, v) > 16.0:      # one bad report must not move the bias
            self.rejected += 1
            self.P = P
            return
        K = P @ np.linalg.inv(S)
        self.x = np.clip(self.x + K @ v, [-self.limits[0], -self.limits[1]], self.limits)
        self.P = (np.eye(2) - K) @ P
        self.n += 1

    @property
    def converged(self):
        return self.n >= 30 and self.P[1, 1] ** 0.5 < 0.02
