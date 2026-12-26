"""Network Management (NMS): unit health state and alarm handling.

@trace SW-NMS-010 SW-NMS-020 SW-NMS-030 SW-NMS-040 SW-NMS-050
"""
from dataclasses import dataclass, field
from enum import Enum


class UnitState(str, Enum):
    OFFLINE = "offline"
    OPERATIONAL = "operational"
    DEGRADED = "degraded"
    MAINTENANCE = "maintenance"


@dataclass
class Status:
    unit: int
    tod: float
    faults: tuple = ()
    holdover_s: float = 0.0
    time_error_us: float = 0.0


CRITICAL = {"PSR_TX", "SSR_TX", "DRIVE", "TIME"}


@dataclass
class HealthMonitor:
    heartbeat_timeout: float = 3.0
    time_error_limit_us: float = 100.0
    units: dict = field(default_factory=dict)
    maintenance: set = field(default_factory=set)
    alarms: list = field(default_factory=list)

    def report(self, s: Status):
        before = self.state(s.unit, s.tod)
        self.units[s.unit] = s
        self._log(s.unit, before, self.state(s.unit, s.tod), s.tod)

    def tick(self, now):
        for u, s in self.units.items():
            before = self.state(u, s.tod)
            after = self.state(u, now)
            if after != before and not any(a["unit"] == u and a["to"] == after and a["tod"] >= s.tod for a in self.alarms):
                self._log(u, before, after, now)

    def _log(self, unit, a, b, tod):
        if a != b:
            self.alarms.append({"unit": unit, "from": a, "to": b, "tod": tod, "acknowledged": False})

    def state(self, unit, now):
        if unit in self.maintenance:
            return UnitState.MAINTENANCE
        s = self.units.get(unit)
        if s is None or now - s.tod > self.heartbeat_timeout:
            return UnitState.OFFLINE
        if set(s.faults) & CRITICAL or s.time_error_us > self.time_error_limit_us:
            return UnitState.OFFLINE
        return UnitState.DEGRADED if s.faults or s.holdover_s > 0 else UnitState.OPERATIONAL

    def accept_plots(self, unit, now):
        """Fusion uses a unit's plots only while the unit is trustworthy."""
        return self.state(unit, now) in (UnitState.OPERATIONAL, UnitState.DEGRADED)

    def set_maintenance(self, unit, on, now, operator):
        if not operator:
            raise PermissionError("maintenance mode needs an authenticated operator")
        before = self.state(unit, now)
        (self.maintenance.add if on else self.maintenance.discard)(unit)
        self._log(unit, before, self.state(unit, now), now)

    def acknowledge(self, i, operator):
        if not operator:
            raise PermissionError("acknowledgement needs an authenticated operator")
        self.alarms[i].update(acknowledged=True, by=operator)
