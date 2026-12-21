"""Write the shared rig, original face attributes and skinned clothing to a GLB."""
import numpy as np
import pygltflib as gl

from geometry import JOINTS, PARENTS, normals, triangles, subdivide, fold_light


class Actor:
    def __init__(self, joints):
        self.g = gl.GLTF2(scenes=[gl.Scene(nodes=[0])], scene=0)
        self.bin = bytearray()
        inverse = []
        for k in JOINTS:
            parent = PARENTS[k]
            delta = joints[k] - (joints[parent] if parent else 0)
            if parent:
                self.g.nodes[JOINTS.index(parent)].children.append(len(self.g.nodes))
            self.g.nodes.append(gl.Node(name=k, translation=delta.tolist()))
            m = np.eye(4)
            m[3, :3] = -joints[k]
            inverse.append(m.flatten())
        self.g.skins.append(
            gl.Skin(
                inverseBindMatrices=self.access(np.array(inverse)),
                joints=list(range(len(JOINTS))),
                skeleton=0,
            )
        )

    def view(self, data, target=None):
        self.bin.extend(bytes((-len(self.bin)) % 4))
        self.g.bufferViews.append(
            gl.BufferView(buffer=0, byteOffset=len(self.bin), byteLength=data.nbytes, target=target)
        )
        self.bin.extend(data.tobytes())
        return len(self.g.bufferViews) - 1

    def access(self, data, dtype="f4", indices=False, bounds=False, sparse=False):
        data = data.astype(dtype)
        kind = {1: gl.SCALAR, 2: gl.VEC2, 3: gl.VEC3, 4: gl.VEC4, 16: gl.MAT4}[
            data.size // len(data)
        ]
        accessor = gl.Accessor(
            type=kind,
            componentType={"u1": 5121, "u2": 5123, "u4": 5125, "f4": 5126}[dtype],
            count=len(data),
        )
        if bounds:
            accessor.min = data.min(axis=0).tolist()
            accessor.max = data.max(axis=0).tolist()
        mask = np.flatnonzero(np.any(data != 0, axis=1)) if sparse else []
        if sparse and len(mask) and len(mask) < len(data) * 0.55:
            dt = "u2" if len(data) < 65536 else "u4"
            accessor.sparse = gl.Sparse(
                count=len(mask),
                indices=gl.AccessorSparseIndices(
                    bufferView=self.view(mask.astype(dt)),
                    componentType=5123 if dt == "u2" else 5125,
                ),
                values=gl.AccessorSparseValues(bufferView=self.view(data[mask])),
            )
        else:
            accessor.bufferView = self.view(
                data,
                gl.ELEMENT_ARRAY_BUFFER
                if indices
                else None
                if kind == gl.MAT4
                else gl.ARRAY_BUFFER,
            )
        self.g.accessors.append(accessor)
        return len(self.g.accessors) - 1

    def add(
        self,
        name,
        xyz,
        uv,
        faces,
        tex,
        weights,
        *,
        tint=(1, 1, 1),
        shapes=None,
        smooth=False,
        source_normals=None,
        colors=None,
    ):
        if smooth:
            stencil, faces = subdivide(len(xyz), faces)
            uv_stencil, tex = subdivide(len(uv), tex)
            xyz, uv, weights = stencil @ xyz, uv_stencil @ uv, stencil @ weights
        tri = triangles(faces)
        uvtri = triangles(tex)
        vn = normals(xyz, tri) if source_normals is None else source_normals
        pairs, ix = np.unique(
            np.column_stack((tri.ravel(), uvtri.ravel())), axis=0, return_inverse=True
        )
        i, j = pairs.T
        uv = uv[j].copy()
        uv[:, 1] = 1 - uv[:, 1]
        weights = np.maximum(weights[i], 0)
        joint = np.argpartition(-weights, 3, axis=1)[:, :4]
        w = np.take_along_axis(weights, joint, axis=1)
        assert w.sum(1).min() > 0
        w /= w.sum(axis=1, keepdims=True)
        attributes = gl.Attributes(
            POSITION=self.access(xyz[i], bounds=True),
            NORMAL=self.access(vn[i]),
            TEXCOORD_0=self.access(uv),
            JOINTS_0=self.access(joint, "u1"),
            WEIGHTS_0=self.access(w),
        )
        if name in (
            "outfit0", "skirt", "sleeves", "trousers", "cuffs", "neckband",
            "beachLace", "beachKnot", "swimPanel",
        ):
            colors = np.repeat(fold_light(xyz, tri, vn)[:, None], 3, axis=1)
        if colors is not None:
            attributes.COLOR_0 = self.access(colors[i])
        self.g.materials.append(
            gl.Material(
                name=name,
                doubleSided=name != "skin",
                alphaMode="OPAQUE",
                pbrMetallicRoughness=gl.PbrMetallicRoughness(
                    baseColorFactor=[*tint, 1.0],
                    metallicFactor=0,
                    roughnessFactor=0.89,
                ),
            )
        )
        primitive = gl.Primitive(
            attributes=attributes,
            material=len(self.g.materials) - 1,
            indices=self.access(ix.ravel(), "u2" if len(i) < 65536 else "u4", indices=True),
        )
        obj = gl.Mesh(primitives=[primitive], name=name)
        if shapes:
            obj.weights = [0.0] * len(shapes)
            obj.extras = dict(targetNames=list(shapes))
            rest = normals(xyz, tri) if source_normals is not None else vn
            for offset in shapes.values():
                target = {"POSITION": self.access(offset[i], bounds=True, sparse=True)}
                if name == "skin":
                    diff = normals(xyz + offset, tri) - rest
                    diff[np.abs(diff) < 1e-5] = 0
                    target["NORMAL"] = self.access(diff[i], sparse=True)
                primitive.targets.append(target)
        self.g.scenes[0].nodes.append(len(self.g.nodes))
        self.g.nodes.append(gl.Node(name=name, mesh=len(self.g.meshes), skin=0))
        self.g.meshes.append(obj)

    def save(self, path):
        self.g.buffers = [gl.Buffer(byteLength=len(self.bin))]
        self.g.set_binary_blob(bytes(self.bin))
        self.g.save_binary(path)
