"""Interacting multiple model (IMM) horizontal filter with a coordinated turn model.

State is [x, vx, y, vy, w] in the system plane, where w is turn rate in rad/s,
positive to the left. Three models run together: steady flight, a general
manoeuvre, and a coordinated turn whose rate is estimated.
@trace SW-NFT-040 SW-NFT-050
"""
from math import sin, cos
import numpy as np

H = np.array([[1., 0, 0, 0, 0], [0, 0, 1., 0, 0]])
I5 = np.eye(5)
MODELS = ("steady", "manoeuvre", "turn")


def _cv(dt, q, qw):
    F = np.array([[1, dt, 0, 0, 0], [0, 1, 0, 0, 0], [0, 0, 1, dt, 0], [0, 0, 0, 1., 0], [0, 0, 0, 0, 0]])
    a, b, c = q * dt**3 / 3, q * dt**2 / 2, q * dt
    Q = np.array([[a, b, 0, 0, 0], [b, c, 0, 0, 0], [0, 0, a, b, 0], [0, 0, b, c, 0], [0, 0, 0, 0, qw]])
    return F, Q


def _turn(x, dt, q, qw):
    """Propagate a coordinated turn and return state, Jacobian and noise."""
    w, vx, vy = x[4], x[1], x[3]
    if abs(w * dt) < 1e-5:
        s, c, A, B, dA, dB = w * dt, 1.0, dt, w * dt * dt / 2, 0.0, dt * dt / 2
    else:
        s, c = sin(w * dt), cos(w * dt)
        A, B = s / w, (1 - c) / w
        dA, dB = (dt * c - A) / w, (dt * s - B) / w
    y = np.array([x[0] + A * vx - B * vy, c * vx - s * vy, x[2] + B * vx + A * vy, s * vx + c * vy, w])
    F = np.array([[1, A, 0, -B, dA * vx - dB * vy], [0, c, 0, -s, -dt * (s * vx + c * vy)],
                  [0, B, 1, A, dB * vx + dA * vy], [0, s, 0, c, dt * (c * vx - s * vy)], [0, 0, 0, 0, 1.]])
    _, Q = _cv(dt, q, 0)
    Q[4, 4] = qw * dt
    return y, F, Q


class Imm:
    def __init__(self, z, R, t, q=(0.05, 60.0, 0.5), sojourn=(120.0, 20.0, 40.0), qw=1e-5, w0=0.06, v0=260.0):
        self.t, self.q, self.sojourn, self.qw, self.w0 = t, q, sojourn, qw, w0
        x = np.array([z[0], 0, z[1], 0., 0.])
        P = np.diag([R[0, 0], v0**2, R[1, 1], v0**2, w0**2])
        P[0, 2] = P[2, 0] = R[0, 1]
        self.xs, self.Ps = [x.copy() for _ in q], [P.copy() for _ in q]
        self.mu = np.array([0.8, 0.1, 0.1]) if len(q) == 3 else np.array([0.8, 0.2])

    def _transition(self, dt):
        n = len(self.q)
        T = np.zeros((n, n))
        for i, s in enumerate(self.sojourn[:n]):
            p = min(0.5, dt / s)
            T[i] = p / (n - 1)
            T[i, i] = 1 - p
        return T

    def predict(self, t):
        """Return the mode-conditioned prediction without changing the state."""
        dt = max(0.0, t - self.t)
        T = self._transition(dt)
        c = T.T @ self.mu
        xs, Ps, n = [], [], len(self.q)
        for j in range(n):
            w = T[:, j] * self.mu / c[j]
            x0 = sum(w[i] * self.xs[i] for i in range(n))
            P0 = sum(w[i] * (self.Ps[i] + np.outer(self.xs[i] - x0, self.xs[i] - x0)) for i in range(n))
            if j < 2:
                F, Q = _cv(dt, self.q[j], self.w0**2)       # no turn rate information in these models
                xs.append(F @ x0)
            else:
                x1, F, Q = _turn(x0, dt, self.q[j], self.qw)
                xs.append(x1)
            Ps.append(F @ P0 @ F.T + Q)
        return xs, Ps, c

    @staticmethod
    def combine(xs, Ps, mu):
        x = sum(m * a for m, a in zip(mu, xs))
        P = sum(m * (p + np.outer(a - x, a - x)) for m, a, p in zip(mu, xs, Ps))
        return x, P

    def update(self, z, R, t, pred=None):
        xs, Ps, c = pred or self.predict(t)
        xs, Ps, L = list(xs), list(Ps), np.zeros(len(self.q))
        for j in range(len(self.q)):
            v = z - H @ xs[j]
            S = H @ Ps[j] @ H.T + R
            Si = np.linalg.inv(S)
            K = Ps[j] @ H.T @ Si
            A = I5 - K @ H
            xs[j] = xs[j] + K @ v
            Ps[j] = A @ Ps[j] @ A.T + K @ R @ K.T          # Joseph form
            L[j] = np.exp(-0.5 * v @ Si @ v) / np.sqrt(np.linalg.det(S)) + 1e-300
        mu = c * L
        self.mu = mu / mu.sum()
        self.xs, self.Ps, self.t = xs, Ps, max(self.t, t)

    def estimate(self, t):
        xs, Ps, c = self.predict(t)
        return self.combine(xs, Ps, c)
