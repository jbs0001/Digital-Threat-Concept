import pytest
from cairn.health import HealthMonitor, Status, UnitState

req = pytest.mark.req


@req("SW-NMS-010")
def test_states():
    h = HealthMonitor()
    assert h.state(1, 0) == UnitState.OFFLINE
    h.report(Status(1, 0))
    assert h.state(1, 1) == UnitState.OPERATIONAL
    h.report(Status(1, 1, ("ADSB",)))
    assert h.state(1, 1) == UnitState.DEGRADED
    h.report(Status(1, 2, ("DRIVE",)))
    assert h.state(1, 2) == UnitState.OFFLINE


@req("SW-NMS-010")
def test_holdover_degrades_then_time_error_removes():
    h = HealthMonitor()
    h.report(Status(1, 0, holdover_s=60, time_error_us=9))
    assert h.state(1, 0) == UnitState.DEGRADED
    h.report(Status(1, 1, holdover_s=90000, time_error_us=101))
    assert h.state(1, 1) == UnitState.OFFLINE


@req("SW-NMS-020")
def test_heartbeat_timeout_boundary():
    h = HealthMonitor()
    h.report(Status(1, 10))
    assert h.state(1, 13.0) == UnitState.OPERATIONAL
    assert h.state(1, 13.01) == UnitState.OFFLINE


@req("SW-NMS-030")
def test_plots_withheld_in_maintenance_and_offline():
    h = HealthMonitor()
    h.report(Status(1, 0))
    assert h.accept_plots(1, 1)
    h.set_maintenance(1, True, 1, "op1")
    assert not h.accept_plots(1, 1)
    h.set_maintenance(1, False, 2, "op1")
    assert h.accept_plots(1, 2) and not h.accept_plots(1, 9)


@req("SW-NMS-040")
def test_each_change_logged_once_and_acknowledged():
    h = HealthMonitor()
    h.report(Status(1, 0))
    for t in (4, 5, 6):
        h.tick(t)
    assert [(a["from"], a["to"]) for a in h.alarms] == [("offline", "operational"), ("operational", "offline")]
    h.acknowledge(1, "op1")
    assert h.alarms[1]["acknowledged"] and h.alarms[1]["by"] == "op1"


@req("SW-NMS-050")
def test_operator_required():
    h = HealthMonitor()
    h.report(Status(1, 0))
    for f in (lambda: h.set_maintenance(1, True, 1, ""), lambda: h.acknowledge(0, None)):
        with pytest.raises(PermissionError):
            f()
