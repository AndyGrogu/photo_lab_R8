"""Blend shapes for the original rim-lit sitter. All distances are millimetres."""

import numpy as np


def face_targets(xyz):
    x, y, z = xyz.T
    side = np.tanh(x / 9)
    t = np.clip((z - 85) / 17, 0, 1)
    front = t * t * (3 - 2 * t)

    def patch(cx, cy, rx, ry):
        return front * np.exp(-(((np.abs(x) - cx) / rx) ** 2) - ((y - cy) / ry) ** 2)

    # Measurements on this scan. Use one continuous field on both sides of UV
    # seams. None of the channels changes the neutral face or the scalp.
    corner = patch(26, 1492, 13, 11)
    cheek = patch(38, 1521, 20, 24)
    apple = patch(37, 1538, 16, 11)
    brow = patch(32, 1580, 20, 9)
    temple = patch(45, 1579, 11, 8)
    upper_lid = patch(33, 1564, 14, 5)
    lower_lid = patch(33, 1552, 14, 6)
    jaw = patch(0, 1465, 29, 17)
    upper_lip = patch(1, 1499, 18, 8)
    lower_lip = patch(0, 1484, 17, 6)
    lips = patch(1, 1492, 19, 8)

    def move(dx, dy, dz):
        return np.column_stack(np.broadcast_arrays(dx * side, dy, dz)) / 1680

    # A smile raises the cheek and the lower lid together. The stronger
    # action opens the jaw and pulls the lip corners back towards the ears.
    smile = move(
        (2.45 + 0.24 * side) * corner + 0.52 * cheek,
        (3.75 + 0.54 * side) * corner
        + 1.95 * cheek
        + 0.68 * lips
        + 0.83 * lower_lid
        - 0.27 * upper_lid
        + 0.49 * temple,
        1.86 * cheek + 0.68 * apple - 1.72 * corner - 0.55 * lips,
    )
    laugh = move(
        (4.20 + 0.25 * side) * corner + 1.05 * cheek + 0.32 * lips,
        (5.68 + 0.47 * side) * corner
        + 3.65 * cheek
        - 2.65 * jaw
        + 1.66 * upper_lip
        - 0.84 * lower_lip
        + 1.08 * lips
        + 1.64 * lower_lid
        - 0.57 * upper_lid
        + 0.64 * temple
        + 0.28 * brow,
        3.18 * cheek + 1.03 * apple - 2.94 * corner - 1.12 * jaw - 0.64 * lips,
    )
    return {
        "smile": smile,
        "laugh": laugh,
        "curious": move(
            -0.57 * corner,
            (2.87 + 1.47 * side) * brow + 1.04 * upper_lid + 0.59 * side * corner - 0.85 * jaw,
            0.97 * lips,
        ),
        "serene": move(
            0.56 * corner,
            -1.85 * upper_lid - 0.56 * brow + 1.63 * corner + 0.53 * cheek + 0.46 * lower_lid,
            -0.24 * upper_lid + 0.48 * cheek,
        ),
        "lookDown": move(0, -1.76 * upper_lid - 0.42 * lower_lid - 0.39 * brow, 0.18 * upper_lid),
        "lookUp": move(0, 0.97 * upper_lid + 0.24 * lower_lid + 0.86 * brow, 0),
    }
