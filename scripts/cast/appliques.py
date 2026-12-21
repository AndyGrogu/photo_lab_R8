"""Surface-following facings, piping and haberdashery. Work in millimetres."""
import numpy as np
from scipy.interpolate import LinearNDInterpolator
from scipy.spatial import cKDTree

from forms import xyz

pi, sin, cos, lin = np.pi, np.sin, np.cos, np.linspace


def angles(n):
    return lin(-pi, pi, n, endpoint=False)[None, :]


def details(panels, surface, pat):
    x, y, z = surface.points.T
    front = (z > -12) & (y > 968) & (surface.arm < 0.4)
    anchor = surface.points[front, :2]
    data = np.column_stack((z[front], surface.weights[front]))
    tree = cKDTree(anchor)
    curve = LinearNDInterpolator(anchor, data)

    def sample(x, y):
        q = xyz(x, y, 0)[:, :, :2]
        values = curve(q)
        # At the ends of a dart, return the turned edge into its seam.
        missing = np.isnan(values[:, :, 0])
        if np.any(missing):
            _, ids = tree.query(q[missing])
            values[missing] = data[ids]
        return values

    def fit(x, y, lift):
        return xyz(x, y, sample(x, y)[:, :, 0] + lift)

    def sew(name, color, q, loop=False, flip=False):
        w = sample(q[:, :, 0], q[:, :, 1])[:, :, 1:]
        panels.sheet(name, q, w.reshape(-1, w.shape[2]), color, loop=loop, flip=flip)

    style = pat.tailoring
    trim = pat.piping
    metal = "d9d7e4" if style in ("moto", "vest") else "d8af68"
    pearl = "fff7e8"

    def inset(name, color, cuts, lift=4.0, curl=1.0, mirror=1, cols=13):
        # (height, inner x, outer x), sampled on both sides of every corner.
        rows = np.asarray(cuts, dtype=float)
        y = np.concatenate(
            [
                lin(a, b, max(1, int(np.ceil((b - a) / 7))), endpoint=False)
                for a, b in zip(rows[:-1, 0], rows[1:, 0])
            ]
            + [rows[-1:, 0]]
        )[:, None]
        low, high = (np.interp(y, rows[:, 0], edge) for edge in rows[:, 1:].T)
        u = lin(0, 1, cols)[None, :]
        x = mirror * (low + (high - low) * u)
        q = fit(x, y, lift + curl * sin(pi * u))
        sew(name, color, q, flip=mirror < 0)
        # Turn front-facing panels back into the cloth at the edges. Without
        # a return a lapel hovers above the shirt in side close-ups.
        edge = np.concatenate([q[0, :-1], q[:-1, -1], q[-1, :0:-1], q[:0:-1, 0]])
        base = edge.copy()
        base[:, 2] -= lift + curl + 2
        sew(name, color, np.stack([base, edge]), loop=True, flip=mirror < 0)

    def tape(name, color, path, span=3.0, lift=7.0):
        # A rounded strip following an arbitrary drawn seam.
        path = np.array(path, dtype=float)
        points = [
            lin(a, b, max(2, int(np.linalg.norm(b - a) / 6)), endpoint=False)
            for a, b in zip(path, path[1:])
        ]
        q = np.vstack(points + [path[-1:]])
        dx, dy = np.gradient(q, axis=0).T
        length = np.hypot(dx, dy)
        u = lin(-1, 1, 5)[None, :]
        x = q[:, 0, None] + (dy / length)[:, None] * span * 0.5 * u
        y = q[:, 1, None] - (dx / length)[:, None] * span * 0.5 * u
        # Wider facings lie flat under a resting palm. Only narrow piping
        # takes a round section proportional to the width of the cord.
        rise = min(3.2, span * 0.3)
        if name == "sash":
            # Turn both sides into the satin, including the narrow tip of
            # each dart. The raised centre remains visible in raking light.
            lift = lift - (lift + 0.7) * u**4
        sew(name, color, fit(x, y, lift + (1 - u * u) * rise))

    def stud(x, y, r=8.0, lift=11.0, color=metal, name="hardware", depth=0.51):
        o = fit(np.array([[x]]), np.array([[y]]), lift)[0, 0]
        a = angles(14)
        v = lin(-pi * 0.498, pi * 0.498, 9)[:, None]
        q = o + xyz(r * cos(v) * sin(a), r * sin(v), r * cos(v) * cos(a) * depth)
        sew(name, color, q, loop=True)

    if style in ("cardigan", "ribbon"):
        highest = 1255 if style == "cardigan" else 1309
        inset("placket", pat.facing, [(1044, -11, 11), (highest, -11, 11)], 3.8, 1.3)
        for y in lin(1062, highest - 12, 5):
            stud(0, y, 6.9, 7.8)
            stud(0, y, 5.3, 10, pearl, "pearl", 0.67)
        if style == "cardigan":
            for side in (-1, 1):
                tape("edging", trim, [(side * 10, 1048), (side * 10, highest)], 2, 6)
            tape("stem", "72915b", [(62, 1162), (64, 1192), (50, 1224), (41, 1233)], 2.4, 4)
            tape("stem", "72915b", [(64, 1192), (81, 1222), (90, 1229)], 2.4, 4)
            for x, y, r in [(50, 1224, 6.6), (85, 1226, 5.8), (64, 1191, 4.7), (37, 1238, 3.6)]:
                for phi in lin(0.3, 0.3 + 2 * pi, 5, endpoint=False):
                    stud(
                        x + 1.18 * r * sin(phi),
                        y + 1.18 * r * cos(phi),
                        r,
                        7,
                        "da6f80",
                        "petal",
                        0.35,
                    )
                stud(x, y, r * 0.74, 10)
        else:
            for x, y in [(-66, 1221), (69, 1146), (-56, 1090), (66, 1286)]:
                for s in (-1, 1):
                    tape(
                        "ribbon",
                        trim,
                        [
                            (x, y),
                            (x + 19 * s, y + 11),
                            (x + 24 * s, y + 8),
                            (x + 21 * s, y + 1),
                            (x, y),
                            (x + 9 * s, y - 17),
                            (x + 11 * s, y - 22),
                        ],
                        4.6,
                        5,
                    )
                stud(x, y, 4.7, 7, trim, "knot", 0.66)
    if style == "mandarin":
        sweep = [(0, 1377), (4, 1355), (26, 1323), (62, 1305), (92, 1298), (111, 1287), (124, 1264)]
        tape("border", "164942", sweep, 9.2, 4)
        tape("thread", trim, sweep, 2.7, 7)
        for x, y, a in [(0, 1360, 0), (28, 1322, -0.7), (75, 1302, -1.16), (109, 1287, -0.78)]:
            for s in (-1, 1):
                loop = [(0, 0), (8, 3.4), (19, 5), (24, 2), (25, -1), (18, -4), (11, -3), (0, 0)]
                tape(
                    "thread",
                    trim,
                    [
                        (x + s * (dx * cos(a) - dy * sin(a)), y + s * (dy * cos(a) + dx * sin(a)))
                        for dx, dy in loop
                    ],
                    3,
                    9,
                )
            stud(x, y, 5.3, 10, pat.facing, "knot", 0.86)
        stud(40, 1034, 12, 26)
        stud(40, 1034, 9, 29, "90d9ba", "jade", 0.4)

    if style in ("trench", "vest", "coat", "moto"):
        point = dict(trench=1124, vest=1084, coat=1192, moto=1107)[style]
        lining = {"vest": "292535", "trench": "fcdfbd", "moto": "1f1827", "coat": pat.facing}[style]
        depth = {"vest": 1238, "trench": 1269, "moto": 1246, "coat": 1355}[style]
        inset("lining", lining, [(point, -2, 2), (depth - 44, -45, 45), (depth, -52, 52)], 4, 1)
        for side in (-1, 1):
            lapel = [
                (point - 18, 2, 4),
                (point + 17, 6, 26),
                (1241, 38, 96),
                (1290, 51, 112),
                (1300, 54, 82),
                (1346, 65, 78),
                (1361, 68, 75),
            ]
            inset("lapel", pat.facing, lapel, 8, 3.6, side)
            inset(
                "facing",
                pat.facing,
                [(1299, 76, 80), (1311, 65, 112), (1341, 59, 94), (1359, 63, 78)],
                10,
                3,
                side,
            )
            tape(
                "press",
                trim,
                [
                    (side * x, y)
                    for y, x in [
                        (point - 9, 2),
                        (point + 17, 6),
                        (1241, 38),
                        (1290, 51),
                        (1357, 67),
                    ]
                ],
                1.9 if style != "moto" else 3.4,
                11.7,
            )
            if style in ("trench", "coat"):
                for y in [1080, 1164]:
                    stud(40 * side, y, 10.6, 10)
                    stud(40 * side, y, 8.5, 13, "61362a", "horn", 0.35)
        if style == "vest":
            for y in (1068, 1121):
                stud(2, y, 8.6, 11)
                stud(2, y, 5, 14, "39292e", "horn", 0.32)
            tape("hardware", metal, [(69, 1271), (93, 1250), (63, 1241), (69, 1271)], 4, 16)
        elif style == "moto":
            path = [(33, 1045), (33, 1128), (-35, 1240), (-55, 1292)]
            tape("zipperBase", "18121d", path, 10, 12)
            tape("hardware", metal, path, 4.4, 15)
            tape("hardware", metal, [(31, 1130), (26, 1096)], 7, 18)
            for x, y in [(-85, 1273), (92, 1284), (-85, 1328), (87, 1327)]:
                stud(x, y, 6.4, 15)
            for s in (-1, 1):
                tape("zipperBase", "18121d", [(s * 64, 1054), (s * 104, 1121)], 9, 8)
                tape("hardware", metal, [(s * 64, 1054), (s * 104, 1121)], 3, 11)
        else:
            tape(
                "hardware",
                metal,
                [(-30, 1007), (30, 1007), (30, 1033), (-30, 1033), (-30, 1007)],
                5,
                42,
            )
            tape("hardware", metal, [(0, 1020), (30, 1020)], 4, 44)
    if style == "wrap":
        for path in [
            [(-87, 1048), (-81, 1082), (-41, 1181), (31, 1260), (83, 1349)],
            [(69, 1045), (57, 1103), (22, 1193), (-45, 1275), (-83, 1349)],
        ]:
            tape("band", "85362d", path, 29, 2.4)
            tape("edging", pat.facing, path, 6.6, 5.7)
        stud(57, 1027, 20, 25, pat.piping, "knot", 0.6)
        stud(57, 1027, 8, 36)
    if style == "gathered":
        for s in (-1, 1):
            tape(
                "tie",
                "e7e6be",
                [
                    (0, 1251),
                    (s * 22, 1264),
                    (s * 39, 1261),
                    (s * 34, 1251),
                    (s * 22, 1246),
                    (0, 1251),
                    (s * 10, 1227),
                    (s * 14, 1203),
                ],
                4.8,
                7,
            )
        stud(0, 1253, 6, 9, pearl, "pearl")
    if style == "sport":
        # Woven court insignia on the lit side, without an external logo.
        tape(
            "court",
            pat.piping,
            [(53, 1257), (88, 1257), (88, 1227), (70, 1214), (53, 1227), (53, 1257)],
            3,
            5,
        )
        for x in (61, 70, 79):
            tape("court", pat.piping, [(x, 1246), (x, 1231)], 3, 5)
    if style == "drape":
        for i in range(3):
            # Swept bias folds converge at the pearl shoulder clip.
            u = lin(0, 1, 18)
            x = -116 + 206 * u
            y = 1140 - 29 * i + (159 + 29 * i) * (0.26 * u + 0.74 * u**2)
            tape("sash", "9f496a", list(zip(x, y)), 7.6 - i * 1.7, 0.8)
        # A gold bezel rests on the bodice, wrapping down through the
        # gathered ends. The centre pearl and each bead share its backing.
        a = angles(36)
        radius = np.array([0.08, 7, 8.4, 9.4, 11.7, 14.6, 15.1, 15.4])[:, None]
        height = np.array([5.4, 5.8, 7.7, 6.5, 5.3, 4.3, 3.1, -1.2])[:, None]
        seat = fit(88 + radius * sin(a), 1299 + radius * cos(a), height)
        sew("hardware", metal, seat, loop=True)
        for phi in np.linspace(0, 2 * pi, 9, endpoint=False):
            stud(88 + 12 * sin(phi), 1299 + 12 * cos(phi), 3.7, 6.6, depth=0.8)
        stud(88, 1299, 8.2, 8.7, pearl, "pearl", 0.72)
