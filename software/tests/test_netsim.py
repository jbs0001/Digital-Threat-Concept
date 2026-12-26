import numpy as np
import pytest
from cairn import netsim

req = pytest.mark.req


@req("SW-SIM-010")
def test_turn_rate_and_speed():
    a = netsim.Aircraft(0, np.random.default_rng(1))
    a.e = a.n = 0.0
    a.v, a.hdg, a.turns = 200.0, 0.0, [(10, 40, 3.0)]
    a.advance(10)
    assert abs(a.n - 2000) < 1 and abs(a.hdg) < 1e-9
    a.advance(40)
    assert abs(a.hdg - 90) < 0.8


@req("SW-SIM-020")
def test_detection_probability_and_outage_applied():
    r = netsim.run(seed=2, n_ac=20, duration=120, warmup=60, pd=0.8)
    assert abs(r["pd_measured"] - 0.8) < 0.03
    a = netsim.run(seed=2, n_ac=20, duration=120, warmup=60, false_plots=0)
    b = netsim.run(seed=2, n_ac=20, duration=120, warmup=60, false_plots=0, outage=(1, 0, 120))
    assert b["stats"]["plots"] < a["stats"]["plots"] * 0.85


@req("SW-SIM-030")
def test_same_seed_same_result():
    k = dict(seed=5, n_ac=10, duration=90, warmup=45)
    assert netsim.run(**k) == netsim.run(**k)
