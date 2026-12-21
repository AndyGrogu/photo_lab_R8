"""Fit opaque, seam-matched costumes to the shared movable surface."""
from dataclasses import dataclass, replace

import numpy as np

from forms import mix, reference, ramp, smooth, soften
from geometry import JOINTS, fold_light, normals
from sitter import BODY, H, rig
from shore import strap_seam, swim_cut

SKIN = "efbfaa"
BOOT_HEIGHT = {"moto": 354, "coat": 233, "trench": 175}


@dataclass(frozen=True)
class Pattern:
    top: str
    bottom: str
    facing: str
    piping: str
    shoe: str
    tailoring: str
    sleeve: int
    hem: int
    ease: int
    flare: int
    cuff: int


PATTERN = {
    "yuyuantan": Pattern(
        "f5d8cb", "b65065", "fff3e3", "bd6571", "85503d", "cardigan", 374, 555, 9, 279, 35
    ),
    "summer-palace": Pattern(
        "428977", "428977", "a7d9ba", "f7e1a5", "896553", "mandarin", 0, 258, 4, 222, 0
    ),
    "ditan": Pattern(
        "aa704d", "522f32", "80442c", "d2956c", "512f23", "trench", 472, 450, 17, 242, 45
    ),
    "palace-snow": Pattern(
        "236076", "263240", "174452", "d0ac68", "452e27", "coat", 496, 302, 27, 253, 68
    ),
    "beidaihe": Pattern("72aece", "f1f6ff", "f5faf9", "649dbb", "efe2d0", "swim", 0, 0, 4, 0, 0),
    "gallery-798": Pattern(
        "ebe5d7", "272630", "fff8e9", "c1a065", "211d23", "vest", 0, 0, 10, 0, 0
    ),
    "sanlitun": Pattern(
        "473351", "211d2b", "32283b", "cbbdd6", "1e1a24", "moto", 474, 604, 13, 220, 56
    ),
    "hutong-cafe": Pattern(
        "ab4d38", "5c352c", "fae3ba", "742d25", "5b3525", "wrap", 395, 363, 8, 270, 37
    ),
    "orchard": Pattern(
        "70a559", "70a559", "a7c679", "f3ebbd", "e1c3a8", "gathered", 132, 479, 6, 306, 20
    ),
    "book-aisle": Pattern(
        "f1dfc4", "484050", "fff2d6", "342534", "44272a", "ribbon", 485, 565, 12, 243, 50
    ),
    "sunset-court": Pattern(
        "f9f7e7", "f9f7e7", "253c57", "1b4358", "f2eadf", "sport", 0, 606, 4, 252, 0
    ),
    "atelier": Pattern(
        "893455", "893455", "bd637a", "d6a76e", "522636", "drape", 0, 155, 4, 265, 0
    ),
}


def edge(part, style):
    """Signed distances to the neckline, armholes and leg openings in mm."""
    x, y, z = part.points.T
    u = np.abs(x)
    front = ramp(-74, 30, z)
    sleeve = PATTERN[style].sleeve
    name = PATTERN[style].tailoring
    if name == "swim":
        return swim_cut(part)
    elif name == "sport":
        neck = 1331 - 38 * front + 118 * (u / 75) ** 1.85 - y
    elif name == "mandarin":
        neck = 1400 - 17 * front + 22 * (u / 66) ** 2 - y
    elif name == "vest":
        neck = 1390 - 127 * front + 139 * (u / 71) ** 1.27 - y
    elif name == "drape":
        sweep = 0.53 * (x + 47 + np.hypot(x + 47, 48))
        neck = 1248 + sweep - y - 118 * part.arm * ramp(-20, -128, x)
    elif name in ("gathered", "cardigan"):
        neck = 1280 - 7 * front + 111 * (u / (95 if name == "gathered" else 83)) ** 4 - y
    elif name in ("trench", "moto", "wrap"):
        low = {"trench": 1282, "moto": 1255, "wrap": 1259}[name]
        neck = 1394 - (1394 - low) * front + 148 * (u / (88 if name == "wrap" else 68)) ** 1.45 - y
    elif name == "ribbon":
        neck = 1360 - 45 * front + 100 * (u / 78) ** 2 - y
    else:
        neck = 1401 - y
    if sleeve:
        # Continue the knitted or tailored surface across the shoulder.
        arm = np.maximum(sleeve - part.distance, (0.55 - part.arm) * 220)
    else:
        if name == "sport":
            width = smooth(y, [1195, 1235, 1300, 1373], [169, 138, 108, 137])
        else:
            width = smooth(y, [1195, 1235, 1290, 1373], [168, 145, 139, 155])
        arm = np.minimum((0.61 - part.arm) * 180, np.maximum(1210 - y, width - u))
        if name == "drape":
            arm = np.where(x < 0, (0.54 - part.arm) * 310, arm)
    return np.minimum(neck, arm)


def dressed(site):
    base = reference()
    pat = PATTERN[site]
    name = pat.tailoring
    fabric = edge(base, site)
    x, y, z = base.points.T
    t = ramp(-8, 12, fabric)
    arm, d = base.arm, base.distance
    sleeve = ramp(0.18, 0.8, arm)
    if name != "swim":
        t *= np.maximum(ramp(947, 974, y), sleeve)
    n = base.norm
    # Smooth cloth over ribcage and pelvis. The original hand weights and
    # finger tips remain untouched even if they lie close to the torso.
    drape = t * ramp(610, 800, y) * ramp(1400, 1320, y) * (1 - sleeve)
    p = soften(base.points, base.tri, drape * 0.49)
    torso = ramp(1396, 1320, y) * ramp(900, 998, y)
    waist = np.exp(-(((y - 1053) / 78) ** 2))
    fullness = pat.ease * (0.78 + 0.25 * torso - 0.24 * waist)
    if name in ("swim", "mandarin", "sport", "drape", "vest"):
        fullness = fullness * 0.8
    a = np.arctan2(x, z + 20)
    if name == "gathered":
        fullness += 2.3 * np.sin(27 * a + 0.003 * y) + 2.1 * np.sin((y - 1000) * 0.36) * waist
    if name == "drape":
        # Tension lines fan out from the brooch to the opposite seam.
        bias = y - 0.38 * x - 0.00154 * x * x
        fullness += np.exp(-(((y - 1140) / 135) ** 2)) * (
            2.9 * np.sin(bias * 0.106) + 1.7 * np.sin(bias * 0.16)
        )
    if name not in ("swim", "sport"):
        fullness += (0.22 + 0.78 * waist) * (
            1.8 * np.sin(13 * a + 0.012 * y) + 0.9 * np.sin(24 * a - 0.03 * y)
        )
    if pat.sleeve:
        # Each style has its own sleeve cap, taper, cuff and gathering.
        rolled = np.exp(-(((d - pat.sleeve + pat.cuff + 21) / 29) ** 2))
        elbow = np.exp(-(((d - 248) / 62) ** 2))
        width = {
            "cardigan": 13,
            "gathered": 13,
            "ribbon": 14,
            "coat": 22,
            "moto": 12,
            "trench": 17,
            "wrap": 10,
        }[name]
        sweep = np.arctan2((np.abs(x) - 165 - 0.105 * d), z + 36)
        if name == "gathered":
            width += 4.6 * np.exp(-(((d - 43) / 49) ** 2)) + 2.8 * np.sin(13 * sweep)
            width *= 1 - 0.4 * ramp(79, 115, d)
        gathers = 1.7 * np.cos(10 * sweep + 0.012 * d) + 1.1 * np.sin(0.024 * d - 6 * sweep)
        cuff = ramp(pat.sleeve - pat.cuff - 13, pat.sleeve - pat.cuff, d)
        width = (
            width
            + rolled * 8
            + gathers
            + (rolled + elbow) * 2.4 * np.sin(0.123 * d + np.cos(3 * sweep) * 1.8)
        ) * (1 - 0.35 * cuff)
        fullness = fullness * (1 - sleeve) + sleeve * width
    # The raised cord along open edges is part of the skinned surface.
    bevel = np.exp(-(((fabric - 5) / 4) ** 2))
    thickness = t * fullness + bevel * 1.7
    p = p + n * thickness[:, None]
    # A single shaped lining, with an uninterrupted curve from one armhole
    # to the other. Keep the yoke and both shoulders on their own edge loops.
    yy = p[:, 1]
    front = ramp(-12, 35, p[:, 2])
    case = ramp(1075, 1143, yy) * ramp(1315, 1240, yy) * ramp(0.38, 0.03, arm) * front
    p = soften(p, base.tri, case * 0.78, 18)
    xx, yy, zz = p.T
    cx = smooth(yy, [1060, 1112, 1140, 1180, 1215, 1260, 1318], [113, 119, 124, 134, 141, 145, 151])
    cy = smooth(yy, [1060, 1112, 1140, 1180, 1215, 1260, 1318], [78, 83, 90, 111, 118, 107, 89])
    extra = pat.ease * 0.88
    az = np.arctan2(xx / (cx + extra), (zz + 18) / (cy + extra))
    bx = (cx + extra) * np.sin(az)
    bz = -18 + (cy + extra) * np.cos(az)
    ease = np.exp(-(((yy - 1207) / 59) ** 2))
    lining = np.exp(-(((np.abs(bx) - 71) / 51) ** 2)) * 17 - 6.5 * np.exp(-((bx / 42) ** 2))
    bz += ease * lining
    p[:, 0] += case * (bx - xx)
    p[:, 2] += case * (bz - zz)
    # Smooth out the armhole only. Sculpted knuckles and edges stay crisp.
    armhole = ramp(1165, 1255, y) * ramp(1410, 1355, y) * ramp(75, 127, np.abs(x))
    p = soften(p, base.tri, 0.48 * (case + armhole * 0.64), 5)
    # Shape the sewn surface after smoothing the lining. Bias folds die
    # out before the neckline, and the waist gathers pull toward the side.
    if name != "swim":
        pull = y - 0.29 * x - 0.0009 * x*x if name == "drape" else y + 0.21 * abs(x)
        phase = pull * 0.119 + 1.3 * np.sin(a * 3)
        folds = (1.55 * np.sin(phase) + 0.56 * np.sin(phase * 2 + 0.4))
        tension = np.exp(-((pull - (1150 if name == "drape" else 1098)) / 72) ** 2)
        amplitude = 0.56 if name in ("sport", "vest", "mandarin") else 1.25
        loft = amplitude * folds * tension + 1.3 * np.exp(-((fabric - 9) / 3.4)**2)
        # Diagonal slack runs from the waist and underarm seams. It is
        # strongest next to the seams and falls away over the front panel.
        side = ramp(40, 122, abs(x)) * ramp(1310, 1230, y) * ramp(973, 1030, y)
        dart = y - 0.58 * abs(x) + 0.0014 * x ** 2
        side_folds = (3.4 * np.exp(-((dart - 1111) / 14) ** 2)
                      - 2.3 * np.exp(-((dart - 1129) / 10) ** 2)
                      + 2.0 * np.exp(-((dart - 1142) / 12) ** 2))
        loft += side * side_folds * (0.68 + pat.ease * 0.035)
        relief = loft * (1 - sleeve)
        if pat.sleeve:
            # Gather along the sleeve, leaving the crest of the shoulder soft.
            wave = 8 * sweep + 0.02 * d + 0.6 * np.sin(sweep * 3 - d * 0.04)
            roll = np.exp(-((d - pat.sleeve + pat.cuff + 20) / 38) ** 2)
            ease = (0.6 + pat.ease / 14) * ramp(9, 59, d) * (1 - cuff)
            relief += sleeve * ease * ((1.4 + 3.2 * roll) * np.cos(wave)
                                        + 1.3 * np.cos(0.13 * d + 3 * sweep))
            if name == "gathered":
                # Radial gathers caught between the puff and the narrow band.
                fan = (2.4 * np.sin(10 * sweep + 0.016 * d)
                       + 1.9 * np.sin(6 * sweep - 0.012 * d))
                relief += sleeve * fan * ramp(14, 62, d) * (1 - cuff)
            relief -= sleeve * 2.3 * np.exp(-((d - pat.sleeve + pat.cuff) / 5) ** 2)
        p += normals(p, base.tri) * (relief * t)[:, None]
        # Tuck the upper fabric into the skirt waistband, even at the back.
        amount = ramp(1072, 1024, y) * ramp(942, 973, y) * (1 - sleeve)
        p[:, 0] *= 1 - 0.055 * amount
        p[:, 2] -= (p[:, 2] + 20) * 0.09 * amount
    else:
        # Carry the posterior deltoid down into the upper arm. The
        # reference sleeve narrows early behind the axillary fold.
        rear = ramp(-46, -83, z) * ramp(113, 153, abs(x))
        p[:, 2] -= 16 * rear * np.exp(-((y - 1272) / 61) ** 2)
        p[:, 2] += 5 * ramp(-66, -102, z) * ramp(161, 112, abs(x)) * np.exp(-((y - 1320) / 63) ** 2)
        # Keep the clavicles visible between the straps. Round the cap and
        # taper into the upper arm without disturbing the rotating neck seam.
        x, y, z = p.T
        ax = np.abs(x)
        cap = ramp(93, 150, ax) * ramp(1390, 1354, y) * ramp(1200, 1331, y)
        p[:, 1] += 4.5 * cap * np.exp(-((ax - 143) / 41) ** 2)
        p[:, 0] -= np.sign(x) * 3.5 * cap * ramp(161, 205, ax)
        straps = ramp(1262, 1320, y) * ramp(1396, 1368, y) * ramp(-17, 12, z)
        p = soften(p, base.tri, 0.42 * straps * ramp(46, 75, ax) * ramp(102, 83, ax), 5)
        # Side gathers taper into a smooth front. Their direction follows
        # the tension from the outer seam toward the natural waist.
        x, y, z = p.T
        gather = ramp(35, 123, np.abs(x)) * ramp(940, 996, y) * ramp(1190, 1115, y)
        fold = 0.145 * (y - 0.38 * np.abs(x)) + 2.8 * np.sin(3 * a)
        relief = 1.6 * np.sin(fold) + 0.55 * np.sin(1.7 * fold)
        p += base.norm * (gather * relief * t)[:, None]
    norm = normals(p, base.tri)
    norm = soften(norm, base.tri, (0.48 - 0.31 * t) * np.maximum(case, armhole), 4)
    # Preserve the shared neck tangent where the last skin loop turns inward.
    norm = mix(norm, base.norm, ramp(1396, 1408, y) * (1 - t))
    norm /= np.maximum(1e-6, np.linalg.norm(norm, axis=1, keepdims=True))
    return replace(base, points=p, norm=norm)


def cut_bodice(actor, site):
    pat = PATTERN[site]
    shell = dressed(site)
    y = shell.points[:, 1]
    if pat.tailoring == "swim":
        body, feet = shell.divide(y - 95)
        body = strap_seam(body)
        # Keep a soft contact shadow between toes even in reflected light.
        _, y, z = feet.points.T
        toes = ramp(57, 94, z)
        shade = (1 - fold_light(feet.points, feet.tri, feet.norm)) * toes
        sole = ramp(14, 2, y) * 0.13
        tint = complexion(feet) * (1 - (shade + sole)[:, None] * np.array([0.68, 0.94, 1.0]))
        feet.emit(actor, "feet", SKIN, tint)
    else:
        body, lower = shell.divide(np.maximum(y - 969, (shell.arm - 0.5) * 210))
        if pat.hem:
            # There is no second leg surface hidden inside a boot. Its leather
            # and turned top follow the same calf weights as the stocking.
            legs, _ = lower.divide(min(pat.hem + 61, 696) - lower.points[:, 1])
            legs, _ = legs.divide(legs.points[:, 1] - 67)
            tint = {"trench": "604036", "coat": "403238", "moto": "674946"}.get(pat.tailoring, SKIN)
            if pat.tailoring in BOOT_HEIGHT:
                h = BOOT_HEIGHT[pat.tailoring]
                y = legs.points[:, 1]
                cuff = ramp(h + 4, h - 7, y)
                full = cuff * (
                    6.4 + 4.8 * np.exp(-(((y - h + 13) / 7) ** 2)) + 1.4 * np.sin(y * 0.08)
                )
                p = legs.points + legs.norm * full[:, None]
                legs = replace(legs, points=p, norm=normals(p, legs.tri))
                legs, boot = legs.divide(y - h)
                boot, edge_ring = boot.divide(h - 18 - boot.points[:, 1])
                boot.emit(actor, "shaft", pat.shoe)
                edge_ring.emit(actor, "bootBand", "51404b" if pat.tailoring == "moto" else "583c30")
            if pat.tailoring == "sport":
                legs, socks = legs.divide(legs.points[:, 1] - 163)
                socks, band = socks.divide(150 - socks.points[:, 1])
                socks.emit(actor, "socks", "f7f1e6")
                band.emit(actor, "ankleBand", pat.piping)
            legs.emit(actor, "stockings", tint, complexion(legs) if tint == SKIN else None)

    # Skin and costume share their actual boundaries. No concealed body,
    # offset decal or gap underneath a shoulder strap when an arm lifts.
    cloth, visible = body.divide(edge(body, site))
    tint = complexion(visible)
    if pat.tailoring == "swim":
        x, y, z = visible.points.T
        ax = np.abs(x)
        front = ramp(0, 37, z)
        collar = 1329 + 0.135 * ax - 3 * np.cos(x / 27)
        # Ambient occlusion under the chin, behind the clavicle and on
        # the inner arms. Leave the direction of sunlight to the scene.
        notch = np.exp(-((x / 22) ** 2 + ((y - 1338) / 17) ** 2))
        hollow = np.exp(-(((y - collar - 12) / 12) ** 2)) * ramp(128, 82, ax)
        inward = ramp(-0.05, -0.84, visible.norm[:, 0] * np.sign(x))
        arm = visible.arm * ramp(877, 1146, y) * inward
        shade = front * (0.19 * notch + 0.135 * hollow) + 0.13 * arm
        shade += 0.09 * np.exp(-((y - 1373) / 31) ** 2) * ramp(108, 37, ax)
        # A soft shadow at the binding and in the creases of the hands.
        shade += 0.12 * ramp(-13, 0, swim_cut(visible))
        shade += 0.59 * (1 - fold_light(visible.points, visible.tri, visible.norm)) * visible.arm
        tint *= 1 - shade[:, None] * np.array([0.78, 1.07, 1.15])
    visible.emit(actor, "hands", SKIN, tint)
    if pat.sleeve:
        sleeves, top = cloth.divide(np.minimum((cloth.arm - 0.46) * 200, cloth.distance + 20))
        cuffs, sleeves = sleeves.divide(sleeves.distance - (pat.sleeve - pat.cuff))
        cuffs, braid = cuffs.divide(pat.sleeve - cuffs.distance - 5.5)
        sleeves.emit(actor, "sleeves", pat.top)
        cuffs.emit(
            actor, "cuffs", pat.facing if pat.tailoring in ("trench", "coat", "moto") else pat.top
        )
        braid.emit(actor, "braid", pat.piping)
    else:
        top = cloth
    trim_width = {
        "swim": 2.3,
        "sport": 12,
        "drape": 6.4,
        "mandarin": 5.8,
        "cardigan": 12,
        "gathered": 9,
        "ribbon": 13,
        "wrap": 11,
    }.get(pat.tailoring, 6)
    plain, trim = top.divide(edge(top, site) - trim_width)
    trim.emit(actor, "swimTrim" if site == "beidaihe" else "neckband", pat.facing)
    if site == "beidaihe":
        # The straps and the two contour panels share the same plain lining.
        x, y, z = plain.points.T
        side = 36 + (y - 1040) ** 2 * 0.0009 - abs(z + 16)
        panel, plain = plain.divide(np.maximum(side, y - 1260))
        panel.emit(actor, "swimPanel", pat.piping)
    plain.emit(actor, "outfit0", pat.top)
    actor.g.meshes[-1].extras = dict(source=BODY + ".glb", cut=pat.tailoring)
    return top


def complexion(part):
    """Subtle colour variation in linear light. Knuckles, elbows and knees
    follow the same joint weights as the skin, including the distal fingers."""
    x, y, z = part.points.T
    influence = part.weights

    def amount(bone):
        return sum(influence[:, JOINTS.index(bone + s)] for s in ("L", "R"))

    def near(height, length):
        return np.exp(-(((y - height) / length) ** 2))

    fingers = np.sum(
        influence[:, [i for i, key in enumerate(JOINTS) if key.startswith("digit")]], axis=1
    )
    palm = amount("hand")
    arm = part.arm
    flush = (
        near(1080, 36) * arm
        + 0.36 * near(838, 27) * arm
        + 0.65 * near(453, 47)
        + 0.62 * near(72, 24)
        + 0.52 * palm
        + 0.78 * fingers
    )
    color = 1 - flush[:, None] * np.array([0.012, 0.118, 0.091])
    # The base of the neck and the curve of the fingers receive less sky.
    ax = np.abs(x)
    pit = near(1247, 35) * np.exp(-((ax - 142) / 23) ** 2) * ramp(23, -19, z)
    crease = near(1086, 12) * ramp(-36, -11, z) * arm
    occlusion = (0.052 * near(1375, 44) * ramp(102, 40, ax) + 0.043 * fingers
                 + 0.14 * pit + 0.055 * crease)
    color *= 1 - occlusion[:, None]
    joints = rig()
    for side, s in (("L", 1), ("R", -1)):
        for finger in range(1, 6):
            key = "digit" + str(finger)
            last = key + "3" + side
            ids = influence[:, JOINTS.index(last)] > 0.64
            if not ids.any():
                continue
            d = joints[last] - joints[key + "2" + side]
            along = (part.points[ids] - joints[last] * H) @ (d / np.linalg.norm(d))
            back = part.norm[ids] @ np.array(
                [0.48 * s, 0.16, 0.85] if finger == 1 else [0.98 * s, -0.21, 0.16]
            )
            tint = ramp(0.32, 0.83, back) * ramp(3, 9, along) * ramp(21, 16, along)
            color[ids] *= 1 - tint[:, None] * np.array([0.046, 0.26, 0.16])
    return color
