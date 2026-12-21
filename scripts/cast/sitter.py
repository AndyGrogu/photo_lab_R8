"""Rebind the actual classic sitter of src/world/sets/people.ts.

All drafting and face landmarks here are in millimetres. The final glTF skeleton
uses fractions of the 1680 mm reference, the same convention as BodyRig.
"""
from functools import lru_cache
from pathlib import Path

import numpy as np
import pygltflib as gl

from face import face_targets
from geometry import JOINTS, bind_pose, body_reference

SOURCE = Path("public/sets")
BODY = "chinese-woman-in-casual-clothes"
HEAD = "east-asian-woman-head"
H = 1680
SITES = (
    "yuyuantan",
    "summer-palace",
    "ditan",
    "palace-snow",
    "beidaihe",
    "gallery-798",
    "sanlitun",
    "hutong-cafe",
    "orchard",
    "book-aisle",
    "sunset-court",
    "atelier",
)


def ramp(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def weights(**kw):
    n = max(np.size(v) for v in kw.values())
    w = np.zeros((n, len(JOINTS)))
    for key, value in kw.items():
        w[:, JOINTS.index(key)] = np.ravel(value)
    return w


class Original:
    """The two local Mint GLBs, with exactly the uniform transform in model()."""

    def __init__(self, key, height, offset):
        g = gl.GLTF2.load_binary(SOURCE / (key + ".glb"))
        blob = g.binary_blob()

        def view(i):
            b = g.bufferViews[i]
            return blob[b.byteOffset : b.byteOffset + b.byteLength]

        def read(i, n):
            a = g.accessors[i]
            return np.frombuffer(
                view(a.bufferView), {5126: "<f4", 5125: "<u4", 5123: "<u2"}[a.componentType]
            ).reshape(-1, n)

        p = g.meshes[0].primitives[0]
        xyz = read(p.attributes.POSITION, 3).astype(float)
        center = (xyz.min(0) + xyz.max(0)) / 2
        center[1] = xyz[:, 1].min()
        self.xyz = (xyz - center) * (height / np.ptp(xyz[:, 1])) + offset
        self.uv = read(p.attributes.TEXCOORD_0, 2).copy()
        self.uv[:, 1] = 1 - self.uv[:, 1]
        self.normals = read(p.attributes.NORMAL, 3)
        self.tri = read(p.indices, 3)
        self.maps = [view(g.images[t.source].bufferView) for t in g.textures]


@lru_cache(None)
def originals():
    return Original(HEAD, 337, [0, 1346, 26]), Original(BODY, H, [0, 0, 0])


def frame(axis, pole):
    unit = lambda x: x / np.linalg.norm(x)
    a = unit(axis)
    b = unit(np.cross(a, pole))
    return np.column_stack((a, np.cross(b, a), b))


@lru_cache(None)
def rig():
    # The sweater and both legs in the scan are fused. Place the pivot chain
    # inside its shoulder, cuff and trouser sections, including the offset ankle.
    j = dict(
        hips=[0, 862, -21],
        waist=[0, 1012, -29],
        chest=[0, 1250, -25],
        neck=[0, 1386, -18],
        head=[0, 1524, 22],
    )
    old = bind_pose(body_reference())
    for side, s in (("L", 1), ("R", -1)):
        elbow = np.array([199 * s, 1080, -48])
        wrist = np.array([223 * s, 838, 21])
        for key, point in dict(
            eye=[33 * s, 1559.5, 97.5],
            thigh=[93 * s, 846, -24],
            shin=[94 * s, 457, 1],
            foot=[84 * s, 79, -62],
            collar=[25 * s, 1342, -27],
            upper=[163 * s, 1325, -36],
            forearm=elbow,
            twist=(elbow + wrist) * 0.5,
            hand=wrist,
        ).items():
            j[key + side] = point
        j["deltoid" + side] = j["upper" + side]
        j["elbow" + side] = elbow
        origin = old["hand" + side]
        hand_axis = old["digit31" + side] - origin
        thumb = old["digit21" + side] - old["digit51" + side]
        transfer = frame(wrist - elbow, [0, 0, 1]) @ frame(hand_axis, thumb).T
        transform = lambda v: (v - origin) @ transfer.T * 101 + wrist
        for k in JOINTS:
            if k.startswith("digit") and k.endswith(side):
                j[k] = transform(old[k])
    return {k: np.asarray(pt, dtype=float) / H for k, pt in j.items()}


def neck_weights(y, scalp=0):
    """Spread the twist through both meshes instead of hinging below the chin."""
    head = np.maximum(scalp, ramp(1380, 1490, y))
    neck = (1 - head) * ramp(1330, 1410, y)
    return weights(head=head, neck=neck, chest=1 - head - neck)


def add_head(actor, folder):
    face, _ = originals()
    x, y, z = face.xyz.T
    # The jaw and expression area follow the skull. The original bob is
    # retained at the gallery only. Blend its roots into the nape, keeping
    # the two tips beside the throat fully attached to the head.
    jaw = ramp(1436, 1455, y) * np.maximum(
        ramp(65, 83, z), ramp(40, 70, z) * ramp(60, 39, np.abs(x))
    )
    if actor.g.extras["site"] == "gallery-798":
        radius = np.hypot(x / 55, (z + 8) / 49)
        tips = ramp(1.14, 1.31, radius) * np.maximum(
            ramp(1402, 1410, y) * ramp(11, 32, z), ramp(1413, 1423, y)
        )
        jaw = np.maximum.reduce((jaw, tips, ramp(1421, 1457, y)))
    w = neck_weights(y, np.where(z >= 85, 1, jaw))
    actor.add(
        "skin",
        face.xyz / H,
        face.uv,
        face.tri,
        face.tri,
        w,
        shapes=face_targets(face.xyz),
        source_normals=face.normals,
    )
    material = actor.g.materials[-1]
    for i, (key, raw) in enumerate(zip(("albedo", "orm", "normal"), face.maps)):
        file = "sitter-" + key + ".jpg"
        (folder / file).write_bytes(raw)
        actor.g.images.append(gl.Image(uri=file))
        actor.g.textures.append(gl.Texture(source=i))
    pbr = material.pbrMetallicRoughness
    pbr.baseColorTexture = gl.TextureInfo(index=0)
    pbr.metallicRoughnessTexture = gl.TextureInfo(index=1)
    pbr.metallicFactor = pbr.roughnessFactor = 1.0
    material.normalTexture = gl.NormalMaterialTexture(index=2)
    actor.g.meshes[-1].extras.update(
        source=HEAD + ".glb", sourceHeightMm=337, translationMm=[0, 1346, 26]
    )
