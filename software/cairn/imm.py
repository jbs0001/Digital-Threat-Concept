"""Two-model interacting multiple model (IMM) horizontal filter.

State is [x, vx, y, vy] in the system plane. Both models are nearly constant
velocity; they differ in process noise (steady flight and manoeuvre).
@trace SW-NFT-040 SW-NFT-050
"""
import numpy as np

H = np.array([[1., 0, 0, 0], [0, 0, 1., 0]])
I4 = np.eye(4)


def _fq(dt, q):
    F = np.array([[1, dt, 0, 0], [0, 1, 0, 0], [0, 0, 1, dt], [0, 0, 0, 1.]])
    a, b, c = q * dt**3 / 3, q * dt**2 / 2, q * dt
    Q = np.array([[a, b, 0, 0], [b, c, 0, 0], [0, 0, a, b], [0, 0, b, c]])
    return F, Q


class Imm:
    def __init__(self, z, R, t, q=(0.05, 60.0), sojourn=(120.0, 40.0), v0=260.0):
        self.t, self.q, self.sojourn = t, q, sojourn
        x = np.array([z[0], 0, z[1], 0.])
        P = np.diag([R[0, 0], v0**2, R[1, 1], v0**2])
        P[0, 2] = P[2, 0] = R[0, 1]
        self.xs, self.Ps = [x.copy(), x.copy()], [P.copy(), P.copy()]
        self.mu = np.array([0.8, 0.2])

    def _transition(self, dt):
        p = [min(0.5, dt / s) for s in self.sojourn]
        return np.array([[1 - p[0], p[0]], [p[1], 1 - p[1]]])

    def predict(self, t):
        """Return the mode-conditioned prediction without changing the state."""
        dt = max(0.0, t - self.t)
        T = self._transition(dt)
        c = T.T @ self.mu
        xs, Ps = [], []
        for j in range(2):
            w = T[:, j] * self.mu / c[j]
            x0 = w[0] * self.xs[0] + w[1] * self.xs[1]
            P0 = sum(w[i] * (self.Ps[i] + np.outer(self.xs[i] - x0, self.xs[i] - x0)) for i in range(2))
            F, Q = _fq(dt, self.q[j])
            xs.append(F @ x0)
            Ps.append(F @ P0 @ F.T + Q)
        return xs, Ps, c

    @staticmethod
    def combine(xs, Ps, mu):
        x = mu[0] * xs[0] + mu[1] * xs[1]
        P = sum(mu[i] * (Ps[i] + np.outer(xs[i] - x, xs[i] - x)) for i in range(2))
        return x, P

    def update(self, z, R, t, pred=None):
        xs, Ps, c = pred or self.predict(t)
        L = np.zeros(2)
        for j in range(2):
            v = z - H @ xs[j]
            S = H @ Ps[j] @ H.T + R
            Si = np.linalg.inv(S)
            K = Ps[j] @ H.T @ Si
            A = I4 - K @ H
            xs[j] = xs[j] + K @ v
            Ps[j] = A @ Ps[j] @ A.T + K @ R @ K.T          # Joseph form
            L[j] = np.exp(-0.5 * v @ Si @ v) / np.sqrt(np.linalg.det(S)) + 1e-300
        mu = c * L
        self.mu = mu / mu.sum()
        self.xs, self.Ps, self.t = xs, Ps, max(self.t, t)

    def estimate(self, t):
        xs, Ps, c = self.predict(t)
        return self.combine(xs, Ps, c)
