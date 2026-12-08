import { useTexture } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import diffUrl from "@/assets/laptop/image.png";
import norUrl from "@/assets/laptop/image copy.png";
import roughUrl from "@/assets/laptop/image copy 2.png";

// Deterministic value noise, so the rock has the same silhouette on every visit.
function hash(x: number, y: number, z: number) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise(x: number, y: number, z: number) {
  const ix = Math.floor(x),
    iy = Math.floor(y),
    iz = Math.floor(z);
  const fx = x - ix,
    fy = y - iy,
    fz = z - iz;
  const sx = fx * fx * (3 - 2 * fx),
    sy = fy * fy * (3 - 2 * fy),
    sz = fz * fz * (3 - 2 * fz);
  const l = (a: number, b: number, t: number) => a + (b - a) * t;
  return l(
    l(
      l(hash(ix, iy, iz), hash(ix + 1, iy, iz), sx),
      l(hash(ix, iy + 1, iz), hash(ix + 1, iy + 1, iz), sx),
      sy,
    ),
    l(
      l(hash(ix, iy, iz + 1), hash(ix + 1, iy, iz + 1), sx),
      l(hash(ix, iy + 1, iz + 1), hash(ix + 1, iy + 1, iz + 1), sx),
      sy,
    ),
    sz,
  );
}
function fbm(x: number, y: number, z: number) {
  let v = 0,
    amp = 0.5,
    f = 1;
  for (let o = 0; o < 5; o++) {
    v += amp * noise(x * f, y * f, z * f);
    f *= 2.1;
    amp *= 0.5;
  }
  return v;
}
const smooth = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

const SX = 4.6,
  SY = 2.0,
  SZ = 2.7;
const TOP = 1.6;

/** A weathered slab: rugged flanks, with a level top where the laptop lands. Top surface is y = 0. */
function buildStone(detail: number) {
  const base = new THREE.IcosahedronGeometry(1, detail);
  base.deleteAttribute("uv");
  base.deleteAttribute("normal");
  const geo = mergeVertices(base, 1e-4);
  base.dispose();
  const pos = geo.getAttribute("position");
  const uv = new Float32Array(pos.count * 2);
  const v = new THREE.Vector3();
  const dir = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const m = Math.max(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z));
    v.divideScalar(Math.pow(m, 0.82));
    v.set(v.x * SX, v.y * SY, v.z * SZ);
    const flat =
      smooth(TOP - 0.3, TOP, v.y) *
      (1 - smooth(2.0, 3.3, Math.abs(v.x))) *
      (1 - smooth(1.25, 2.1, Math.abs(v.z)));
    if (v.y > TOP) v.y = TOP + (v.y - TOP) * 0.04;
    const n =
      fbm(v.x * 0.55 + 3.1, v.y * 0.9 + 1.7, v.z * 0.55 + 9.2) -
      0.5 +
      0.35 * (Math.abs(noise(v.x * 2.3, v.y * 2.3, v.z * 2.3) - 0.5) * 2 - 0.5);
    dir.set(v.x / SX, (v.y / SY) * 0.35, v.z / SZ).normalize();
    v.addScaledVector(dir, n * (0.9 * (1 - flat) + 0.004));
    v.y -= (1 - flat) * 0.12 * smooth(TOP - 0.4, TOP, v.y);
    v.y -= TOP;
    pos.setXYZ(i, v.x, v.y, v.z);
    uv[i * 2] = (v.x + v.y * 1.5) * 0.3;
    uv[i * 2 + 1] = (v.z + v.y * 1.5) * 0.3;
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  return geo;
}

export function Stone({ detail, onReady }: { detail: number; onReady: () => void }) {
  const { map, normalMap, roughnessMap } = useTexture({
    map: diffUrl,
    normalMap: norUrl,
    roughnessMap: roughUrl,
  });
  const geometry = useMemo(() => buildStone(detail), [detail]);

  useEffect(() => {
    for (const t of [map, normalMap, roughnessMap]) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 2;
      t.needsUpdate = true;
    }
    map.colorSpace = THREE.SRGBColorSpace;
    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        onReady();
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [map, normalMap, roughnessMap, onReady]);

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial
        map={map}
        normalMap={normalMap}
        normalScale={new THREE.Vector2(1.4, 1.4)}
        roughnessMap={roughnessMap}
        color="#aebbd2"
        roughness={1}
        metalness={0}
        envMapIntensity={0.55}
      />
    </mesh>
  );
}
