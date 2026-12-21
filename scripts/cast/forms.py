"""Articulate the areas that the classic sweater and jeans scan conceals.

The scan sets the height, shoulders, elbow, wrist, hip, knee and ankle marks.
Fit connected quad loops to those marks before cutting the costume. In the
export every triangle is either clothing or visible skin, including the seams.
"""
from dataclasses import dataclass
from functools import lru_cache

import numpy as np
from scipy.interpolate import PchipInterpolator
from scipy.sparse import csr_array

from geometry import (
    FACES,
    JOINTS,
    WEIGHTS,
    bind_pose,
    body_reference,
    normals,
    subdivide,
    triangles,
)
from sitter import H, frame, neck_weights, originals, ramp, rig


def section(scan, y):
    """A horizontal section through the actual, uniformly scaled source scan."""
    if not hasattr(scan, "edges"):
        edges = np.unique(
            np.sort(np.column_stack((scan.tri.ravel(), np.roll(scan.tri, 1, axis=1).ravel())), 1),
            axis=0,
        )
        ab = scan.xyz[edges]
        scan.edges = ab[np.arange(len(ab))[:, None], np.argsort(ab[:, :, 1], axis=1)]
    e = scan.edges
    a, b = e[(e[:, 0, 1] <= y) & (e[:, 1, 1] > y)].transpose(1, 0, 2)
    return (a + (b - a) * ((y - a[:, 1]) / (b[:, 1] - a[:, 1]))[:, None])[:, [0, 2]]


def smooth(at, x, p):
    return PchipInterpolator(x, p)(np.clip(at, x[0], x[-1]))


def mix(a, b, t):
    return a + (b - a) * t[:, None]


def xyz(x, y, z):
    return np.stack(np.broadcast_arrays(x, y, z), axis=-1)


def limb(p, a, b, q, r, width, pole=(0, 0, 1)):
    """Separate bone length from the section radius. Maintain a common radial
    frame so opening the elbow never puts a spiral into the forearm."""
    src = frame(b - a, pole)
    dst = frame(r - q, [0, 0, 1])
    local = (p - a) @ src
    length = np.linalg.norm(r - q)
    along = local[:, 0] * length / np.linalg.norm(b - a)
    local *= width
    local[:, 0] = along
    return local @ dst.T + q, along


def shape(p, w):
    src = bind_pose(body_reference())
    dst = {k: v * H for k, v in rig().items()}
    scan = originals()[1]
    x, y, z = p.T
    side = np.sign(x)
    # Remove only the footwear and trouser allowance from the measured legs.
    sole = section(scan, 12)
    foot_size = np.ptp(sole[sole[:, 0] > 0, 1]) - 31
    leg = smooth(y, [-8.2, -7.5, -4, -2.3, -0.6], [1.56, 1.51, 1.25, 1.06, 0.88])
    offset = smooth(y, [-8.2, -7.5, -4, -2.3, -0.6], [84, 84, 94, 94, 93])
    target_y = smooth(
        y,
        [
            p[:, 1].min(),
            src["footL"][1],
            src["shinL"][1],
            src["thighL"][1],
            src["hips"][1],
            src["waist"][1],
            1.44,
            2.7,
            src["chest"][1],
            src["upperL"][1],
            4.14,
            4.5,
            4.74,
            5.3,
        ],
        [0, 79, 457, 846, 862, 1012, 1067, 1204, 1250, 1325, 1373, 1403, 1428, 1489],
    )
    raw_z = smooth(
        y,
        [-8, -7.5, -4, -2, -0.6, 0, 0.94, 1.6, 2.5, 3.2, 3.9, 4.55, 4.9],
        [0.30, 0.3, 0.46, 0.28, 0.18, 0.23, 0.49, 0.58, 0.51, 0.30, 0.18, 0.18, 0.35],
    )
    target_z = smooth(
        y,
        [-8, -7.5, -4, -2, -0.6, 0, 0.94, 1.6, 2.5, 3.2, 3.9, 4.55, 4.9],
        [-62, -62, 1, -12, -24, -18, -19, -18, -15, -23, -28, -14, 2],
    )
    width = smooth(
        y,
        [-8.2, -6.5, -4, -2.5, -1.2, 0.2, 1.6, 2.5, 3.9, 4.5],
        [108, 106, 99, 99, 102.5, 104, 103, 108, 111, 109],
    )
    depth = smooth(
        y,
        [-8.2, -7.66, -7.15, -5.4, -4, -2, -0.6, 0.5, 1.5, 2.6, 3.6, 4.6],
        [foot_size / 1.96, foot_size / 1.96, 102, 99, 98, 105, 115, 108, 106, 114, 111, 108],
    )
    px = x * width + side * (offset - leg * width) * ramp(-0.64, -3.88, y)
    result = xyz(px, target_y, target_z + (z - raw_z) * depth)
    arms = np.zeros(len(p))
    distance = np.zeros(len(p))
    for key, s in (("L", 1), ("R", -1)):

        def joint(name):
            return src[name + key], dst[name + key]

        upper, u = joint("upper")
        elbow, e = joint("forearm")
        wrist, d = joint("hand")
        joint_ids = [
            i
            for i, k in enumerate(JOINTS)
            if k.endswith(key) and k.startswith(("upper", "forearm", "twist", "hand", "digit"))
        ]
        arm = w[:, joint_ids].sum(axis=1)
        # Edge loops on the deltoid bridge the shoulder cap into the chest.
        blend = ramp(0.018, 0.94, arm) * ramp(1.05, 1.72, x * s)
        high, du = limb(p, upper, elbow, u, e, 100.0)
        low, dl = limb(p, elbow, wrist, e, d, 101.5)
        length = np.linalg.norm(e - u)
        reach = np.linalg.norm(d - e)
        thumb = src["digit21" + key] - src["digit51" + key]
        hand_axis = src["digit31" + key] - wrist
        hand = (p - wrist) @ frame(hand_axis, thumb) @ frame(d - e, [0, 0, 1]).T * 101 + d
        r = ramp(-33, 34, dl)
        arm_pos = mix(high, low, r)
        arm_pos = mix(arm_pos, hand, ramp(reach - 82, reach + 3, dl))
        result = mix(result, arm_pos, blend)
        arms += arm
        distance += (s * x > 0) * (du * (1 - r) + (length + dl) * r)
        # Match the rig's wrist roll, including the skin next to the palm.
        i, j = [JOINTS.index(n + key) for n in ("forearm", "twist")]
        total = w[:, i] + w[:, j]
        twist = ramp(23, reach - 23, dl)
        w[:, i], w[:, j] = total * (1 - twist), total * twist
    return result, arms, distance


@dataclass
class Shell:
    """Indexed triangles and interpolated fitting attributes. A cut uses the
    same edge vertices on both sides, including normals and all joint weights."""

    points: np.ndarray
    tri: np.ndarray
    weights: np.ndarray
    uv: np.ndarray
    norm: np.ndarray
    arm: np.ndarray
    distance: np.ndarray

    def divide(self, field):
        yes = field >= 0
        cases = yes[self.tri]
        solid, empty = cases.all(axis=1), ~cases.any(axis=1)
        crossing = ~(solid | empty)
        rows = self.tri[crossing]
        state = cases[crossing]
        single = state.sum(axis=1) == 1
        start = np.argmax(state == single[:, None], axis=1)
        a, b, c = rows[np.arange(len(rows))[:, None], (start[:, None] + np.arange(3)) % 3].T
        # Rotate the isolated corner to A. The other side of each edge gets
        # the same interpolation even when a neighbouring face is reversed.
        links = np.column_stack([np.tile(a, 2), np.r_[b, c]])
        edges, ix = np.unique(np.sort(links, axis=1), axis=0, return_inverse=True)
        m, n = edges.T
        t = field[m] / (field[m] - field[n])
        ab, ac = ix.reshape(2, -1) + len(field)
        tip = np.column_stack((a, ab, ac))
        base = np.column_stack((ab, b, c))
        rim = np.column_stack((ab, c, ac))

        def blend(values):
            if values.ndim == 1:
                return np.r_[values, values[m] + t * (values[n] - values[m])]
            return np.vstack([values, mix(values[m], values[n], t)])

        data = [
            blend(attr)
            for attr in [self.points, self.weights, self.uv, self.norm, self.arm, self.distance]
        ]

        def part(triangles):
            ids, index = np.unique(triangles, return_inverse=True)
            p, w, uv, n, arm, d = [v[ids] for v in data]
            return Shell(p, index.reshape(-1, 3), w, uv, n, arm, d)

        return (
            part(np.vstack([self.tri[solid], tip[single], base[~single], rim[~single]])),
            part(np.vstack([self.tri[empty], tip[~single], base[single], rim[single]])),
        )

    def fabric_uv(self, name):
        """Run the warp along the upper body or sleeve, and unwrap at the
        back. A seam duplicates UVs only, never normals or joint weights."""
        x, y, z = self.points.T
        if name == "outfit0":
            angle = np.arctan2(x, 1.27 * (z + 20))
            length = y
        elif name in ("sleeves", "cuffs"):
            d = self.distance
            center_x = smooth(d, [0, 248, 500], [163, 199, 223])
            center_z = smooth(d, [0, 248, 500], [-36, -48, 21])
            angle = np.arctan2(np.abs(x) - center_x, z - center_z)
            length = -d
        else:
            return self.uv, self.tri
        uv = np.column_stack([angle / (2 * np.pi) + 0.5, length / 590])
        u = uv[self.tri, 0]
        split = (np.ptp(u, axis=1) > 0.5)[:, None] & (u < 0.5)
        coords = self.tri.copy()
        ids, values = np.unique(coords[split], return_inverse=True)
        coords[split] = values.ravel() + len(uv)
        return np.vstack([uv, uv[ids] + [1.0, 0.0]]), coords

    def emit(self, actor, name, color, colors=None):
        colour = np.array(list(bytes.fromhex(color))) / 255.0
        rgb = np.where(colour < 0.04045, colour / 12.92, ((colour + 0.055) / 1.055) ** 2.4)
        norm = self.norm / np.maximum(1e-8, np.linalg.norm(self.norm, axis=1, keepdims=True))
        uv, tex = self.fabric_uv(name)
        actor.add(
            name,
            self.points / H,
            uv,
            self.tri,
            tex,
            self.weights,
            tint=rgb,
            source_normals=norm,
            colors=colors,
        )


def soften(p, tri, t, iterations=5):
    """Local relaxation on the triangle edges, with a smooth transition at the boundary."""
    i, j = tri.ravel(), np.roll(tri, -1, axis=1).ravel()
    s = csr_array((np.ones(len(i)), (i, j)), shape=(len(p), len(p)))
    s = s.multiply((1 / np.maximum(1, s.sum(1)))[:, None])
    for _ in range(iterations):
        p = p + t[:, None] * (s @ p - p)
    return p


@lru_cache(None)
def reference():
    raw = body_reference()
    faces = np.asarray(FACES)
    # The original face supplies everything above the neck. Exclude head and
    # all guide geometry before refining the body loops.
    keep = raw[faces, 1].min(1) < 4.77
    ids, index = np.unique(faces[keep], return_inverse=True)
    coarse = raw[ids]
    weights = WEIGHTS[ids].copy()
    p, arm, distance = shape(coarse, weights)
    st, quads = subdivide(len(p), index.reshape(-1, 4))
    p, w, arm, distance = [st @ v for v in (p, weights, arm, distance)]
    tri = triangles(quads)
    # The original shoulders are welded to a thick sleeve. Smooth the new
    # axillary crease with a wider radius for positions than for weights so
    # that the deltoid rolls forward when shielding the eyes.
    x, y, z = p.T
    underarm = ramp(1162, 1234, y) * ramp(1402, 1377, y) * ramp(93, 133, np.abs(x))
    p = soften(p, tri, 0.72 * underarm, 40)
    w = soften(w, tri, 0.72 * underarm, 12)
    # Place the shoulder cap on the arc between clavicle and humerus.
    # Blend the upper-arm roll in below the cap, not across the armpit.
    x, y, z = p.T
    for key, sign in (("L", 1), ("R", -1)):
        upper, collar, cap, fore, hinge = (
            JOINTS.index(n + key) for n in ("upper", "collar", "deltoid", "forearm", "elbow")
        )
        outside = ramp(112, 173, sign * x)
        cap_weight = ramp(1132, 1309, y)
        share = w[:, upper] * cap_weight
        shoulder = w[:, collar] * outside * 0.47 * ramp(1374, 1302, y)
        w[:, upper] -= share
        w[:, collar] -= shoulder
        w[:, cap] = share + shoulder

        # Let the point of the elbow roll around the joint on flexion.
        # The inner crease must still close when the hand reaches the head.
        span = np.exp(-((y - 1080) / 29) ** 2)
        outer = ramp(-19, -73, z)
        take = span * (0.25 + 0.56 * outer)
        w[:, hinge] = take * (w[:, upper] + w[:, fore])
        w[:, upper] *= 1 - take
        w[:, fore] *= 1 - take

    # Replace the constriction below the sleeve with one tapered upper arm.
    # Ease the outer deltoid into the triceps and narrow at the elbow.
    u = np.abs(x)
    bulge = np.exp(-((y - 1220) / 86) ** 2)
    hollow = np.exp(-((y - 1087) / 35) ** 2)
    mid = 163 + (1325 - y) * (36 / 245)
    outer = np.clip((u - mid) / 31, -0.55, 1)
    arm_mask = ramp(0.34, 0.96, arm)
    p[:, 0] += np.sign(x) * (
        6.2 * np.exp(-((y - 1307) / 53) ** 2) * ramp(136, 190, u)
        + (8.1 * bulge - 2.6 * hollow) * arm_mask * outer
    )
    p[:, 2] += arm_mask * (bulge * (4.1 + 0.178 * (z + 45)) - hollow * (z + 48) * 0.117)
    p[:, 2] += 6.5 * ramp(-45, -115, z) * ramp(158, 85, u) * np.exp(-((y - 1275) / 106) ** 2)
    # Carry the shoulder slope up the sides of the neck. The throat meets
    # the sternum lower down, so it starts bending forward sooner. Keep
    # collar weights on the outer trapezius, away from the turning jaw.
    x, y, z = p.T
    d = np.maximum(y - 1433, -64)
    center = -10 + 0.31 * d
    # The lateral trapezius widens faster than the throat into the shoulders.
    flare = np.maximum(-d, 0)
    rx = 45.5 + 0.004 * d**2 + 0.00018 * flare**3
    rz = 51.5 + 0.003 * d**2
    a = np.arctan2(x / rx, (z - center) / rz)
    side, front = np.sin(a), np.cos(a)
    # Paired sternocleidomastoid contours from the sternum to below the ear.
    offset = np.abs(a) - (0.25 + 0.008 * (y - 1333))
    sternum = 1.85 * np.exp(-((offset / 0.23) ** 2))
    rx, rz = rx + sternum, rz + sternum
    ring = ramp(1363, 1406, y)
    throat = ramp(1339, 1373, y) * ramp(0.20, 1, front) * ramp(82, 25, np.abs(x))
    # Share the same contour, surface normal and weights as fitNape in
    # neck.ts. Sink the last ring just inside the scan to hide its edge.
    allowance = 0.8 - 2.7 * ramp(1406, 1423, y)
    p = mix(p, xyz(side * (rx + allowance), y, center + front * (rz + allowance)),
            np.maximum(throat, ring))
    w = mix(w, neck_weights(y), ramp(1337, 1406, y) * ramp(118, 59, np.abs(p[:, 0])))
    # Two low, tapering crests of the clavicle. Fade towards the sternal
    # notch and into the shoulder, avoiding a painted line across the chest.
    x, y, z = p.T
    ridge = 1329 + 0.135 * np.abs(x) - 3 * np.cos(x / 27)
    lift = 3.4 * np.exp(-(((y - ridge) / 9.5) ** 2)) - 2.3 * np.exp(-(((y - ridge - 13) / 11) ** 2))
    support = ramp(1, 40, z) * ramp(0, 21, np.abs(x)) * ramp(132, 92, np.abs(x))
    p[:, 2] += lift * support
    uv = np.column_stack((p[:, 0] / 780 + 0.5, p[:, 1] / 590))
    # Cross the angular and height tangents, including the muscle contour.
    da = -2 * np.sign(a) * offset * sternum / 0.23**2
    dy = -0.008 * np.sign(a) * da
    nx, nz = rz * side - da * front, rx * front + da * side
    dx = 0.008 * d - 0.00054 * flare**2
    axis = xyz(nx, -nx * side * (dx + dy) - nz * (0.31 + front * (0.006 * d + dy)), nz)
    axis /= np.linalg.norm(axis, axis=1, keepdims=True)
    n = mix(normals(p, tri), axis, ramp(1396, 1410, y))
    n /= np.linalg.norm(n, axis=1, keepdims=True)
    ref = Shell(p, tri, w, uv, n, arm, distance)
    return ref.divide(1423 - p[:, 1])[0]
