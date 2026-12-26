import numpy as np
import pytest
from cairn.asterix import Plot
from cairn.fusion import NetworkFusionTracker
from cairn.geo import Frame, polar_to_system, system_to_polar, NM, FT
from cairn.imm import Imm
from cairn.netsim import layout, system_ecef, REF
from cairn.registration import BiasEstimator

req = pytest.mark.req
SYS = Frame(*REF)


def plot_at(e, n, t, sic=1, addr=0xABC001, fl=200.0, sites=None):
    s = (sites or layout())[sic]
    r, az, _ = system_to_polar(system_ecef(SYS, e, n, fl * 100 * FT), s)
    return Plot(25, sic, t, r / NM, az, 5, None, fl, addr)


def tracker(**k):
    return NetworkFusionTracker(layout(), SYS, registration=False, **k)


def fly(nft, times, v=200.0, **k):
    for t in times:
        nft.process([plot_at(-20000 + v * t, 5000, t, **k)])
        nft.maintain(t)


@req("SW-NFT-010")
@pytest.mark.parametrize("e,n,fl", [(0, 0, 100), (60000, -40000, 350), (-90000, 80000, 50)])
def test_all_units_place_aircraft_at_same_point(e, n, fl):
    ecef = system_ecef(SYS, e, n, fl * 100 * FT)
    truth = SYS.from_ecef(ecef)[:2]
    for s in layout().values():
        r, az, _ = system_to_polar(ecef, s)
        assert np.linalg.norm(polar_to_system(r, az, fl * 100 * FT, s, SYS) - truth) < 60


@req("SW-NFT-010")
def test_slant_range_correction_matters():
    s = layout()[1]
    ecef = system_ecef(SYS, -35000, -35000, 11000)
    r, az, _ = system_to_polar(ecef, s)
    truth = SYS.from_ecef(ecef)[:2]
    wrong = np.linalg.norm(polar_to_system(r, az, 300, s, SYS) - truth)
    right = np.linalg.norm(polar_to_system(r, az, 11000, s, SYS) - truth)
    assert right < 60 < wrong


@req("SW-NFT-020")
def test_address_keeps_crossing_aircraft_apart():
    nft = tracker()
    for k in range(20):
        t = k * 4.8
        nft.process([plot_at(-10000 + 200 * t, 0, t, addr=0xA1), plot_at(10000 - 200 * t, 100, t, addr=0xB2)])
    assert sorted(k.address for k in nft.tracks.values()) == [0xA1, 0xB2]


@req("SW-NFT-020")
def test_far_plot_starts_new_track():
    nft = tracker()
    fly(nft, np.arange(0, 20, 4.8))
    nft.process([plot_at(40000, 40000, 21, addr=None)])
    assert len(nft.tracks) == 2


@req("SW-NFT-030")
def test_track_confirms_on_third_plot():
    nft = tracker()
    fly(nft, [0, 4.8])
    assert nft.output(5) == []
    fly(nft, [9.6])
    assert len(nft.output(10)) == 1


@req("SW-NFT-030")
def test_three_plots_outside_window_do_not_confirm():
    nft = tracker()
    fly(nft, [0, 15, 30])
    assert nft.output(30) == []


def turning_filter(rate_deg, n=40):
    f = Imm(np.array([0., 0.]), np.eye(2) * 900, 0)
    x, h, steady = np.zeros(2), 0.0, None
    for k in range(1, n):
        for _ in range(48):                                   # fine steps, so the path is a true arc
            h += np.radians(rate_deg) * 0.1 if k >= 20 else 0
            x = x + 200 * 0.1 * np.array([np.cos(h), np.sin(h)])
        f.update(x, np.eye(2) * 900, k * 4.8)
        if k == 19:
            steady = f.mu.copy()
    return f, steady, h


@req("SW-NFT-040")
def test_turn_model_takes_over_in_turn():
    f, steady, _ = turning_filter(3.0)
    assert steady[0] > 0.7 and f.mu[2] > 0.7


@req("SW-NFT-040")
@pytest.mark.parametrize("rate", [-3.0, 1.5, 3.0])
def test_turn_rate_and_velocity_are_estimated(rate):
    f, _, h = turning_filter(rate)
    x, _ = f.combine(f.xs, f.Ps, f.mu)
    assert abs(np.degrees(x[4]) - rate) < 0.4
    assert np.hypot(x[1] - 200 * np.cos(h), x[3] - 200 * np.sin(h)) < 8


@req("SW-NFT-050")
def test_filter_consistency_in_steady_flight():
    g, nees = np.random.default_rng(7), []
    for _ in range(60):
        v = g.normal(0, 120, 2)
        x, f = np.zeros(2), None
        for k in range(40):
            x = x + v * 4.8
            z = x + g.normal(0, 60, 2)
            if f is None:
                f = Imm(z, np.eye(2) * 3600, k * 4.8, q=(0.05, 60.0, 0.5))
            else:
                f.update(z, np.eye(2) * 3600, k * 4.8)
        s, P = f.combine(f.xs, f.Ps, f.mu)
        d = s[[0, 2]] - x
        nees.append(d @ np.linalg.solve(P[np.ix_([0, 2], [0, 2])], d))
    # the filter may be conservative (the manoeuvre model inflates P) but never optimistic
    assert 0.5 < np.mean(nees) < 2.54


@req("SW-NFT-060", "SW-NFT-070")
def test_bias_estimate_converges_with_outliers():
    g, b = np.random.default_rng(3), BiasEstimator(30, 0.068)
    for k in range(600):
        bad = k % 50 == 49
        b.observe(80 + g.normal(0, 30) + (5000 if bad else 0), 0.18 + g.normal(0, 0.068), k * 0.4)
    assert b.converged and b.rejected == 12
    assert abs(b.x[0] - 80) < 15 and abs(b.x[1] - 0.18) < 0.02


@req("SW-NFT-060")
def test_bias_handles_north_crossing():
    b = BiasEstimator(30, 0.068)
    for k in range(100):
        b.observe(0, 0.1 - 360, k)
    assert abs(b.x[1] - 0.1) < 0.02


@req("SW-NFT-080")
def test_coasted_track_is_marked_then_deleted():
    nft = tracker()
    fly(nft, np.arange(0, 30, 4.8))
    last = 28.8
    nft.maintain(last + 15)
    assert nft.output(last + 15)[0].coasting
    nft.maintain(last + 24.9)
    assert len(nft.tracks) == 1
    nft.maintain(last + 25.1)
    assert not nft.tracks


@req("SW-NFT-090")
def test_late_plot_is_counted_and_ignored():
    nft = tracker()
    fly(nft, np.arange(0, 30, 4.8))
    before = next(iter(nft.tracks.values())).imm.xs[0].copy()
    nft.process([plot_at(-20000 + 200 * 24, 5000, 24.0)])
    assert nft.stats["late"] == 1 and (next(iter(nft.tracks.values())).imm.xs[0] == before).all()


@req("SW-NFT-100")
def test_unknown_unit_is_rejected():
    nft = tracker()
    p = plot_at(0, 0, 0)
    p.sic = 99
    nft.process([p])
    assert nft.stats["unknown_site"] == 1 and not nft.tracks
