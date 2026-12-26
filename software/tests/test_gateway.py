import pytest
from cairn.asterix import (AsterixError, Plot, SystemTrack, decode_048, decode_062, encode_048, encode_062)

req = pytest.mark.req
P = Plot(25, 11, 43200.5, 42.25, 181.25, 5, 0o1200, 350.25, 0xABCDEF)


@req("SW-GWY-010", "SYS-130")
def test_048_known_bytes():
    raw = encode_048([Plot(25, 11, 1.0, 1.0, 90.0, 5)])
    assert raw.hex() == "30000e" + "f0" + "190b" + "000080" + "a0" + "0100" + "4000"


@req("SW-GWY-010")
def test_048_round_trip_within_resolution():
    q = decode_048(encode_048([P, P]))
    assert len(q) == 2
    assert abs(q[0].rho_nm - P.rho_nm) <= 1 / 512 and abs(q[0].theta_deg - P.theta_deg) <= 0.0028
    assert (q[0].mode3a, q[0].fl, q[0].address, q[0].tod) == (P.mode3a, P.fl, P.address, P.tod)


@req("SW-GWY-010")
def test_negative_flight_level():
    assert decode_048(encode_048([Plot(25, 11, 0, 1, 1, 5, None, -5.0)]))[0].fl == -5.0


@req("SW-GWY-020", "SYS-130")
@pytest.mark.parametrize("coast", [False, True])
def test_062_round_trip(coast):
    t = SystemTrack(25, 1, 4711, 100.0, -51234.5, 80000.0, -210.25, 33.5, 240.0, coast)
    assert decode_062(encode_062([t]))[0] == t


@req("SW-GWY-030")
@pytest.mark.parametrize("raw", [b"", b"\x30", b"\x30\x00\x05\xf0", encode_048([P])[:-2], b"\x3e" + encode_048([P])[1:],
                                 b"\x30\x00\x04\x01", b"\x30\x00\x04\x80"])
def test_malformed_input_is_rejected(raw):
    with pytest.raises(AsterixError):
        decode_048(raw)


@req("SW-GWY-030")
def test_every_single_byte_truncation_is_rejected():
    good = encode_048([P])
    for n in range(len(good)):
        with pytest.raises(AsterixError):
            decode_048(good[:n])
