"""Cut separate skirts and trouser legs on the fitted torso and shoe lasts."""
import numpy as np
from scipy.interpolate import LinearNDInterpolator
from fitting import PATTERN, SKIN, cut_bodice
from forms import smooth, section, xyz
from sitter import H, weights, ramp
from appliques import details
from shore import beachwear

pi = np.pi
sin, cos = np.sin, np.cos
lin = np.linspace


def linear(hex_code):
    srgb = np.array(list(bytes.fromhex(hex_code))) / 255.0
    return np.where(srgb < 0.04045, srgb / 12.92, ((srgb + 0.055) / 1.055) ** 2.4)


class Panels:
    """Join panels by material, preserving sewn UV boundaries and smooth
    normals around each closed seam. One draw call per fabric or hardware."""

    def __init__(self):
        self.parts = {}

    def sheet(self, name, p, w, color, loop=True, flip=False, anchors=None):
        rows, cols, _ = p.shape
        index = np.arange(rows * cols).reshape(rows, cols)
        if loop:
            index = np.column_stack((index, index[:, 0]))
        tex = np.arange(index.size).reshape(index.shape)

        def faces(g):
            q = np.stack([g[:-1, :-1], g[:-1, 1:], g[1:, 1:], g[1:, :-1]], axis=-1).reshape(-1, 4)
            return q[:, ::-1] if flip else q

        uv = np.stack(np.meshgrid(lin(0, 1, index.shape[1]), lin(0, 1, rows)), axis=-1)
        if anchors is not None:
            # Carry each strand's attachment UV for the seated wrap.
            uv[:] = anchors[:, None]
        if len(w) == 1:
            w = np.repeat(w, rows * cols, axis=0)
        if len(w) == rows:
            w = np.repeat(w, cols, axis=0)
        assert len(w) == rows * cols, (name, w.shape, p.shape)
        self.parts.setdefault((name, color), []).append(
            (p.reshape(-1, 3), uv.reshape(-1, 2), faces(index), faces(tex), w)
        )

    def finish(self, actor):
        for (name, color), pieces in self.parts.items():
            base, texbase = 0, 0
            for p, uv, f, t, w in pieces:
                f += base
                t += texbase
                base += len(p)
                texbase += len(uv)
            v, uv, q, t, w = [np.concatenate(x) for x in zip(*pieces)]
            actor.add(name, v / H, uv, q, t, w, tint=linear(color))
            material = actor.g.materials[-1].pbrMetallicRoughness
            if name == "hardware":
                material.metallicFactor = 0.65
                material.roughnessFactor = 0.26
            if name == "shoes":
                material.roughnessFactor = 0.43


def angles(n):
    return lin(-pi, pi, n, endpoint=False)[None, :]


def footwear(panels, scan, pat, side):
    """Cut the new shoes on lasts taken from the original shoe sections."""
    s = 1 if side == "L" else -1
    a = angles(56)
    foot = weights(**{"foot" + side: 1})
    x, z = section(scan, 12).T
    take = x * s > 0
    style = pat.tailoring
    boot = style in ("coat", "trench", "moto")
    loafer = style in ("cardigan", "wrap", "ribbon")
    toe, heel = z[take].max() - (8 if boot else 15), z[take].min()
    r = np.ptp(x[take]) * (0.447 if boot else 0.41)

    def rows(data):
        # Each ring stores its height, half width and toe/heel limits.
        y, rx, f, b = np.array(data, dtype=float).T[:, :, None]
        point = cos(a)
        return xyz(
            s * 84 + rx * sin(a) * (1 + 0.15 * point + 0.1 * point**2) - s * 3.5 * point,
            y + np.maximum(point, 0) ** 5 * 6,
            (f + b) / 2 + point * (f - b) / 2,
        )

    sole = 17 if boot or style == "sport" else 10
    base = rows(
        [
            (0, 2, 30, 29),
            (0, r * 0.88, toe - 5, heel + 4),
            (3, r * 0.98, toe, heel),
            (sole - 2, r * 0.99, toe, heel),
            (sole, r * 0.96, toe - 1, heel + 1),
        ]
    )
    panels.sheet("sole", base, foot, "e2ded3" if style == "sport" else "392a27")
    welt = rows([(sole - 4, r, toe + 1, heel - 1), (sole - 1, r, toe + 1, heel - 1)])
    panels.sheet(
        "weltSole", welt, foot, "264664" if style == "sport" else "986847" if boot else "c49460"
    )
    upper = [
        (sole - 1, r * 0.96, toe - 2, heel + 2),
        (sole + 8, r * 0.97, toe - 4, heel + 2),
        (sole + 18, r * 0.96, toe - 12, heel + 3),
        (sole + 25, r * 0.94, toe - 25, heel + 4),
        (sole + 31, r * 0.9, 84, heel + 4),
        (sole + 35, r * 0.85, 53, heel + 5),
    ]
    if boot:
        upper.extend(
            [
                (67, 42, 24, heel + 5),
                (79, 40, 5, heel + 4),
                (87, 40, -7, heel + 6),
                (90, 39, -8, heel + 7),
                (90, 22, -26, -85),
            ]
        )
    else:
        upper.extend(
            [
                (54 if style == "sport" else 51, 41, 39, heel + 5),
                (57, 40, 23, heel + 6),
                (58, 37, 20, heel + 11),
            ]
        )
        sock = rows(
            [
                (56, 37, 21, heel + 10),
                (61, 35, 14, heel + 11),
                (71, 35, 8, heel + 12),
                (75, 31, -2, heel + 17),
                (79, 12, -32, heel + 41),
            ]
        )
        panels.sheet(
            "instep", sock, foot, "f0e8dd" if style == "sport" else SKIN if pat.hem else pat.bottom
        )
        if loafer:
            # Raised leather saddle with a small gold keeper over the vamp.
            saddle = rows([(48, 43, 62, heel + 3), (51, 43, 55, heel + 3), (57, 43, 38, heel + 3)])
            panels.sheet("saddle", saddle, foot, pat.shoe)
            bar = xyz(84 * s + lin(-18, 18, 7)[:, None], 53 + 3 * sin(a), 53 + 3 * cos(a))
            panels.sheet("hardware", bar, foot, "d8af68")
        if style in ("mandarin", "drape", "gathered"):
            strap = rows(
                [
                    (56, 40, 26, heel + 8),
                    (60, 38, 22, heel + 8),
                    (70, 37, 13, heel + 10),
                    (74, 36, 8, heel + 13),
                    (75, 32, 2, heel + 17),
                ]
            )
            panels.sheet("strap", strap, foot, pat.shoe)
    leather = rows(upper)
    panels.sheet("shoes", leather, foot, pat.shoe)
    if style == "sport":
        # Drape the tongue and crossed laces over the actual curved upper.
        # Their common foot transform also follows the raised heel.
        points = leather[2:].reshape(-1, 3)
        surf = LinearNDInterpolator(points[:, [0, 2]], points[:, 1])
        mid = s * 81

        def piece(name, color, x, z, h):
            x, z = np.broadcast_arrays(x + mid, z)
            y = surf(x, z) + h
            assert np.all(np.isfinite(y))
            panels.sheet(name, xyz(x, y, z), foot, color, loop=False)

        u = lin(-1, 1, 13)[None, :]
        tongue_z = lin(91, 21, 17)[:, None]
        piece("tongue", "d8d7ca", u * 22, tongue_z, 1.8 + 2 * (1 - u * u))
        t = lin(-1, 1, 18)[:, None]
        for row in range(4):
            for direction in (-1, 1):
                z = 80 - 14 * row + 6.5 * t * direction + u * 2.6
                h = 2.6 + (1 - t * t) * (3.6 + direction) + 0.6 * (1 - u * u)
                piece("laces", "fffdf3", t * 23, z, h)
        # A double heel stripe in the colour of the dress piping.
        rear = np.arange(-10, 11)
        for row, start, end in ((1, 0.29, 0.67), (2, 0.20, 0.71)):
            t = np.linspace(start, end, 3)[:, None, None]
            strip = (1 - t) * leather[row, rear] + t * leather[row + 1, rear]
            strip += 1.2 * xyz(sin(a[:, rear]), 0, cos(a[:, rear]))
            panels.sheet("heelTape", strip, foot, pat.facing, loop=False)


def skirt(panels, pat):
    """A continuous skirt moves with the pelvis and both thighs. Shorter
    pleats respond more to a step while the belt line stays on the waist."""
    h = pat.hem
    name = pat.tailoring
    pleats = name in ("sport", "ribbon", "moto")
    angular = 176 if pleats else 112
    a = angles(angular)
    y = lin(h, 1048, 80)[:, None]
    fall = np.clip((949 - y) / (949 - h), 0, 1)
    fullness = pat.ease
    waist = 119 + fullness * 0.74
    silk = name in ("drape", "mandarin")
    levels = [h, h + (858 - h) * 0.55, 858, 919, 971, 1010, 1048]
    # The front knee describes a longer arc than the side of the hem.
    # Do not shrink the skirt back into the leg at a fixed hip height.
    rx = [
        pat.flare,
        179 + (pat.flare - 179) * 0.48,
        179,
        166,
        150 + fullness * 0.64,
        136 + fullness * 0.8,
        waist,
    ]
    rz = [
        pat.flare * (0.8 if silk else 0.87),
        153 + (pat.flare * 0.84 - 153) * 0.47,
        136,
        126,
        115 + fullness * 0.7,
        98 + fullness * 0.8,
        87 + fullness * 0.74,
    ]
    radius = smooth(y, levels, rx)
    depth = smooth(y, levels, rz)
    # Fine gathers give way to larger folds down the bias. Sports knife-pleats
    # have a narrow return and broader face in the direction of motion.
    phase = 0.38 * np.sin(a * 2) + 0.62 * fall + 0.42 * sin(a * 5 + fall * 4)
    if pleats:
        t = 22 * a + phase
        folds = 0.72 * sin(t) + 0.47 * sin(2 * t) + 0.21 * sin(3 * t)
        fold = (4 + 11 * fall) * folds * ramp(978, 879, y)
    else:
        folds = sin(14 * a + phase) + 0.36 * np.sin(29 * a + fall) + 0.17 * np.sin(43 * a)
        # Wider valleys alternate with shallow folds as the bias opens.
        slack = 1 + 0.25 * cos(5 * a - 1.2 * fall) + 0.13 * sin(7 * a + 2.1 * fall)
        fold = (3 + fall * (8 if silk else 13)) * folds * slack * ramp(1024, 880, y)
    skew = {"cardigan": -27, "gathered": 21, "drape": -29, "mandarin": 10, "sport": -23}.get(
        name, 0
    )
    lift = (8 * sin(5 * a) + skew * 0.48 * sin(a) + 5 * cos(a * 2)) * fall**2
    centre = -20 + fall * (14 if h >= 420 else -4)
    p = xyz(sin(a) * (radius + fold) + skew * fall**2, y + lift, cos(a) * (depth + fold) + centre)

    def bind(q):
        z = q[:, :, 1]
        leg = ramp(904, 644, z) * (0.85 if h > 455 else 0.75)
        waist = ramp(835, 1020, z) * 0.83
        chest = ramp(979, 1052, z) * 0.084
        # At calf height a knee can bend independently of the hip, especially
        # halfway through a pivot. Transfer the two draping sides of long
        # skirts onto the corresponding lower limbs below the knees.
        left = 0.5 + 0.488 * np.tanh(2 * sin(a))
        # The ankle-length gown falls from both hips during a crossover.
        knee = ramp(492, 214, z) * (0.10 if name == "drape" else 0.69)
        shin = leg * knee
        thigh = leg - shin
        return weights(
            hips=1 - leg - waist - chest,
            waist=waist,
            chest=chest,
            thighL=thigh * left,
            thighR=thigh * (1 - left),
            shinL=shin * left,
            shinR=shin * (1 - left),
        )

    color = pat.top if name == "coat" else pat.bottom
    panels.sheet("skirt", p, bind(p), color)
    edge = xyz(sin(a), 0, cos(a))
    for y0, w, color in (
        [(8, 6, pat.piping), (20, 3, pat.piping)] if name == "sport" else [(4, 2.6, pat.piping)]
    ):
        r = np.linspace(y0, y0 + w, 3) * (len(p) - 1) / (1048 - h)
        idx = np.floor(r).astype(int)
        strip = p[idx] + (p[idx + 1] - p[idx]) * (r - idx)[:, None, None] + edge * 1.8
        panels.sheet("hemTape", strip, bind(strip), color)
    belt = dict(
        sport=pat.top,
        cardigan=pat.bottom,
        mandarin="32695b",
        trench="684130",
        coat=pat.facing,
        moto="252331",
        wrap="713025",
        drape=pat.top,
        gathered="557e40",
        ribbon="423240",
    )[name]
    width = {
        "sport": 61,
        "coat": 57,
        "trench": 49,
        "drape": 32,
        "mandarin": 22,
        "gathered": 35,
    }.get(name, 41)
    band_y = lin(1044 - width, 1044, 11)[:, None]
    r = smooth(band_y, levels, rx)
    d = smooth(band_y, levels, rz)
    top = xyz((r + 4) * sin(a), band_y, (d + 4) * cos(a) - 20)
    band = np.concatenate((top[:1] - edge * 9, top, top[-1:] - edge * 13))
    panels.sheet("belt", band, bind(band), belt)
    inset = np.concatenate([p[-1:], p[-1:] - edge * 19])
    panels.sheet("waistReturn", inset, bind(inset), belt)


def trousers(panels, pat):
    """High-waisted wide leg cut. The two upper half rings meet at centre."""

    def hip(a, y):
        r = smooth(y, [690, 805, 900, 965, 1040], [190, 191, 168, 160, 137])
        d = smooth(y, [690, 805, 900, 965, 1040], [116, 134, 127, 123, 101])
        return xyz(r * sin(a), y, d * cos(a) - 19)

    for side, s in [("L", 1), ("R", -1)]:
        a = angles(64)
        y = lin(58, 784, 72)[:, None]
        seams = np.exp(-np.square(a / 0.067)) * 5
        pleat = 2.8 * np.cos(7 * a + y * 0.005) + 1.7 * sin(13 * a + y * 0.004) + seams
        pleat += 4.6 * sin(y * 0.105 + 2.4 * sin(a * 2)) * ramp(196, 56, y)
        r = smooth(y, [58, 191, 456, 575, 730, 784], [86, 80, 77, 81, 92, 93])
        z = smooth(y, [58, 167, 424, 655, 785], [-43, -49, -14, -12, -19])
        p = xyz(94 * s + sin(a) * (r + pleat), y, z + cos(a) * (r * 1.19 + pleat))
        top = hip(a, y)
        top[:, :, 0] = s * np.maximum(s * top[:, :, 0], 0)
        u = ramp(623, 784, y)[:, :, None]
        p = p * (1 - u) + top * u
        knee = ramp(543, 344, y)
        foot = ramp(154, 56, y) * 0.8
        hips = ramp(632, 784, y)
        w = weights(
            **{
                "thigh" + side: 1 - knee - hips,
                "shin" + side: knee - foot,
                "foot" + side: foot,
                "hips": hips,
            }
        )
        panels.sheet("trousers", p, w, pat.bottom)
        panels.sheet("ankle", p[1:3] + xyz(sin(a), 0, cos(a)) * 1.6, w[1:3], pat.bottom)
    y = lin(784, 1047, 31)[:, None]
    waist = ramp(822, 1038, y) * 0.86
    w = weights(hips=1 - waist, waist=waist)
    p = hip(angles(64), y)
    panels.sheet("yoke", p, w, pat.bottom)
    belt = p[-5:] + xyz(sin(angles(64)), 0, cos(angles(64))) * 4
    panels.sheet("belt", belt, w[-5:], "211e24")


def dress(actor, site, scan):
    surface = cut_bodice(actor, site)
    pat = PATTERN[site]
    panels = Panels()
    if site == "beidaihe":
        beachwear(panels, surface)
        panels.finish(actor)
        return
    if pat.hem:
        skirt(panels, pat)
    else:
        trousers(panels, pat)
    for side in ["L", "R"]:
        footwear(panels, scan, pat, side)
    details(panels, surface, pat)
    panels.finish(actor)
