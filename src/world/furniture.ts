import * as THREE from "three";
import type { MatKey } from "./materials";
import type { FloorKind } from "./data";

// Reusable furniture kit. Every piece is a list of parts (unit shape +
// material + transform); a whole floor is flattened into one instanced mesh
// per shape/material pair, so a furnished storey costs a handful of draw calls.

export type Shape = "box" | "cyl" | "sph" | "cone" | "cup";
export interface Part {
  shape: Shape;
  mat: MatKey;
  matrix: THREE.Matrix4;
  color?: string;
}
export interface Spot {
  key: string;
  pos: [number, number, number];
}

const _p = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _s = new THREE.Vector3();
const _e = new THREE.Euler();

export class Kit {
  parts: Part[] = [];
  spots: Spot[] = [];
  private ox = 0;
  private oz = 0;
  private rot = 0;

  at(x: number, z: number, rot = 0) {
    this.ox = x;
    this.oz = z;
    this.rot = rot;
    return this;
  }

  private add(shape: Shape, mat: MatKey, x: number, y: number, z: number, sx: number, sy: number, sz: number, ry = 0, color?: string, rx = 0, rz = 0) {
    const c = Math.cos(this.rot);
    const s = Math.sin(this.rot);
    _p.set(this.ox + x * c + z * s, y, this.oz - x * s + z * c);
    _e.set(rx, this.rot + ry, rz, "YXZ");
    _q.setFromEuler(_e);
    _s.set(sx, sy, sz);
    const part: Part = { shape, mat, matrix: new THREE.Matrix4().compose(_p, _q, _s) };
    if (color) part.color = color;
    this.parts.push(part);
  }
  /** box centred at x,y,z */
  box(mat: MatKey, x: number, y: number, z: number, sx: number, sy: number, sz: number, ry = 0, color?: string, rx = 0) {
    this.add("box", mat, x, y, z, sx, sy, sz, ry, color, rx);
  }
  /** upright cylinder: diameter d, height h, centred */
  cyl(mat: MatKey, x: number, y: number, z: number, d: number, h: number, color?: string) {
    this.add("cyl", mat, x, y, z, d, h, d, 0, color);
  }
  sph(mat: MatKey, x: number, y: number, z: number, sx: number, sy = sx, sz = sx) {
    this.add("sph", mat, x, y, z, sx, sy, sz);
  }
  cone(mat: MatKey, x: number, y: number, z: number, d: number, h: number) {
    this.add("cone", mat, x, y, z, d, h, d);
  }
  cup(mat: MatKey, x: number, y: number, z: number, d: number, h: number) {
    this.add("cup", mat, x, y, z, d, h, d);
  }
  spot(key: string, x: number, y: number, z: number) {
    const c = Math.cos(this.rot);
    const s = Math.sin(this.rot);
    this.spots.push({ key, pos: [this.ox + x * c + z * s, y, this.oz - x * s + z * c] });
  }

  // ---- pieces (origin on the floor, facing +z) ----

  chair(x = 0, z = 0, ry = 0, mat: MatKey = "fabricBlue") {
    const c = Math.cos(ry);
    const s = Math.sin(ry);
    const L = (lx: number, lz: number): [number, number] => [x + lx * c + lz * s, z - lx * s + lz * c];
    this.cyl("steel", x, 0.03, z, 0.56, 0.05);
    this.cyl("steel", x, 0.24, z, 0.07, 0.4);
    this.box(mat, x, 0.48, z, 0.52, 0.1, 0.52, ry);
    const [bx, bz] = L(0, -0.26);
    this.box(mat, bx, 0.86, bz, 0.5, 0.62, 0.09, ry, undefined, -0.12);
    const [ax, az] = L(0.29, -0.02);
    const [cx, cz] = L(-0.29, -0.02);
    this.box("dark", ax, 0.68, az, 0.05, 0.04, 0.34, ry);
    this.box("dark", cx, 0.68, cz, 0.05, 0.04, 0.34, ry);
  }

  monitor(x: number, y: number, z: number, ry = 0, screen: MatKey = "screen", w = 0.62) {
    const c = Math.cos(ry);
    const s = Math.sin(ry);
    this.cyl("dark", x, y + 0.012, z, 0.24, 0.024);
    this.box("dark", x, y + 0.14, z, 0.04, 0.26, 0.04, ry);
    this.box("dark", x + 0.03 * s, y + 0.38, z + 0.03 * c, w, 0.38, 0.03, ry);
    this.box(screen, x + 0.047 * s, y + 0.38, z + 0.047 * c, w - 0.04, 0.34, 0.006, ry);
  }

  desk(x = 0, z = 0, ry = 0, w = 1.7, screen: MatKey = "screen", twin = false) {
    const c = Math.cos(ry);
    const s = Math.sin(ry);
    const L = (lx: number, lz: number): [number, number] => [x + lx * c + lz * s, z - lx * s + lz * c];
    this.box("wood", x, 0.74, z, w, 0.05, 0.8, ry);
    for (const sx of [-1, 1]) {
      const [lx, lz] = L(sx * (w / 2 - 0.06), 0);
      this.box("steel", lx, 0.36, lz, 0.05, 0.72, 0.7, ry);
    }
    const [px, pz] = L(0, -0.3);
    this.box("white", px, 0.5, pz, w - 0.2, 0.36, 0.03, ry);
    if (twin) {
      const [m1x, m1z] = L(-0.34, -0.16);
      const [m2x, m2z] = L(0.34, -0.16);
      this.monitor(m1x, 0.765, m1z, ry + 0.16, screen);
      this.monitor(m2x, 0.765, m2z, ry - 0.16, screen);
    } else {
      const [mx, mz] = L(0, -0.16);
      this.monitor(mx, 0.765, mz, ry, screen);
    }
    const [kx, kz] = L(0, 0.14);
    this.box("dark", kx, 0.775, kz, 0.44, 0.02, 0.14, ry);
    const [ox, oz] = L(0.34, 0.16);
    this.box("white", ox, 0.777, oz, 0.07, 0.025, 0.11, ry);
    const [cx, cz] = L(0, 0.72);
    this.chair(cx, cz, ry + Math.PI);
  }

  sofa(x = 0, z = 0, ry = 0, w = 2.4, mat: MatKey = "fabric") {
    const c = Math.cos(ry);
    const s = Math.sin(ry);
    const L = (lx: number, lz: number): [number, number] => [x + lx * c + lz * s, z - lx * s + lz * c];
    this.box("dark", x, 0.08, z, w - 0.1, 0.1, 0.86, ry);
    this.box(mat, x, 0.3, z, w, 0.3, 0.95, ry);
    const [bx, bz] = L(0, -0.38);
    this.box(mat, bx, 0.66, bz, w, 0.5, 0.22, ry);
    for (const sx of [-1, 1]) {
      const [ax, az] = L(sx * (w / 2 - 0.11), 0);
      this.box(mat, ax, 0.52, az, 0.22, 0.28, 0.95, ry);
    }
    const n = Math.max(2, Math.round(w / 0.9));
    for (let i = 0; i < n; i++) {
      const lx = -w / 2 + 0.28 + ((w - 0.56) * (i + 0.5)) / n - (w - 0.56) / 2 + (w - 0.56) / 2 - 0.0;
      const [qx, qz] = L(lx - 0.0, 0.08);
      this.box(mat, qx, 0.5, qz, (w - 0.56) / n - 0.04, 0.14, 0.62, ry);
    }
  }

  coffeeTable(x = 0, z = 0, d = 1.1) {
    this.cyl("marble", x, 0.4, z, d, 0.05);
    this.cyl("gold", x, 0.2, z, 0.08, 0.38);
    this.cyl("gold", x, 0.02, z, d * 0.55, 0.03);
  }

  plant(x = 0, z = 0, h = 1.6) {
    this.cup("pot", x, 0.28, z, 0.56, 0.56);
    this.cyl("trunk", x, 0.75, z, 0.06, 0.5);
    this.sph("foliage", x, h * 0.72, z, 0.95, h * 0.62, 0.95);
    this.sph("foliageLight", x + 0.22, h * 0.86, z + 0.12, 0.6, h * 0.36, 0.6);
    this.sph("foliageLight", x - 0.2, h * 0.6, z - 0.18, 0.55, h * 0.3, 0.55);
  }

  bookshelf(x = 0, z = 0, ry = 0, w = 2.6, h = 2.4, seed = 1) {
    const c = Math.cos(ry);
    const s = Math.sin(ry);
    const L = (lx: number, lz: number): [number, number] => [x + lx * c + lz * s, z - lx * s + lz * c];
    this.box("woodDark", x, h / 2, z, w, h, 0.05, ry);
    const [fx, fz] = L(0, 0.17);
    for (const sx of [-1, 1]) {
      const [ex, ez] = L(sx * (w / 2), 0.17);
      this.box("woodDark", ex, h / 2, ez, 0.05, h, 0.38, ry);
    }
    const shelves = 5;
    const palette = ["#b0413e", "#2f5d8a", "#e0b04a", "#3d7a5a", "#e8e2d4", "#6b4a8a", "#d97a3a", "#27384f"];
    let r = seed * 9301 + 49297;
    const rand = () => {
      r = (r * 233280 + 49297) % 233281;
      return r / 233281;
    };
    for (let k = 0; k <= shelves; k++) {
      const y = 0.06 + (k * (h - 0.1)) / shelves;
      this.box("woodDark", fx, y, fz, w, 0.04, 0.36, ry);
      if (k === shelves) break;
      let bx = -w / 2 + 0.1;
      while (bx < w / 2 - 0.14) {
        const bw = 0.05 + rand() * 0.06;
        const bh = 0.26 + rand() * 0.12;
        if (rand() > 0.12) {
          const [px, pz] = L(bx + bw / 2, 0.16);
          this.box("book", px, y + 0.02 + bh / 2, pz, bw, bh, 0.24, ry, palette[Math.floor(rand() * palette.length)]);
        }
        bx += bw + 0.012;
      }
    }
  }

  /** Curved reception desk built from an arc of segments, with a lit front. */
  receptionDesk(x = 0, z = 0, ry = 0, radius = 4.2, arc = 1.5) {
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a = -arc / 2 + (arc * (i + 0.5)) / n;
      const lx = Math.sin(a) * radius;
      const lz = Math.cos(a) * radius - radius;
      const c = Math.cos(ry);
      const s = Math.sin(ry);
      const px = x + lx * c + lz * s;
      const pz = z - lx * s + lz * c;
      const seg = (arc * radius) / n + 0.04;
      this.box("whiteGloss", px, 0.55, pz, seg, 1.1, 0.7, ry + a);
      this.box("marble", px, 1.13, pz, seg + 0.02, 0.06, 0.86, ry + a);
      const fx = x + Math.sin(a) * (radius + 0.36) * c + (Math.cos(a) * (radius + 0.36) - radius) * s;
      const fz = z - Math.sin(a) * (radius + 0.36) * s + (Math.cos(a) * (radius + 0.36) - radius) * c;
      this.box("led", fx, 0.12, fz, seg, 0.05, 0.03, ry + a);
      if (i >= 4 && i <= 9) this.box("display", fx, 0.66, fz, seg, 0.5, 0.02, ry + a);
    }
  }

  roundTable(x = 0, z = 0, d = 2.6, seats = 6, top: MatKey = "wood") {
    this.cyl(top, x, 0.74, z, d, 0.06);
    this.cyl("steel", x, 0.37, z, 0.18, 0.72);
    this.cyl("steel", x, 0.02, z, d * 0.5, 0.04);
    for (let i = 0; i < seats; i++) {
      const a = (i / seats) * Math.PI * 2;
      this.chair(x + Math.sin(a) * (d / 2 + 0.5), z + Math.cos(a) * (d / 2 + 0.5), a + Math.PI);
    }
  }

  longTable(x = 0, z = 0, ry = 0, len = 6, seatsPerSide = 5) {
    const c = Math.cos(ry);
    const s = Math.sin(ry);
    const L = (lx: number, lz: number): [number, number] => [x + lx * c + lz * s, z - lx * s + lz * c];
    this.box("woodDark", x, 0.74, z, len, 0.07, 1.5, ry);
    for (const sx of [-1, 1]) {
      const [lx, lz] = L(sx * (len / 2 - 0.7), 0);
      this.box("steel", lx, 0.36, lz, 0.12, 0.72, 1.0, ry);
    }
    for (let i = 0; i < seatsPerSide; i++) {
      const lx = -len / 2 + 0.6 + (i * (len - 1.2)) / Math.max(1, seatsPerSide - 1);
      const [ax, az] = L(lx, 1.25);
      const [bx, bz] = L(lx, -1.25);
      this.chair(ax, az, ry + Math.PI, "leather");
      this.chair(bx, bz, ry, "leather");
    }
  }

  trophy(x: number, y: number, z: number, mat: MatKey = "trophyGold", sc = 1) {
    this.box("dark", x, y + 0.05 * sc, z, 0.2 * sc, 0.1 * sc, 0.2 * sc);
    this.cyl(mat, x, y + 0.2 * sc, z, 0.05 * sc, 0.2 * sc);
    this.cup(mat, x, y + 0.42 * sc, z, 0.26 * sc, 0.26 * sc);
    this.box(mat, x, y + 0.44 * sc, z, 0.4 * sc, 0.03 * sc, 0.03 * sc);
  }

  trophyCabinet(x = 0, z = 0, ry = 0, seed = 0) {
    const c = Math.cos(ry);
    const s = Math.sin(ry);
    const L = (lx: number, lz: number): [number, number] => [x + lx * c + lz * s, z - lx * s + lz * c];
    this.box("whiteGloss", x, 0.45, z, 1.9, 0.9, 0.7, ry);
    this.box("led", x, 0.92, z, 1.8, 0.03, 0.6, ry);
    this.box("glassIn", x, 1.75, z, 1.86, 1.6, 0.66, ry);
    this.box("whiteGloss", x, 2.58, z, 1.9, 0.08, 0.7, ry);
    this.box("warm", x, 2.52, z, 1.5, 0.03, 0.3, ry);
    for (let i = 0; i < 3; i++) {
      const [tx, tz] = L(-0.6 + i * 0.6, 0);
      this.trophy(tx, 0.94, tz, (i + seed) % 2 === 0 ? "trophyGold" : "trophySilver", 1 + ((i + seed) % 3) * 0.25);
    }
  }

  frame(x: number, y: number, z: number, ry = 0, w = 0.7, h = 0.9) {
    const c = Math.cos(ry);
    const s = Math.sin(ry);
    this.box("gold", x, y, z, w, h, 0.04, ry);
    this.box("paper", x + 0.025 * s, y, z + 0.025 * c, w - 0.1, h - 0.1, 0.01, ry);
  }

  /** Free-standing display wall with framed certificates on the front. */
  certificateWall(x = 0, z = 0, ry = 0, w = 5) {
    const c = Math.cos(ry);
    const s = Math.sin(ry);
    this.box("white", x, 1.5, z, w, 3, 0.16, ry);
    this.box("warm", x + 0.1 * s, 2.96, z + 0.1 * c, w - 0.4, 0.04, 0.1, ry);
    const n = Math.floor(w / 1.0);
    for (let i = 0; i < n; i++) {
      const lx = -w / 2 + 0.6 + (i * (w - 1.2)) / Math.max(1, n - 1);
      this.frame(x + lx * c + 0.1 * s, 1.7, z - lx * s + 0.1 * c, ry);
    }
  }

  screenWall(x = 0, z = 0, ry = 0, w = 4.4, h = 2.4, screen: MatKey = "screenBars") {
    const c = Math.cos(ry);
    const s = Math.sin(ry);
    this.box("dark", x, h / 2 + 0.5, z, w + 0.16, h + 0.16, 0.12, ry);
    this.box(screen, x + 0.07 * s, h / 2 + 0.5, z + 0.07 * c, w, h, 0.01, ry);
    this.box("steel", x, 0.25, z, w * 0.5, 0.5, 0.2, ry);
  }

  stand(x = 0, z = 0, ry = 0, screen: MatKey = "screenGrid") {
    const c = Math.cos(ry);
    const s = Math.sin(ry);
    this.cyl("whiteGloss", x, 0.06, z, 2.2, 0.12);
    this.cyl("led", x, 0.125, z, 2.0, 0.012);
    this.box("whiteGloss", x - 0.25 * s, 1.3, z - 0.25 * c, 1.7, 2.4, 0.1, ry);
    this.box(screen, x - 0.19 * s, 1.5, z - 0.19 * c, 1.5, 1.0, 0.01, ry);
    this.cyl("whiteGloss", x + 0.45 * s, 0.6, z + 0.45 * c, 0.5, 1.0);
    this.box("dark", x + 0.45 * s, 1.13, z + 0.45 * c, 0.34, 0.02, 0.24, ry, undefined, -0.3);
  }

  kiosk(x = 0, z = 0, ry = 0) {
    const c = Math.cos(ry);
    const s = Math.sin(ry);
    this.box("steel", x, 0.04, z, 0.9, 0.08, 0.5, ry);
    this.box("dark", x, 1.05, z, 0.8, 2.0, 0.12, ry);
    this.box("screen", x + 0.065 * s, 1.2, z + 0.065 * c, 0.68, 1.4, 0.01, ry);
  }

  partition(x = 0, z = 0, ry = 0, w = 4, h = 2.8) {
    this.box("glassIn", x, h / 2, z, w, h, 0.04, ry);
    this.box("steel", x, h, z, w, 0.05, 0.07, ry);
    this.box("steel", x, 0.03, z, w, 0.05, 0.07, ry);
  }

  pendant(x: number, z: number, d = 2.4, y = 3.7) {
    this.cyl("warm", x, y, z, d, 0.06);
    this.cyl("steel", x, y + 0.05, z, d + 0.08, 0.05);
    this.cyl("steel", x, y + 0.6, z, 0.03, 1.1);
  }

  rug(x: number, z: number, w: number, d: number, ry = 0) {
    this.box("carpet", x, 0.012, z, w, 0.02, d, ry);
  }

  tripodCamera(x = 0, z = 0, ry = 0) {
    const c = Math.cos(ry);
    const s = Math.sin(ry);
    this.cyl("dark", x, 0.75, z, 0.05, 1.5);
    this.cyl("dark", x, 0.03, z, 0.9, 0.04);
    this.box("dark", x, 1.6, z, 0.26, 0.24, 0.42, ry);
    this.cyl("steel", x + 0.3 * s, 1.6, z + 0.3 * c, 0.16, 0.16);
  }

  softbox(x = 0, z = 0, ry = 0) {
    const c = Math.cos(ry);
    const s = Math.sin(ry);
    this.cyl("dark", x, 1.0, z, 0.04, 2.0);
    this.cyl("dark", x, 0.03, z, 0.8, 0.04);
    this.box("dark", x, 2.1, z, 1.0, 1.0, 0.25, ry);
    this.box("warm", x + 0.13 * s, 2.1, z + 0.13 * c, 0.9, 0.9, 0.02, ry);
  }

  /** Service core every floor shares: lift lobby wall with a warm light slot. */
  core(hz: number) {
    this.box("white", 0, 1.9, -hz + 1.6, 7, 3.8, 2.2);
    this.box("steel", -1.4, 1.2, -hz + 2.72, 1.3, 2.3, 0.04);
    this.box("steel", 1.4, 1.2, -hz + 2.72, 1.3, 2.3, 0.04);
    this.box("warm", 0, 2.7, -hz + 2.72, 6.2, 0.1, 0.03);
  }
}

/** Furnish one storey. hx/hz are the usable half extents in metres. */
export function layout(kind: FloorKind, hx: number, hz: number): { parts: Part[]; spots: Spot[] } {
  const k = new Kit();
  const X = hx - 2.2;
  const Z = hz - 2.2;
  k.core(hz);
  for (const sx of [-0.55, 0, 0.55]) for (const sz of [-0.15, 0.5]) k.pendant(sx * hx, sz * hz, kind === "reception" ? 3 : 2.2);
  k.plant(-X, Z);
  k.plant(X, Z);

  switch (kind) {
    case "reception": {
      k.receptionDesk(0, -1.5, 0, 4.4, 1.5);
      k.chair(-1.1, -3.4, 0);
      k.chair(1.1, -3.4, 0);
      k.spot("desk", 0, 1.9, -1.6);
      k.rug(-X * 0.6, Z * 0.35, 6.5, 5);
      k.sofa(-X * 0.6, Z * 0.35 - 1.9, 0, 3);
      k.sofa(-X * 0.6 - 2.6, Z * 0.35 + 0.3, Math.PI / 2, 2.2);
      k.coffeeTable(-X * 0.6, Z * 0.35 + 0.2);
      k.rug(X * 0.6, Z * 0.35, 6.5, 5);
      k.sofa(X * 0.6, Z * 0.35 - 1.9, 0, 3);
      k.sofa(X * 0.6 + 2.6, Z * 0.35 + 0.3, -Math.PI / 2, 2.2);
      k.coffeeTable(X * 0.6, Z * 0.35 + 0.2);
      k.kiosk(-4.2, Z - 1.2, 0);
      k.kiosk(4.2, Z - 1.2, 0);
      k.spot("kiosk", 4.2, 2.5, Z - 1.2);
      k.screenWall(-X + 0.2, -Z * 0.3, Math.PI / 2, 4, 2.2, "screen");
      k.screenWall(X - 0.2, -Z * 0.3, -Math.PI / 2, 4, 2.2, "screenBars");
      k.plant(-X, -Z * 0.75);
      k.plant(X, -Z * 0.75);
      break;
    }
    case "library": {
      const cols = Math.max(2, Math.floor((X * 2 - 8) / 2.6));
      for (let r = 0; r < 2; r++)
        for (let c = 0; c < cols; c++) {
          const x = -((cols - 1) * 2.6) / 2 + c * 2.6;
          k.desk(x, -1.5 + r * 3.6, 0, 1.9);
        }
      k.spot("computer", 0, 1.9, -1.5);
      for (let i = 0; i < 3; i++) {
        k.bookshelf(-X + 0.3, -Z * 0.6 + i * 3.1, Math.PI / 2, 2.8, 2.5, i + 1);
        k.bookshelf(X - 0.3, -Z * 0.6 + i * 3.1, -Math.PI / 2, 2.8, 2.5, i + 7);
      }
      k.spot("bookshelf", -X + 0.6, 3.1, -Z * 0.6 + 3.1);
      k.roundTable(-X * 0.5, Z - 2.4, 2.2, 5);
      k.roundTable(X * 0.5, Z - 2.4, 2.2, 5);
      k.spot("studydesk", X * 0.5, 1.6, Z - 2.4);
      k.partition(0, Z - 4.6, 0, Math.min(8, X));
      break;
    }
    case "gallery": {
      const n = Math.max(3, Math.floor((X * 2) / 4.2));
      for (let i = 0; i < n; i++) {
        const x = -X + 1.6 + (i * (X * 2 - 3.2)) / (n - 1);
        k.trophyCabinet(x, -Z * 0.15, 0, i);
      }
      k.spot("trophy", 0, 3.1, -Z * 0.15);
      k.certificateWall(-X * 0.5, Z * 0.55, 0, 6);
      k.certificateWall(X * 0.5, Z * 0.55, 0, 6);
      k.spot("certificate", -X * 0.5, 3.4, Z * 0.55);
      k.screenWall(-X + 0.2, -Z * 0.5, Math.PI / 2, 4.6, 2.2, "screen");
      k.sofa(0, Z - 1.4, Math.PI, 3, "leather");
      k.sofa(-X + 1.4, Z * 0.2, Math.PI / 2, 2.4, "leather");
      k.sofa(X - 1.4, Z * 0.2, -Math.PI / 2, 2.4, "leather");
      k.rug(0, Z - 2.6, 6, 3.4);
      break;
    }
    case "expo": {
      const n = Math.max(3, Math.floor((X * 2) / 5));
      for (let i = 0; i < n; i++) {
        const x = -X + 2 + (i * (X * 2 - 4)) / (n - 1);
        k.stand(x, -Z * 0.1, 0, i % 2 ? "screenMap" : "screenGrid");
        k.stand(x, Z * 0.6, 0, i % 2 ? "screenGrid" : "screenBars");
      }
      k.spot("stand", 0, 3.0, -Z * 0.1);
      k.screenWall(-X + 0.2, -Z * 0.2, Math.PI / 2, 5, 2.4, "screenMap");
      k.spot("skills", -X + 0.6, 3.5, -Z * 0.2);
      k.screenWall(X - 0.2, -Z * 0.2, -Math.PI / 2, 5, 2.4, "screenGrid");
      k.desk(-X * 0.45, -Z * 0.62, 0, 1.8, "screen", true);
      k.desk(X * 0.45, -Z * 0.62, 0, 1.8, "screen", true);
      k.partition(-X * 0.5, Z * 0.25, 0, 5);
      k.partition(X * 0.5, Z * 0.25, 0, 5);
      break;
    }
    case "analytics": {
      k.screenWall(-X * 0.42, -Z * 0.25, 0, Math.min(9, X * 0.8), 2.8, "screenBars");
      k.screenWall(X * 0.42, -Z * 0.25, 0, Math.min(9, X * 0.8), 2.8, "screen");
      k.spot("leaderboard", -X * 0.42, 3.9, -Z * 0.25);
      k.spot("charts", X * 0.42, 3.9, -Z * 0.25);
      k.rug(-X * 0.42, Z * 0.35, 7, 4.6);
      k.sofa(-X * 0.42, Z * 0.35 + 1.6, Math.PI, 3.2);
      k.sofa(-X * 0.42 - 2.9, Z * 0.35 - 0.2, Math.PI / 2, 2.2);
      k.coffeeTable(-X * 0.42, Z * 0.35 - 0.2, 1.3);
      k.rug(X * 0.42, Z * 0.35, 7, 4.6);
      k.sofa(X * 0.42, Z * 0.35 + 1.6, Math.PI, 3.2);
      k.sofa(X * 0.42 + 2.9, Z * 0.35 - 0.2, -Math.PI / 2, 2.2);
      k.coffeeTable(X * 0.42, Z * 0.35 - 0.2, 1.3);
      k.screenWall(-X + 0.2, Z * 0.1, Math.PI / 2, 3.6, 2, "screenMap");
      k.screenWall(X - 0.2, Z * 0.1, -Math.PI / 2, 3.6, 2, "screenGrid");
      for (const x of [-X * 0.85, 0, X * 0.85]) k.plant(x, Z - 0.4, 2);
      break;
    }
    case "office": {
      const cols = Math.max(2, Math.floor((X * 2 - 6) / 3.6));
      for (let r = 0; r < 2; r++)
        for (let c = 0; c < cols; c++) {
          const x = -((cols - 1) * 3.6) / 2 + c * 3.6;
          k.desk(x - 0.9, -2 + r * 4.4, 0, 1.7);
          k.desk(x + 0.9, -2 + r * 4.4 - 0.0, 0, 1.7);
        }
      k.spot("office", 0, 1.9, -2);
      k.partition(-X + 3, -Z * 0.5, Math.PI / 2, 5);
      k.partition(X - 3, -Z * 0.5, Math.PI / 2, 5);
      k.roundTable(-X + 2.4, Z - 2.6, 1.8, 4);
      k.roundTable(X - 2.4, Z - 2.6, 1.8, 4);
      k.bookshelf(-X + 0.3, -Z * 0.5, Math.PI / 2, 2.6, 2.2, 3);
      k.bookshelf(X - 0.3, -Z * 0.5, -Math.PI / 2, 2.6, 2.2, 5);
      break;
    }
    case "interview": {
      const n = Math.max(2, Math.floor((X * 2) / 7));
      for (let i = 0; i < n; i++) {
        const x = -X + 3.5 + (i * (X * 2 - 7)) / Math.max(1, n - 1);
        k.partition(x - 3, -Z * 0.1, Math.PI / 2, 6);
        k.partition(x + 3, -Z * 0.1, Math.PI / 2, 6);
        k.partition(x, -Z * 0.1 + 3, 0, 6);
        k.roundTable(x, -Z * 0.1, 1.6, 3, "marble");
        k.screenWall(x, -Z * 0.1 - 2.9, 0, 2.4, 1.3, "screen");
      }
      k.spot("office", -X + 3.5, 2.2, -Z * 0.1);
      k.sofa(-X * 0.4, Z - 1.6, Math.PI, 3);
      k.sofa(X * 0.4, Z - 1.6, Math.PI, 3);
      k.coffeeTable(0, Z - 2.2);
      break;
    }
    case "studio": {
      for (const sx of [-1, 1]) {
        const x = sx * X * 0.5;
        k.box("white", x, 1.6, -Z * 0.45, 7, 3.2, 0.2);
        k.box("white", x, 0.02, -Z * 0.45 + 2.2, 7, 0.04, 4.4);
        k.sofa(x, -Z * 0.45 + 1.2, 0, 2.4, "fabricBlue");
        k.tripodCamera(x, -Z * 0.45 + 5.2, Math.PI);
        k.softbox(x - 3, -Z * 0.45 + 4.2, Math.PI * 0.8);
        k.softbox(x + 3, -Z * 0.45 + 4.2, -Math.PI * 0.8);
      }
      k.spot("camera", -X * 0.5, 2.4, -Z * 0.45 + 5.2);
      k.desk(0, Z - 2.4, Math.PI, 2, "screenGrid", true);
      k.partition(0, 0, Math.PI / 2, 8);
      break;
    }
    case "editing": {
      const cols = Math.max(2, Math.floor((X * 2 - 4) / 3.2));
      for (let r = 0; r < 2; r++)
        for (let c = 0; c < cols; c++) {
          const x = -((cols - 1) * 3.2) / 2 + c * 3.2;
          k.desk(x, -2 + r * 4.2, 0, 2.2, "screenGrid", true);
        }
      k.spot("editdesk", 0, 1.9, -2);
      k.screenWall(-X + 0.2, 0, Math.PI / 2, 5, 2.6, "screenGrid");
      k.screenWall(X - 0.2, 0, -Math.PI / 2, 5, 2.6, "screen");
      k.sofa(0, Z - 1.4, Math.PI, 3.4, "fabricBlue");
      break;
    }
    case "lounge": {
      for (const [sx, sz] of [
        [-0.55, -0.1],
        [0.55, -0.1],
        [0, 0.5],
      ] as const) {
        const x = sx * X;
        const z = sz * Z;
        k.rug(x, z, 6.4, 5.2);
        k.sofa(x, z - 2, 0, 3);
        k.sofa(x, z + 2, Math.PI, 3);
        k.sofa(x - 2.8, z, Math.PI / 2, 2);
        k.coffeeTable(x, z, 1.3);
      }
      k.spot("sofa", 0, 1.8, 0.5 * Z);
      k.bookshelf(-X + 0.3, Z * 0.5, Math.PI / 2, 2.6, 2.2, 2);
      k.screenWall(X - 0.2, Z * 0.5, -Math.PI / 2, 3.6, 2, "screen");
      for (const x of [-X * 0.3, X * 0.3]) k.plant(x, -Z * 0.75, 2.1);
      break;
    }
    case "conference": {
      k.longTable(0, 0.5, 0, Math.min(10, X * 1.2), 6);
      k.spot("table", 0, 1.7, 0.5);
      k.screenWall(-X + 0.2, 0.5, Math.PI / 2, 5, 2.6, "screenBars");
      k.screenWall(X - 0.2, 0.5, -Math.PI / 2, 5, 2.6, "screen");
      k.roundTable(-X * 0.6, Z - 2.4, 1.8, 4);
      k.roundTable(X * 0.6, Z - 2.4, 1.8, 4);
      k.partition(-X * 0.6, Z - 5, 0, 5);
      k.partition(X * 0.6, Z - 5, 0, 5);
      break;
    }
  }
  return { parts: k.parts, spots: k.spots };
}
