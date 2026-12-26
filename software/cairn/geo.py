"""Geodesy for the common system plane.

@trace SW-NFT-010
"""
from math import sin, cos, sqrt, atan2, asin, radians, degrees
import numpy as np

A = 6378137.0
E2 = 6.69437999014e-3
NM = 1852.0
FT = 0.3048


def lla_to_ecef(lat, lon, h):
    la, lo = radians(lat), radians(lon)
    n = A / sqrt(1 - E2 * sin(la) ** 2)
    return np.array([(n + h) * cos(la) * cos(lo), (n + h) * cos(la) * sin(lo),
                     (n * (1 - E2) + h) * sin(la)])


def enu_matrix(lat, lon):
    la, lo = radians(lat), radians(lon)
    return np.array([[-sin(lo), cos(lo), 0],
                     [-sin(la) * cos(lo), -sin(la) * sin(lo), cos(la)],
                     [cos(la) * cos(lo), cos(la) * sin(lo), sin(la)]])


class Frame:
    """East-north-up frame tangent to WGS-84 at a reference point."""

    def __init__(self, lat, lon, h=0.0):
        self.lat, self.lon, self.h = lat, lon, h
        self.o = lla_to_ecef(lat, lon, h)
        self.R = enu_matrix(lat, lon)

    def from_ecef(self, p):
        return self.R @ (p - self.o)

    def to_ecef(self, e):
        return self.o + self.R.T @ e


def polar_to_system(rng, az_deg, alt_m, site: Frame, system: Frame):
    """Slant range, azimuth and pressure altitude to system-plane x, y.

    Elevation comes from the spherical-earth triangle (site radius, target
    radius, slant range), so slant range is corrected before projection.
    """
    rs, rt = A + site.h, A + alt_m
    s = max(-1.0, min(1.0, (rt * rt - rs * rs - rng * rng) / (2 * rs * rng)))
    el = asin(s)
    a = radians(az_deg)
    e = np.array([rng * cos(el) * sin(a), rng * cos(el) * cos(a), rng * sin(el)])
    return system.from_ecef(site.to_ecef(e))[:2]


def system_to_polar(ecef, site: Frame):
    e = site.from_ecef(ecef)
    return float(np.linalg.norm(e)), degrees(atan2(e[0], e[1])) % 360, degrees(atan2(e[2], sqrt(e[0]**2 + e[1]**2)))
