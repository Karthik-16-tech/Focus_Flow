import { useMemo } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export const STUDENT_URL = "/models/student.glb";

/** Loads a student GLB and returns one geometry normalized to height 0..1, centered on x/z. */
export function useStudentGeometry(url: string = STUDENT_URL): THREE.BufferGeometry {
  const gltf = useGLTF(url);
  return useMemo(() => {
    const parts: THREE.BufferGeometry[] = [];
    gltf.scene.updateMatrixWorld(true);
    gltf.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        const g = new THREE.BufferGeometry();
        const src = m.geometry;
        const pos = src.getAttribute("position");
        const nor = src.getAttribute("normal");
        if (!pos) return;
        const p =
          pos.array instanceof Float32Array
            ? new Float32Array(pos.array)
            : (() => {
                const arr = new Float32Array(pos.count * 3);
                for (let i = 0; i < pos.count; i++) {
                  arr[i * 3] = pos.getX(i);
                  arr[i * 3 + 1] = pos.getY(i);
                  arr[i * 3 + 2] = pos.getZ(i);
                }
                return arr;
              })();
        const n =
          nor && nor.array instanceof Float32Array
            ? new Float32Array(nor.array)
            : (() => {
                const arr = new Float32Array(pos.count * 3);
                if (nor) {
                  for (let i = 0; i < pos.count; i++) {
                    arr[i * 3] = nor.getX(i);
                    arr[i * 3 + 1] = nor.getY(i);
                    arr[i * 3 + 2] = nor.getZ(i);
                  }
                }
                return arr;
              })();
        g.setAttribute("position", new THREE.BufferAttribute(p, 3));
        g.setAttribute("normal", new THREE.BufferAttribute(n, 3));
        if (src.index) g.setIndex(src.index.clone());
        g.applyMatrix4(m.matrixWorld);
        if (!nor) g.computeVertexNormals();
        parts.push(g);
      }
    });
    const geo =
      parts.length > 1
        ? (mergeGeometries(parts, false) ?? parts[0] ?? new THREE.BufferGeometry())
        : (parts[0] ?? new THREE.BufferGeometry());
    if (parts.length > 1) {
      for (const part of parts) part.dispose();
    }
    geo.computeBoundingBox();
    const bb = geo.boundingBox ?? new THREE.Box3();
    const h = bb.max.y - bb.min.y || 1;
    const cx = (bb.max.x + bb.min.x) / 2;
    const cz = (bb.max.z + bb.min.z) / 2;
    geo.translate(-cx, -bb.min.y, -cz);
    geo.scale(1 / h, 1 / h, 1 / h);
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    return geo;
  }, [gltf]);
}

if (typeof window !== "undefined") {
  useGLTF.preload(STUDENT_URL);
}
