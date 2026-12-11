import * as THREE from "three";

// Procedural source textures. Authored once on a canvas, mip-mapped and
// anisotropically filtered, so the GPU picks the right level by distance.

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function make(size: number, draw: (c: CanvasRenderingContext2D, s: number) => void, srgb = true, repeat = 1) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = size;
  const ctx = cv.getContext("2d")!;
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = 8;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function brushedTexture() {
  return make(
    512,
    (c, s) => {
      const r = rng(7);
      c.fillStyle = "#8a8a8a";
      c.fillRect(0, 0, s, s);
      for (let i = 0; i < 2600; i++) {
        const y = r() * s;
        const v = 95 + Math.floor(r() * 110);
        c.strokeStyle = `rgba(${v},${v},${v},${0.18 + r() * 0.3})`;
        c.lineWidth = 0.5 + r() * 1.2;
        c.beginPath();
        const x = r() * s;
        c.moveTo(x, y);
        c.lineTo(x + 80 + r() * 380, y);
        c.stroke();
      }
    },
    false,
    2,
  );
}

export function marbleTexture() {
  return make(1024, (c, s) => {
    const r = rng(21);
    c.fillStyle = "#f3f1ec";
    c.fillRect(0, 0, s, s);
    for (let i = 0; i < 46; i++) {
      let x = r() * s;
      let y = r() * s;
      c.strokeStyle = `rgba(${120 + r() * 50},${118 + r() * 45},${112 + r() * 40},${0.08 + r() * 0.22})`;
      c.lineWidth = 0.6 + r() * 2.4;
      c.beginPath();
      c.moveTo(x, y);
      const a0 = r() * Math.PI * 2;
      for (let k = 0; k < 40; k++) {
        const a = a0 + (r() - 0.5) * 1.6;
        x += Math.cos(a) * 26;
        y += Math.sin(a) * 26;
        c.lineTo(x, y);
      }
      c.stroke();
    }
    c.strokeStyle = "rgba(150,146,138,0.35)";
    c.lineWidth = 2;
    for (let i = 0; i <= 4; i++) {
      c.beginPath();
      c.moveTo((i * s) / 4, 0);
      c.lineTo((i * s) / 4, s);
      c.moveTo(0, (i * s) / 4);
      c.lineTo(s, (i * s) / 4);
      c.stroke();
    }
  });
}

export function woodTexture() {
  return make(1024, (c, s) => {
    const r = rng(33);
    c.fillStyle = "#b98a5a";
    c.fillRect(0, 0, s, s);
    for (let i = 0; i < 900; i++) {
      const y = r() * s;
      const d = r();
      c.strokeStyle = d > 0.5 ? `rgba(92,58,30,${0.05 + r() * 0.16})` : `rgba(226,186,140,${0.05 + r() * 0.14})`;
      c.lineWidth = 0.6 + r() * 2.2;
      c.beginPath();
      c.moveTo(0, y);
      c.bezierCurveTo(s * 0.3, y + (r() - 0.5) * 14, s * 0.7, y + (r() - 0.5) * 14, s, y + (r() - 0.5) * 6);
      c.stroke();
    }
    c.strokeStyle = "rgba(70,44,22,0.4)";
    c.lineWidth = 2;
    for (let i = 0; i <= 8; i++) {
      c.beginPath();
      c.moveTo(0, (i * s) / 8);
      c.lineTo(s, (i * s) / 8);
      c.stroke();
    }
  });
}

export function pavingTexture() {
  return make(1024, (c, s) => {
    const r = rng(5);
    c.fillStyle = "#e9ebee";
    c.fillRect(0, 0, s, s);
    const n = 8;
    const t = s / n;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const v = 226 + Math.floor(r() * 18);
        c.fillStyle = `rgb(${v},${v + 1},${v + 4})`;
        c.fillRect(i * t + 1.5, j * t + 1.5, t - 3, t - 3);
      }
    for (let i = 0; i < 9000; i++) {
      const v = r() > 0.5 ? 255 : 150;
      c.fillStyle = `rgba(${v},${v},${v},0.05)`;
      c.fillRect(r() * s, r() * s, 2, 2);
    }
  });
}

export function grassTexture() {
  return make(512, (c, s) => {
    const r = rng(11);
    c.fillStyle = "#5c9a43";
    c.fillRect(0, 0, s, s);
    for (let i = 0; i < 16000; i++) {
      const g = 110 + Math.floor(r() * 90);
      c.fillStyle = `rgba(${40 + r() * 60},${g},${30 + r() * 40},0.35)`;
      c.fillRect(r() * s, r() * s, 1.5, 3 + r() * 3);
    }
  });
}

export function fabricTexture() {
  return make(256, (c, s) => {
    c.fillStyle = "#ffffff";
    c.fillRect(0, 0, s, s);
    for (let i = 0; i < s; i += 4) {
      c.fillStyle = "rgba(0,0,0,0.07)";
      c.fillRect(i, 0, 2, s);
      c.fillRect(0, i, s, 2);
    }
  });
}

export function waterNormalish() {
  return make(
    512,
    (c, s) => {
      const r = rng(3);
      c.fillStyle = "#808080";
      c.fillRect(0, 0, s, s);
      for (let i = 0; i < 500; i++) {
        const x = r() * s;
        const y = r() * s;
        const rad = 8 + r() * 34;
        const g = c.createRadialGradient(x, y, 0, x, y, rad);
        const v = r() > 0.5 ? 255 : 0;
        g.addColorStop(0, `rgba(${v},${v},${v},0.16)`);
        g.addColorStop(1, `rgba(${v},${v},${v},0)`);
        c.fillStyle = g;
        c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
    },
    false,
    3,
  );
}

function logoMark(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
  c.save();
  c.translate(x, y);
  c.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    c.strokeStyle = ["#e8f6ff", "#7fd0ff", "#38a8f5"][i]!;
    c.lineWidth = r * 0.2;
    c.beginPath();
    c.arc(0, 0, r * (1 - i * 0.28), -Math.PI * 0.85 + i * 0.7, Math.PI * 0.55 + i * 0.7);
    c.stroke();
  }
  c.restore();
}

export function displayTexture() {
  const cv = document.createElement("canvas");
  cv.width = 2048;
  cv.height = 512;
  const c = cv.getContext("2d")!;
  const g = c.createLinearGradient(0, 0, 2048, 512);
  g.addColorStop(0, "#04162e");
  g.addColorStop(0.5, "#0a3566");
  g.addColorStop(1, "#04162e");
  c.fillStyle = g;
  c.fillRect(0, 0, 2048, 512);
  c.strokeStyle = "rgba(120,200,255,0.12)";
  for (let i = 0; i < 2048; i += 32) {
    c.beginPath();
    c.moveTo(i, 0);
    c.lineTo(i, 512);
    c.stroke();
  }
  logoMark(c, 700, 256, 120);
  c.fillStyle = "#f2fbff";
  c.font = "700 170px 'Sora', 'Inter', system-ui, sans-serif";
  c.textBaseline = "middle";
  c.fillText("FocusFlow", 870, 262);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Generic interface screen: title plus skeleton rows, no invented data. */
export function screenTexture(title: string, variant: "rows" | "bars" | "grid" | "map" = "rows") {
  const cv = document.createElement("canvas");
  cv.width = 512;
  cv.height = 320;
  const c = cv.getContext("2d")!;
  const g = c.createLinearGradient(0, 0, 0, 320);
  g.addColorStop(0, "#0b2a52");
  g.addColorStop(1, "#061a36");
  c.fillStyle = g;
  c.fillRect(0, 0, 512, 320);
  logoMark(c, 40, 40, 18);
  c.fillStyle = "#eaf7ff";
  c.font = "600 26px 'Inter', system-ui, sans-serif";
  c.textBaseline = "middle";
  c.fillText(title, 72, 42);
  c.fillStyle = "rgba(140,205,255,0.28)";
  if (variant === "rows") for (let i = 0; i < 5; i++) c.fillRect(32, 86 + i * 42, 448 - i * 46, 20);
  if (variant === "bars") for (let i = 0; i < 8; i++) c.fillRect(40 + i * 56, 280 - 30, 34, 14);
  if (variant === "grid") for (let i = 0; i < 8; i++) c.fillRect(32 + (i % 4) * 114, 86 + Math.floor(i / 4) * 104, 100, 88);
  if (variant === "map") {
    c.strokeStyle = "rgba(140,205,255,0.4)";
    c.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      const x = 80 + ((i * 97) % 360);
      const y = 110 + ((i * 61) % 160);
      c.beginPath();
      c.arc(x, y, 14, 0, Math.PI * 2);
      c.stroke();
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(256, 190);
      c.stroke();
    }
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
