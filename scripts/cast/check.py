"""Exercise the exported skins with joint matrices sampled in the simulator.

From the repository root: python -B scripts/cast/check.py [site ...]
Run after exporting models and before rebuilding the course photographs.
"""
import json
from pathlib import Path
import subprocess
import sys

import numpy as np
import pygltflib as gl
from scipy.spatial import cKDTree

from geometry import JOINTS


class Actor:
    def __init__(self, site):
        g = gl.GLTF2.load_binary(Path("public/cast/rim") / (site + ".glb"))
        data = g.binary_blob()

        def read(idx, cols):
            a = g.accessors[idx]
            view = g.bufferViews[a.bufferView]
            dtype = {5126: "<f4", 5121: "u1", 5123: "<u2", 5125: "<u4"}[a.componentType]
            pos = (view.byteOffset or 0) + (a.byteOffset or 0)
            return np.frombuffer(
                data, dtype=dtype, offset=pos, count=a.count * cols
            ).reshape(-1, cols)

        skin = g.skins[0]
        assert [g.nodes[j].name for j in skin.joints] == JOINTS
        self.inverse = read(skin.inverseBindMatrices, 16).reshape(-1, 4, 4)
        self.parts = {}
        self.tri = {}
        for m in g.meshes:
            p = m.primitives[0]
            a = p.attributes
            v = read(a.POSITION, 3)
            self.parts[m.name] = (
                np.c_[v, np.ones(len(v))],
                read(a.WEIGHTS_0, 4),
                read(a.JOINTS_0, 4),
            )
            self.tri[m.name] = read(p.indices, 1).reshape(-1, 3)
        _, w, j = self.parts["hands"]
        dominant = np.array(JOINTS)[j[np.arange(len(w)), w.argmax(1)]]
        self.right = [
            np.char.startswith(dominant, "digit" + str(i))
            & np.char.endswith(dominant, "R")
            for i in range(1, 6)
        ]
        lower = (
            np.char.startswith(dominant, "thigh")
            | np.char.startswith(dominant, "shin")
            | np.char.startswith(dominant, "hips")
        )
        self.legs = self.tri["hands"][lower[self.tri["hands"]].any(1)]
        self.opposite = {}
        for name in ("hands", "cuffs", "braid", "sleeves"):
            if name in self.parts:
                tri = self.tri[name]
                left = self.parts[name][0][tri, 0].mean(1) > 0
                self.opposite[name] = {"R": tri[left], "L": tri[~left]}
        fingers = np.char.startswith(dominant, "digit") | np.char.startswith(
            dominant, "hand"
        )
        faces = self.tri["hands"]
        self.palms = {
            s: faces[(fingers & np.char.endswith(dominant, s))[faces].any(1)]
            for s in "LR"
        }

    def pose(self, joints):
        # glTF and Three.js store column-major matrices. Use row vectors here.
        self.m = self.inverse @ np.asarray([joints[k] for k in JOINTS]).reshape(
            -1, 4, 4
        )
        self.cache = {}

    def posed(self, part):
        if part not in self.cache:
            v, w, j = self.parts[part]
            m = np.einsum("ni,nijk->njk", w, self.m[j, :, :3])
            self.cache[part] = np.einsum("ni,nij->nj", v, m) * 1000
        return self.cache[part]


def crosses(a, b):
    """Intersect the finite edges of each triangle in a with the face in b."""
    e1 = b[:, 1] - b[:, 0]
    e2 = b[:, 2] - b[:, 0]
    tx = np.roll(a, -1, axis=1) - a
    h = np.cross(tx, e2[:, None])

    def dot(u, v):
        return np.sum(u * v, axis=-1)

    det = dot(e1[:, None], h)
    inv = 1 / np.where(np.abs(det) > 1.0e-9, det, np.inf)
    d = a - b[:, :1]
    u = inv * dot(d, h)
    q = np.cross(d, e1[:, None])
    v = inv * dot(tx, q)
    t = inv * dot(e2[:, None], q)
    return (u >= 0) & (u <= 1) & (v >= 0) & (u + v <= 1) & (t >= 0) & (t <= 1)


def intersects(a, b):
    # Cull non-overlapping boxes, then use enclosing radii to shortlist pairs.
    def narrow(x, y):
        # A triangle misses the other mesh if all three vertices lie
        # beyond one face of its box. Test axes separately to avoid a
        # reduction over the middle (vertex) axis for every triangle.
        keep = np.ones(len(x), dtype=bool)
        for axis in range(3):
            col = y[:, :, axis]
            a, b, c = x[:, 0, axis], x[:, 1, axis], x[:, 2, axis]
            keep &= np.maximum(np.maximum(a, b), c) >= col.min()
            keep &= np.minimum(np.minimum(a, b), c) <= col.max()
        return x[keep]

    b = narrow(b, a)
    if not len(b):
        return False
    a = narrow(a, b)
    if not len(a):
        return False
    m1, m2 = a.mean(1), b.mean(1)

    def rad(t, m):
        return np.linalg.norm(t - m[:, None, :], axis=2).max(1)

    r1, r2 = rad(a, m1), rad(b, m2)
    pairs = cKDTree(m1).sparse_distance_matrix(
        cKDTree(m2), r1.max() + r2.max(), output_type="ndarray"
    )
    keep = pairs["v"] <= r1[pairs["i"]] + r2[pairs["j"]]
    i, j = pairs["i"][keep], pairs["j"][keep]
    return np.any(crosses(a[i], b[j])) or np.any(crosses(b[j], a[i]))


def contacts(actor):
    # Only the opposite arm can cross a hand. Edges at the wearer's own
    # wrist are intentionally shared by skin, sleeve and ribbed cuff.
    hands = actor.posed("hands")
    for side, palm in actor.palms.items():
        hand = hands[palm]
        box_low, box_high = hand.min((0, 1)), hand.max((0, 1))
        for name, tri in actor.tri.items():
            if name in (
                "sole",
                "weltSole",
                "shoes",
                "ankle",
                "instep",
                "feet",
                "shaft",
                "bootBand",
                "stockings",
                "ankleBand",
                "socks",
                "heelTape",
                "tongue",
                "laces",
                "strap",
            ):
                continue
            if name in actor.opposite:
                tri = actor.opposite[name][side]
            p = actor.posed(name)
            if any(
                p[:, axis].min() > box_high[axis] or p[:, axis].max() < box_low[axis]
                for axis in range(3)
            ):
                continue
            if intersects(hand, p[tri]):
                yield side + " / " + name


def grip_clearance(site, points):
    """Signed millimetres to the useful grip surface in handheld.ts.

    Measure the bulk of the object, excluding decorative trims, labels,
    the racket's open head and branches above the fingers.
    """
    x, y, z = points.T
    if site in ("hutong-cafe", "beidaihe"):
        radius = 36 + y * 10 / 123
        if site == "hutong-cafe":
            band = 37.3 + (y - 2) * 4.6 / 50
            radius = np.where(abs(y - 2) < 25, np.maximum(radius, band), radius)
        return np.maximum(np.hypot(x, z) - radius, abs(y) - 61.5)
    boxes = {
        "book-aisle": (144, 194, 19),
        "gallery-798": (123, 170, 8),
        "sanlitun": (74, 150, 10),
    }
    if site in boxes:
        w, h, d = boxes[site]
        delta = np.maximum(
            [-19, -45, -d / 2] - points, points - [w - 18, h - 45, d / 2]
        )
        return np.linalg.norm(np.maximum(delta, 0), axis=1) + np.minimum(
            0, delta.max(1)
        )
    if site == "orchard":
        radius = 38 * (1 + y * 0.115 / 36)
        return (np.hypot(np.hypot(x, z) / radius, y / 36) - 1) * 37
    radius = {
        "ditan": 3,
        "summer-palace": 6.85,
        "atelier": 3.2,
        "sunset-court": 16,
    }.get(site, 4.3)
    return np.maximum(np.hypot(x, z) - radius, abs(y) - 78)


def inspect_grip(actor, site, matrix):
    m = np.array(matrix).reshape(4, 4)
    p = (actor.posed("hands") - m[3, :3] * 1000) @ m[:3, :3].T
    # Require thumb opposition and at least two other fingers. Allow about
    # two millimetres of contact compression on soft surfaces.
    gaps = np.array([grip_clearance(site, p[mask]).min() for mask in actor.right])
    if gaps[0] > 2.5 or (gaps[1:] <= 2.5).sum() < 2 or gaps.min() < -2.5:
        return "grip mm " + str(gaps.round(1).tolist())


def seated_contacts(actor, stance, sample):
    hands = actor.posed("hands")
    leg = hands[actor.legs]
    if stance == "chair":
        skirt = actor.posed("skirt")
        lap = skirt
        under = skirt[
            (abs(skirt[:, 0]) < 230) & (skirt[:, 2] < 170) & (skirt[:, 2] > -250)
        ]
        if abs(under[:, 1].min() - 440) > 2:
            yield "chair seat"
    else:
        lap = leg.reshape(-1, 3)
        if abs(actor.posed("outfit0")[:, 1].min()) > 2:
            yield "sand seat"
        if abs(hands[actor.palms["R"], 1].min()) > 2:
            yield "support palm"
        for name in ("beachLace", "beachFringe", "beachKnot"):
            fabric = actor.posed(name)
            if fabric[:, 1].min() < -2:
                yield "sand / " + name
            if intersects(leg, fabric[actor.tri[name]]):
                yield "leg / " + name
    for side, tri in actor.palms.items():
        palm = hands[tri]
        if len(leg) and intersects(palm, leg):
            yield side + " / lap"
        if (
            sample["still"]
            and sample["hands"] == "rest"
            and (stance == "chair" or side == "L")
        ):
            nearest = cKDTree(lap).query(palm.reshape(-1, 3))[0].min()
            if nearest > 6:
                yield side + " / hovering over lap"


def inspect(site, frames, samples, drapes):
    actor = Actor(site)
    upright = actor.parts.copy()
    altered = {}
    for stance, panels in drapes.items():
        altered[stance] = {}
        for key, (vertices, weights, joints) in panels.items():
            v = np.asarray(vertices).reshape(-1, 3)
            altered[stance][key] = (
                np.c_[v, np.ones(len(v))],
                np.asarray(weights).reshape(-1, 4),
                np.asarray(joints).reshape(-1, 4),
            )
    bottom = "feet" if "feet" in actor.parts else "sole"
    left = actor.parts[bottom][0][:, 0] > 0
    stats = dict(
        site=site,
        footSamples=0,
        skirtSamples=0,
        handSamples=0,
        seatSamples=0,
        gripSamples=0,
        switchSamples=0,
        minFootGap=10000.0,
        peakGroundError=0.0,
        hits=[],
    )
    for label, joints in frames.items():
        sample = samples[label]
        stance = sample["stance"]
        actor.parts = {**upright, **altered.get(stance, {})}
        actor.pose(joints)
        if stance in ("sand", "recline"):
            # Ground contact alone cannot detect a buckled support arm.
            shoulder, elbow, wrist = (
                np.asarray(joints[k][12:15]) for k in ("upperR", "forearmR", "handR")
            )
            upper, fore = elbow - shoulder, wrist - elbow
            bend = np.degrees(np.arctan2(np.linalg.norm(np.cross(upper, fore)), upper @ fore))
            if not 5 <= bend <= 24:
                stats["hits"].append([label, f"support elbow bent {bend:.1f} degrees"])
        if "grip" in sample:
            stats["gripSamples"] += 1
            fault = inspect_grip(actor, site, sample["grip"])
            if fault:
                stats["hits"].append([label, fault])
        if stance in drapes:
            stats["seatSamples"] += 1
            if label.startswith("switch-"):
                stats["switchSamples"] += 1
            for name in seated_contacts(actor, stance, sample):
                stats["hits"].append([label, name])
        sole = actor.posed(bottom)
        stats["footSamples"] += 1
        distance = cKDTree(sole[left]).query(sole[~left])[0].min()
        ground = abs(sole[:, 1].min())
        if stance in drapes and sample["still"]:
            ground = max(abs(sole[left, 1].min()), abs(sole[~left, 1].min()))
        stats["minFootGap"] = min(float(distance), stats["minFootGap"])
        stats["peakGroundError"] = max(float(ground), stats["peakGroundError"])
        if ground > 3 or distance < 5:
            stats["hits"].append([label, "feet"])
        if "skirt" in actor.parts:
            stats["skirtSamples"] += 1
            leg = actor.posed("stockings")[actor.tri["stockings"]]
            skirt = actor.posed("skirt")[actor.tri["skirt"]]
            if intersects(leg, skirt):
                stats["hits"].append([label, "skirt"])
        if stance in drapes or label.startswith(
            ("main", "alternate", "cue", "smile", "free")
        ):
            stats["handSamples"] += 1
            for name in contacts(actor):
                stats["hits"].append([label, name])
    return stats


if __name__ == "__main__":
    output = Path("test-results/portrait-fit")
    output.mkdir(exist_ok=True, parents=True)
    cmd = ["node", "scripts/portraits/joints.mjs", *sys.argv[1:]]
    report = []
    with subprocess.Popen(cmd, stdout=subprocess.PIPE, encoding="utf-8") as source:
        for line in source.stdout:
            spec = json.loads(line)
            row = inspect(**spec)
            report.append(row)
            print(
                row["site"],
                row["footSamples"],
                "poses",
                len(row["hits"]),
                "hits",
                row["hits"][:5],
                flush=True,
            )
        assert source.wait() == 0
    assert report
    (output / "contact.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    if any(r["hits"] for r in report):
        sys.exit(1)
