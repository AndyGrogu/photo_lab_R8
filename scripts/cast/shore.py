"""Beidaihe swimwear and hip wrap in the sitter's millimetre bind pose."""
import numpy as np
from scipy.interpolate import LinearNDInterpolator

from forms import Shell, smooth, xyz
from sitter import ramp, weights


def strap_axis(x, y, z):
    """A pair of straps over the shoulders, drawing in across the back."""
    return np.abs(x) - (92 + 8 * ramp(1250, 1350, y) - 19 * ramp(-45, -96, z))


def strap_seam(body):
    # The straps cross some wide shoulder quads. Put one cut
    # along their centre before clipping both edges, retaining identical
    # interpolated normals and weights on both sides of the cut.
    x, y, z = body.points.T
    a, b = body.divide(np.minimum(strap_axis(x, y, z), y - 1150))
    return Shell(
        points=np.vstack([a.points, b.points]),
        tri=np.vstack([a.tri, b.tri + len(a.points)]),
        weights=np.vstack([a.weights, b.weights]),
        uv=np.vstack([a.uv, b.uv]),
        norm=np.vstack([a.norm, b.norm]),
        arm=np.r_[a.arm, b.arm],
        distance=np.r_[a.distance, b.distance],
    )


def swim_cut(body):
    """Signed distance to the scoop neck, straps and leg openings."""
    x, y, z = body.points.T
    u = np.abs(x)
    front = ramp(-65, 19, z)
    straps = 10.8 - 2 * ramp(1320, 1390, y) - np.abs(strap_axis(x, y, z))
    neckline = smooth(
        u,
        [0, 38, 62, 77, 92, 109, 129, 151],
        [1226, 1229, 1240, 1255, 1272, 1247, 1207, 1186],
    )
    back = 1120 + 72 * ramp(7, 114, u)
    panel = back + (neckline - back) * ramp(-56, 38, z) - y
    leg = 714 + (139 + 73 * front) * (u / 175) ** (1.96 - 0.82 * front)
    leg += 44 * ramp(118, 157, u) * (1 - front)
    return np.minimum(np.minimum(np.maximum(straps, panel), y - leg), (0.49 - body.arm) * 230)


sin, cos, pi, lin = np.sin, np.cos, np.pi, np.linspace
CREAM = "f1f6ff"


def cloth_weights(p):
    """Gather the wrap at the hip. Each bias-cut flap follows its own leg."""
    x, y, z = p.reshape(-1, 3).T
    leg = ramp(896, 714, y) * (0.73 + 0.22 * ramp(-50, 80, z))
    left = ramp(-84, 84, x)
    return weights(hips=1 - leg, thighL=left * leg, thighR=(1 - left) * leg)


def edging(panels, path, anchors, skin):
    """A small tubular cord with a transported cross-section."""
    axis = np.gradient(path, axis=0)
    axis /= np.linalg.norm(axis, axis=1, keepdims=True)
    cross = np.empty_like(axis)
    cross[0] = np.eye(3)[np.argmin(abs(axis[0]))]
    for i, v in enumerate(axis):
        a = cross[max(i - 1, 0)]
        a = a - v * (v @ a)
        cross[i] = a / np.linalg.norm(a)
    phi = lin(0, 2 * pi, 6, endpoint=False)[None, :, None]
    normal = cos(phi) * cross[:, None] + sin(phi) * np.cross(axis, cross)[:, None]
    q = path[:, None] + 0.94 * normal
    panels.sheet("beachFringe", q, skin, "f8fbff", anchors=anchors)


def fit_waist(p, surface):
    """Match both the radius and the skin weights of the suit under the sash."""
    x, y, z = surface.points.T
    waist = (y > 815) & (y < 1060)
    x, y, z = x[waist], y[waist], z[waist] + 16
    # Unwrap the seam before interpolating in millimetres of arc and height.
    angles = np.arctan2(x, z)
    arc = np.concatenate([angles - 2 * pi, angles, angles + 2 * pi]) * 145
    sections = np.column_stack((np.hypot(x, z), surface.weights[waist]))
    fit = LinearNDInterpolator(
        np.column_stack((arc, np.tile(y, 3))), np.tile(sections, (3, 1))
    )
    points = p.reshape(-1, 3)
    x, y, z = points.T
    z = z + 16
    sample = fit(145 * np.arctan2(x, z), np.maximum(915, y))
    drop = (p[0, :, 1] - p[:, :, 1]).ravel()
    release = ramp(0, 122, drop)
    radius = np.hypot(x, z)
    snug = sample[:, 0] + 5 + 8 * ramp(0, 58, drop)
    gain = (snug / radius - 1) * (1 - release)
    points[:, 0] += x * gain
    points[:, 2] += z * gain
    return sample[:, 1:] * (1 - release[:, None]) + cloth_weights(p) * release[:, None]


def beachwear(panels, surface):
    # Narrower front corner, with a diagonal fall from the wearer's left
    # hip. The wrap overlaps the lined one-piece along the waist.
    u = lin(0, 1, 161)[None, :]
    t = lin(0, 1, 43)[:, None]
    a = 0.97 + 2 * pi * u + (0.76 - 1.45 * u) * t**1.36
    k = np.minimum(u, 1 - u)
    front = cos(a)
    gather = np.exp(-((k / 0.068) ** 2))
    waist = 987 - 9 * front + 6 * sin(a) + 8 * gather
    drop = 435 - 42 * front - 70 * gather + 23 * sin(2 * a)
    y = waist - drop * t + (7.4 * cos(13 * a) + 2.5 * sin(27 * a)) * t**5
    levels = [456, 566, 650, 737, 795, 854, 908]
    width = smooth(y, levels, [226, 215, 202, 190, 187, 180, 169])
    # Take a small dart behind the left hip to clear the resting hand
    # while retaining enough ease beside the raised thigh.
    hip = np.exp(-(((y - 774) / 58) ** 2)) * ramp(0.3, 0.94, sin(a))
    width += hip * (9 - 23 * ramp(-0.04, -0.29, front))
    depth = smooth(y, levels, [162, 154, 145, 135, 133, 133, 131])
    depth += 13 * ramp(0, -0.9, front) * ramp(650, 805, y)
    # Tension folds radiate from the knot, opening into broad free pleats.
    grain = (6 + 9 * t) * sin(11 * a + 2.7 * t + 0.4 * cos(5 * a)) + 4 * cos(20 * a - t * 3)
    relief = 4.8 * cos(42 * t + 19 * k) * (0.32 + gather) * (1 - t)
    fold = grain * (0.28 + 0.72 * t) + relief
    p = xyz(
        (width + fold) * sin(a),
        y,
        (depth + fold) * front * (1 + 0.33 * sin(a) ** 2) - 16,
    )
    skin = fit_waist(p, surface)
    panels.sheet("beachLace", p, skin, CREAM, loop=False, flip=True)
    skin = skin.reshape(*p.shape[:2], -1)
    anchors = np.stack(np.broadcast_arrays(u, t), axis=-1)
    for side in (0, -1):
        edging(panels, p[side], anchors[side], skin[side])
        edging(panels, p[:, side], anchors[:, side], skin[:, side])
    # Soft knot and loose ends, each with a folded return at the selvage.
    clip = p[0, 0] + np.array([3, 0, 15])
    a = lin(0, 2 * pi, 24, endpoint=False)[None, :]
    v = lin(-1.53, 1.53, 15)[:, None]
    gather = (1 + 0.12 * np.sin(6 * v + 1.4 * cos(a))) * cos(v)
    q = clip + xyz(22 * cos(a) * gather, 16 * sin(v) + 6 * sin(a), 15 * sin(a) * gather)
    knot = skin[0, :1]
    panels.sheet("beachKnot", q, knot, CREAM)
    s = lin(-1, 1, 15)[None, :]
    t = lin(0, 1, 29)[:, None]
    for sign in (-1, 1):
        offset = (9 + 15 * t) * s
        q = clip + xyz(
            sign * (10 * sin(t * 4) + 20 * t) + offset - 30 * t,
            -(146 + 41 * sign) * t + sign * offset * t,
            9 + (49 - sign * 8) * t + 5 * sin(4 * s + t * 6) - 0.59 * offset,
        )
        free = ramp(0, 0.8, t)
        tail = knot * (1 - free) + cloth_weights(q.mean(axis=1)) * free
        panels.sheet("beachKnot", q, tail, CREAM, loop=False, flip=True)
