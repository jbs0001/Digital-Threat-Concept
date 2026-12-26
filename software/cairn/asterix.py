"""ASTERIX codec: Category 048 plots in, Category 062 system tracks out.

Implements the item subset fixed in CAIRN-ICD-001 and CAIRN-ICD-002.
@trace SW-GWY-010 SW-GWY-020 SW-GWY-030
"""
import struct
from dataclasses import dataclass


class AsterixError(ValueError):
    """Record rejected: malformed length, category or field specification."""


@dataclass
class Plot:
    sac: int
    sic: int
    tod: float           # s since midnight UTC
    rho_nm: float
    theta_deg: float
    kind: int            # 1 PSR, 2 SSR, 3 SSR+PSR, 5 Mode S, 7 Mode S+PSR
    mode3a: int | None = None
    fl: float | None = None
    address: int | None = None


@dataclass
class SystemTrack:
    sac: int
    sic: int
    number: int
    tod: float
    x: float
    y: float
    vx: float
    vy: float
    fl: float | None = None
    coasting: bool = False
    confirmed: bool = True


def _fspec(present, last):
    out, frn = [], 1
    while True:
        b = 0
        for i in range(7):
            if frn + i in present:
                b |= 0x80 >> i
        frn += 7
        more = any(p >= frn for p in present)
        out.append(b | (1 if more else 0))
        if not more:
            return bytes(out)


def _read_fspec(buf, i, end):
    frns, base = [], 1
    while True:
        if i >= end:
            raise AsterixError("truncated FSPEC")
        b = buf[i]
        i += 1
        frns += [base + k for k in range(7) if b & (0x80 >> k)]
        base += 7
        if not b & 1:
            return frns, i


def _block(cat, records):
    body = b"".join(records)
    return struct.pack(">BH", cat, len(body) + 3) + body


def _tod(t):
    return (round(t * 128) % (86400 * 128)).to_bytes(3, "big")


def encode_048(plots):
    recs = []
    for p in plots:
        f = {1: bytes([p.sac, p.sic]), 2: _tod(p.tod), 3: bytes([(p.kind & 7) << 5]),
             4: struct.pack(">HH", min(65535, round(p.rho_nm * 256)),
                            round(p.theta_deg * 65536 / 360) & 0xFFFF)}
        if p.mode3a is not None:
            f[5] = struct.pack(">H", p.mode3a & 0x0FFF)
        if p.fl is not None:
            f[6] = struct.pack(">H", round(p.fl * 4) & 0x3FFF)
        if p.address is not None:
            f[8] = p.address.to_bytes(3, "big")
        recs.append(_fspec(f.keys(), 8) + b"".join(f[k] for k in sorted(f)))
    return _block(48, recs)


_LEN048 = {1: 2, 2: 3, 3: 1, 4: 4, 5: 2, 6: 2, 8: 3}


def _header(buf, cat):
    if len(buf) < 3:
        raise AsterixError("short block")
    c, n = struct.unpack(">BH", buf[:3])
    if c != cat:
        raise AsterixError(f"unexpected category {c}")
    if n != len(buf):
        raise AsterixError("length field does not match block")
    return n


def _items(buf, cat, lengths):
    end, i = _header(buf, cat), 3
    while i < end:
        frns, i = _read_fspec(buf, i, end)
        f = {}
        for k in frns:
            n = lengths.get(k)
            if n is None:
                raise AsterixError(f"item FRN {k} is not in the CAIRN subset")
            if i + n > end:
                raise AsterixError("truncated record")
            f[k] = buf[i:i + n]
            i += n
        yield f


def decode_048(buf):
    out = []
    for f in _items(buf, 48, _LEN048):
        if not {1, 2, 3, 4} <= f.keys():
            raise AsterixError("mandatory item missing")
        rho, th = struct.unpack(">HH", f[4])
        fl = None
        if 6 in f:
            v = struct.unpack(">H", f[6])[0] & 0x3FFF
            fl = (v - 0x4000 if v & 0x2000 else v) / 4
        out.append(Plot(f[1][0], f[1][1], int.from_bytes(f[2], "big") / 128, rho / 256,
                        th * 360 / 65536, f[3][0] >> 5,
                        struct.unpack(">H", f[5])[0] & 0x0FFF if 5 in f else None, fl,
                        int.from_bytes(f[8], "big") if 8 in f else None))
    return out


def encode_062(tracks):
    recs = []
    for t in tracks:
        # I062/080: MON=0 SPI=0 MRH=0 SRC=000 CNF | extents carry CST (coasted)
        o1 = 0 if t.confirmed else 0x02
        st = bytes([o1 | 1, 0 | 1, 0 | 1, 0x80 if t.coasting else 0]) if t.coasting else bytes([o1])
        f = {1: bytes([t.sac, t.sic]), 4: _tod(t.tod),
             6: round(t.x * 2).to_bytes(3, "big", signed=True) + round(t.y * 2).to_bytes(3, "big", signed=True),
             7: struct.pack(">hh", round(t.vx * 4), round(t.vy * 4)),
             12: struct.pack(">H", t.number), 13: st}
        if t.fl is not None:
            f[17] = struct.pack(">h", round(t.fl * 4))
        recs.append(_fspec(f.keys(), 17) + b"".join(f[k] for k in sorted(f)))
    return _block(62, recs)


def decode_062(buf):
    end, i, out = _header(buf, 62), 3, []
    size = {1: 2, 4: 3, 6: 6, 7: 4, 12: 2, 17: 2}
    while i < end:
        frns, i = _read_fspec(buf, i, end)
        f = {}
        for k in frns:
            if k == 13:
                j = i
                while buf[j] & 1:
                    j += 1
                n = j - i + 1
            elif k in size:
                n = size[k]
            else:
                raise AsterixError(f"item FRN {k} is not in the CAIRN subset")
            f[k] = buf[i:i + n]
            i += n
        vx, vy = struct.unpack(">hh", f[7])
        out.append(SystemTrack(f[1][0], f[1][1], struct.unpack(">H", f[12])[0],
                               int.from_bytes(f[4], "big") / 128,
                               int.from_bytes(f[6][:3], "big", signed=True) / 2,
                               int.from_bytes(f[6][3:], "big", signed=True) / 2, vx / 4, vy / 4,
                               struct.unpack(">h", f[17])[0] / 4 if 17 in f else None,
                               len(f[13]) > 3 and bool(f[13][3] & 0x80), not f[13][0] & 2))
    return out
