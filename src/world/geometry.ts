import * as THREE from "three";

export type Pt = [number, number];

export function roundedRect(hx: number, hz: number, r: number, perCorner = 10): Pt[] {
  const pts: Pt[] = [];
  const rr = Math.min(r, hx, hz);
  const corners: [number, number, number][] = [
    [hx - rr, hz - rr, 0],
    [-(hx - rr), hz - rr, Math.PI / 2],
    [-(hx - rr), -(hz - rr), Math.PI],
    [hx - rr, -(hz - rr), (3 * Math.PI) / 2],
  ];
  for (const [cx, cz, a0] of corners) {
    for (let i = 0; i <= perCorner; i++) {
      const a = a0 + (i / perCorner) * (Math.PI / 2);
      pts.push([cx + Math.cos(a) * rr, cz + Math.sin(a) * rr]);
    }
  }
  return pts;
}

export function resample(pts: Pt[], n: number): Pt[] {
  const len: number[] = [0];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i]!;
    const b = pts[(i + 1) % pts.length]!;
    len.push(len[i]! + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const total = len[len.length - 1]!;
  const out: Pt[] = [];
  let seg = 0;
  for (let k = 0; k < n; k++) {
    const d = (k / n) * total;
    while (len[seg + 1]! < d) seg++;
    const a = pts[seg % pts.length]!;
    const b = pts[(seg + 1) % pts.length]!;
    const f = (d - len[seg]!) / Math.max(1e-6, len[seg + 1]! - len[seg]!);
    out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
  }
  return out;
}

export function scalePts(pts: Pt[], s: number): Pt[] {
  return pts.map(([x, z]) => [x * s, z * s]);
}

export function offset(pts: Pt[], d: number): Pt[] {
  const n = pts.length;
  return pts.map((p, i) => {
    const a = pts[(i - 1 + n) % n]!;
    const b = pts[(i + 1) % n]!;
    const tx = b[0] - a[0];
    const tz = b[1] - a[1];
    const l = Math.hypot(tx, tz) || 1;
    const sign = signedArea(pts) > 0 ? 1 : -1;
    return [p[0] + (tz / l) * d * sign, p[1] - (tx / l) * d * sign] as Pt;
  });
}

function signedArea(pts: Pt[]) {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]!;
    const q = pts[(i + 1) % pts.length]!;
    a += p[0] * q[1] - q[0] * p[1];
  }
  return a / 2;
}

export function slab(pts: Pt[], thickness: number, bevel = 0.12): THREE.BufferGeometry {
  const shape = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: thickness - bevel * 2,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 2,
    curveSegments: 1,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, -thickness + bevel, 0);
  const pos = g.attributes["position"]!;
  const uv = g.attributes["uv"]!;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i), pos.getZ(i));
  g.computeVertexNormals();
  return g;
}

export function wall(bottom: Pt[], y0: number, y1: number, top: Pt[] = bottom): THREE.BufferGeometry {
  const n = bottom.length;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  let run = 0;
  for (let i = 0; i <= n; i++) {
    const b = bottom[i % n]!;
    const t = top[i % n]!;
    if (i > 0) {
      const p = bottom[(i - 1) % n]!;
      run += Math.hypot(b[0] - p[0], b[1] - p[1]);
    }
    pos.push(b[0], y0, b[1], t[0], y1, t[1]);
    uv.push(run / 4, 0, run / 4, 1);
    if (i < n) {
      const k = i * 2;
      idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function roofShell(
  rim: Pt[],
  heightFn: (x: number, z: number) => number,
  thickness: number,
  rings = 10,
): THREE.BufferGeometry {
  const n = rim.length;
  const pos: number[] = [];
  const idx: number[] = [];
  const add = (top: boolean) => {
    const base = pos.length / 3;
    pos.push(0, heightFn(0, 0) + (top ? thickness : 0), 0);
    for (let r = 1; r <= rings; r++) {
      const s = r / rings;
      const crown = top ? thickness * (1 - Math.pow(s, 3)) : 0;
      for (let i = 0; i < n; i++) {
        const x = rim[i]![0] * s;
        const z = rim[i]![1] * s;
        pos.push(x, heightFn(x, z) + crown + (top ? 0.03 : 0), z);
      }
    }
    for (let i = 0; i < n; i++) {
      const a = base + 1 + i;
      const b = base + 1 + ((i + 1) % n);
      if (top) idx.push(base, b, a);
      else idx.push(base, a, b);
    }
    for (let r = 0; r < rings - 1; r++) {
      for (let i = 0; i < n; i++) {
        const a = base + 1 + r * n + i;
        const b = base + 1 + r * n + ((i + 1) % n);
        const c = a + n;
        const d = b + n;
        if (top) idx.push(a, b, c, b, d, c);
        else idx.push(a, c, b, b, c, d);
      }
    }
  };
  add(true);
  add(false);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const p = g.attributes["position"]!;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = p.getX(i) / 6;
    uv[i * 2 + 1] = p.getZ(i) / 6;
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
}

export function ribbon(
  path: THREE.Vector3[],
  out: THREE.Vector3[],
  width: (u: number) => number,
  thickness: number,
): THREE.BufferGeometry {
  const n = path.length;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const tan = new THREE.Vector3();
  const side = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const p = path[i]!;
    tan.copy(path[Math.min(n - 1, i + 1)]!).sub(path[Math.max(0, i - 1)]!).normalize();
    const o = out[i]!;
    side.crossVectors(o, tan).normalize();
    const u = i / (n - 1);
    const w = width(u) / 2;
    const corners: [number, number][] = [
      [-w, thickness / 2],
      [w, thickness / 2],
      [w, -thickness / 2],
      [-w, -thickness / 2],
    ];
    for (const [a, b] of corners) {
      pos.push(p.x + side.x * a + o.x * b, p.y + side.y * a + o.y * b, p.z + side.z * a + o.z * b);
      uv.push(u * 14, a > 0 ? 1 : 0);
    }
    if (i < n - 1) {
      const k = i * 4;
      for (let f = 0; f < 4; f++) {
        const a = k + f;
        const b = k + ((f + 1) % 4);
        idx.push(a, a + 4, b, b, a + 4, b + 4);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function flatPath(curve: THREE.Curve<THREE.Vector3>, width: number, y: number, segs = 40): THREE.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const p = curve.getPoint(u);
    const t = curve.getTangent(u);
    const nx = -t.z;
    const nz = t.x;
    const l = Math.hypot(nx, nz) || 1;
    pos.push(p.x + (nx / l) * width * 0.5, y, p.z + (nz / l) * width * 0.5);
    pos.push(p.x - (nx / l) * width * 0.5, y, p.z - (nz / l) * width * 0.5);
    uv.push(0, u * 10, 1, u * 10);
    if (i < segs) {
      const k = i * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function ringSector(r0: number, r1: number, a0: number, a1: number, h: number, segs = 24): THREE.BufferGeometry {
  const pts: Pt[] = [];
  for (let i = 0; i <= segs; i++) {
    const a = a0 + ((a1 - a0) * i) / segs;
    pts.push([Math.cos(a) * r1, Math.sin(a) * r1]);
  }
  for (let i = segs; i >= 0; i--) {
    const a = a0 + ((a1 - a0) * i) / segs;
    pts.push([Math.cos(a) * r0, Math.sin(a) * r0]);
  }
  const g = slab(pts, h, Math.min(0.08, h / 3));
  g.translate(0, h, 0);
  return g;
}

export function skirt(pts: Pt[], y0: number, topFn: (x: number, z: number) => number): THREE.BufferGeometry {
  const n = pts.length;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= n; i++) {
    const p = pts[i % n]!;
    pos.push(p[0], y0, p[1], p[0], topFn(p[0], p[1]), p[1]);
    uv.push(i / 4, 0, i / 4, 1);
    if (i < n) {
      const k = i * 2;
      idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function strut(a: THREE.Vector3, b: THREE.Vector3, d: number): THREE.Matrix4 {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return new THREE.Matrix4().compose(new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5), q, new THREE.Vector3(d, len, d));
}
