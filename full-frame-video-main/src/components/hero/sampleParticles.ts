import * as THREE from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import { CFG } from "./particleConfig";

function smooth(a: number, b: number, x: number) {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
}

/** Area-weighted sampling of the student surface into particle attributes. */
export function sampleParticles(geometry: THREE.BufferGeometry, density: number): THREE.BufferGeometry {
  const mesh = new THREE.Mesh(geometry);
  const sampler = new MeshSurfaceSampler(mesh).build();
  const groups: Array<[number, number]> = [
    [0, Math.round(CFG.counts.main * density)],
    [1, Math.round(CFG.counts.secondary * density)],
    [2, Math.round(CFG.counts.accent * density)],
    [3, Math.round(CFG.counts.local * density)],
  ];
  const total = groups.reduce((s, g) => s + g[1], 0);
  const pos = new Float32Array(total * 3);
  const nor = new Float32Array(total * 3);
  const seed = new Float32Array(total * 4);
  const type = new Float32Array(total);
  const edge = new Float32Array(total);
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  let i = 0;
  for (const [t, count] of groups) {
    let made = 0;
    let guard = 0;
    while (made < count && guard < count * 60) {
      guard++;
      sampler.sample(p, n);
      // Silhouette factor: faces turned away from the camera axis, biased to the right side and upper body.
      const side = Math.pow(1 - Math.abs(n.z), 1.4);
      const right = 0.25 + 0.75 * smooth(-0.08, 0.3, p.x + 0.15 * n.x);
      const upper = smooth(0.28, 0.5, p.y);
      const hair = smooth(0.8, 0.95, p.y) * Math.max(n.y, 0) * 0.6;
      const outline = Math.min(1, side * right * upper + hair);
      let e = 0;
      if (t === 0) {
        if (Math.random() < outline * 0.2) e = 0.45 + Math.random() * 0.55;
      } else if (t === 1) {
        if (Math.random() > outline * 1.2 + 0.03) continue;
        e = 0.6 + Math.random() * 0.6;
      } else if (t === 2) {
        e = Math.random() < outline * 0.8 ? 0.4 + Math.random() * 0.5 : 0;
      } else {
        // Localized flakes: right shoulder and hair edge
        const zone = Math.max(smooth(0.15, 0.4, p.x) * smooth(0.3, 0.55, p.y), hair * 1.5);
        if (Math.random() > zone * side + 0.02) continue;
        e = 0.7 + Math.random() * 0.6;
      }
      pos.set([p.x, p.y, p.z], i * 3);
      nor.set([n.x, n.y, n.z], i * 3);
      seed.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
      type[i] = t;
      edge[i] = e;
      i++;
      made++;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos.subarray(0, i * 3), 3));
  g.setAttribute("aNormal", new THREE.BufferAttribute(nor.subarray(0, i * 3), 3));
  g.setAttribute("aSeed", new THREE.BufferAttribute(seed.subarray(0, i * 4), 4));
  g.setAttribute("aType", new THREE.BufferAttribute(type.subarray(0, i), 1));
  g.setAttribute("aEdge", new THREE.BufferAttribute(edge.subarray(0, i), 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.5, 0), 2);
  return g;
}
