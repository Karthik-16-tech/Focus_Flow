import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, Lightformer, ContactShadows, RoundedBox, Html, Edges } from "@react-three/drei";
import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";

export type Bldg = {
  title: string; sub: string; floors: number; color: string; icon: string;
  pos: [number, number]; size: [number, number];
};

const FH = 0.62; // floor height
const BASE = 0.14; // top of plinth
const LEVELS = 5;

/* ---------- shared materials ---------- */
const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
const MAT = {
  marble: std({ color: "#f7f5f0", roughness: 0.22, metalness: 0.02 }),
  ivory: std({ color: "#ebe3d4", roughness: 0.5 }),
  alu: std({ color: "#cbb994", roughness: 0.28, metalness: 0.75 }),
  silver: std({ color: "#c9ccd1", roughness: 0.3, metalness: 0.8 }),
  glass: std({ color: "#d6ecf5", roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.22, depthWrite: false }),
  oak: std({ color: "#b8865a", roughness: 0.55 }),
  darkOak: std({ color: "#7a5434", roughness: 0.6 }),
  fabric: std({ color: "#e9dcc6", roughness: 0.9 }),
  chair: std({ color: "#3b3f46", roughness: 0.6 }),
  light: std({ color: "#ffd9a0", emissive: "#ffb86b", emissiveIntensity: 2.2, toneMapped: false }),
  screen: std({ color: "#1e293b", emissive: "#60a5fa", emissiveIntensity: 0.9 }),
  leaf: std({ color: "#4e8a3a", roughness: 0.8, flatShading: true }),
  leaf2: std({ color: "#6aa548", roughness: 0.8, flatShading: true }),
  trunk: std({ color: "#6b4a2f", roughness: 0.9 }),
  soil: std({ color: "#5b4636", roughness: 1 }),
  grass: std({ color: "#9cc27a", roughness: 1 }),
  paving: std({ color: "#e9e4da", roughness: 0.7 }),
  road: std({ color: "#5d636c", roughness: 0.85 }),
  stripe: std({ color: "#ffffff", roughness: 0.6 }),
  water: std({ color: "#bfe8ff", emissive: "#60c5ff", emissiveIntensity: 0.9, transparent: true, opacity: 0.75, toneMapped: false }),
  pool: std({ color: "#3ba7e8", emissive: "#2b8fe0", emissiveIntensity: 0.7, roughness: 0.1 }),
  lamp: std({ color: "#fff3d6", emissive: "#ffcf80", emissiveIntensity: 3, toneMapped: false }),
};
type MatKey = keyof typeof MAT;
const WIRE_MAT = new THREE.MeshBasicMaterial({ color: "#3b82f6", transparent: true, opacity: 0.04, depthWrite: false });

const WireCtx = createContext(false);

function M({ p = [0, 0, 0], r, m, mat, cast, children, s }: {
  p?: [number, number, number]; r?: [number, number, number] | undefined; m?: MatKey | undefined; mat?: THREE.Material | undefined; cast?: boolean | undefined; children: ReactNode; s?: number | [number, number, number] | undefined;
}) {
  const wire = useContext(WireCtx);
  return (
    <mesh position={p} rotation={r ?? [0, 0, 0]} scale={s ?? 1} castShadow={!!cast && !wire} receiveShadow={!wire} material={wire ? WIRE_MAT : mat ?? MAT[m ?? "marble"]}>
      {children}
      {wire && <Edges color="#5b8cff" threshold={20} />}
    </mesh>
  );
}
const B = ({ a, ...rest }: { a: [number, number, number] } & Omit<Parameters<typeof M>[0], "children">) => (
  <M {...rest}><boxGeometry args={a} /></M>
);

const lin = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));

/* ---------- construction animation ---------- */
function Rise({ delay, children, from = 0.9 }: { delay: number; children: ReactNode; from?: number }) {
  const ref = useRef<THREE.Group>(null);
  const t0 = useRef(-1);
  const done = useRef(false);
  useFrame(({ clock }) => {
    const g = ref.current; if (!g || done.current) return;
    if (t0.current < 0) t0.current = clock.elapsedTime;
    const k = Math.min(Math.max((clock.elapsedTime - t0.current - delay) / 0.7, 0), 1);
    const e = 1 - Math.pow(1 - k, 3);
    g.visible = k > 0;
    g.scale.setScalar(Math.max(e, 0.0001));
    g.position.y = (1 - e) * from;
    if (k >= 1) done.current = true;
  });
  return <group ref={ref} visible={false}>{children}</group>;
}

/* ---------- textures ---------- */
function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function useLogoTex(icon: string, color: string) {
  return useMemo(() => canvasTex(256, 320, (g) => {
    const grd = g.createLinearGradient(0, 0, 256, 320);
    grd.addColorStop(0, color); grd.addColorStop(1, "#1e1b4b");
    g.fillStyle = grd; g.fillRect(0, 0, 256, 320);
    const rg = g.createRadialGradient(128, 160, 10, 128, 160, 150);
    rg.addColorStop(0, "rgba(255,255,255,0.35)"); rg.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = rg; g.fillRect(0, 0, 256, 320);
    g.fillStyle = "#fff"; g.font = "bold 120px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.shadowColor = "#fff"; g.shadowBlur = 20;
    g.fillText(icon, 128, 165);
  }), [icon, color]);
}
function useNameTex(name: string) {
  return useMemo(() => canvasTex(512, 64, (g) => {
    g.fillStyle = "#3b3f46"; g.fillRect(0, 0, 512, 64);
    g.fillStyle = "#f5ecd8"; g.font = "600 38px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(name.toUpperCase().split("").join(" "), 256, 34);
  }), [name]);
}
function useLedTex(seed: number) {
  return useMemo(() => canvasTex(256, 512, (g) => {
    const grd = g.createLinearGradient(0, 0, 0, 512);
    grd.addColorStop(0, ["#4338ca", "#7c3aed", "#2563eb", "#db2777"][seed % 4]!);
    grd.addColorStop(0.6, "#a855f7"); grd.addColorStop(1, "#f0abfc");
    g.fillStyle = grd; g.fillRect(0, 0, 256, 512);
    g.fillStyle = "rgba(255,255,255,0.85)";
    g.beginPath(); g.moveTo(0, 400); g.lineTo(90, 270); g.lineTo(140, 330); g.lineTo(200, 240); g.lineTo(256, 320); g.lineTo(256, 512); g.lineTo(0, 512); g.fill();
    g.fillStyle = "#312e81"; g.globalAlpha = 0.5;
    g.beginPath(); g.moveTo(0, 450); g.lineTo(120, 360); g.lineTo(256, 440); g.lineTo(256, 512); g.lineTo(0, 512); g.fill();
    g.globalAlpha = 1; g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle";
    g.shadowColor = "#fff"; g.shadowBlur = 18;
    g.font = "bold 90px sans-serif"; g.fillText("✦", 128, 120);
    g.font = "bold 46px sans-serif"; g.fillText("FOCUS", 128, 420); g.fillText("FLOW", 128, 468);
  }), [seed]);
}

/* ---------- small props ---------- */
function Tree({ p, s = 1 }: { p: [number, number, number]; s?: number }) {
  return (
    <group position={p} scale={s}>
      <M p={[0, 0.15, 0]} m="trunk"><cylinderGeometry args={[0.025, 0.04, 0.3, 6]} /></M>
      <M p={[0, 0.42, 0]} m="leaf" cast><icosahedronGeometry args={[0.2, 0]} /></M>
      <M p={[0.08, 0.55, 0.04]} m="leaf2" cast><icosahedronGeometry args={[0.13, 0]} /></M>
    </group>
  );
}
function Plant({ p, s = 1 }: { p: [number, number, number]; s?: number }) {
  return (
    <group position={p} scale={s}>
      <M p={[0, 0.04, 0]} m="ivory"><cylinderGeometry args={[0.04, 0.03, 0.08, 8]} /></M>
      <M p={[0, 0.12, 0]} m="leaf2"><icosahedronGeometry args={[0.06, 0]} /></M>
    </group>
  );
}
function Lamp({ p }: { p: [number, number, number] }) {
  return (
    <group position={p}>
      <M p={[0, 0.22, 0]} m="chair"><cylinderGeometry args={[0.01, 0.014, 0.44, 6]} /></M>
      <M p={[0, 0.46, 0]} m="lamp"><sphereGeometry args={[0.035, 10, 8]} /></M>
    </group>
  );
}
function Bench({ p, ry = 0 }: { p: [number, number, number]; ry?: number }) {
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <B a={[0.26, 0.025, 0.08]} p={[0, 0.06, 0]} m="oak" />
      <B a={[0.26, 0.07, 0.015]} p={[0, 0.1, -0.035]} m="oak" />
      <B a={[0.02, 0.05, 0.07]} p={[-0.11, 0.025, 0]} m="chair" />
      <B a={[0.02, 0.05, 0.07]} p={[0.11, 0.025, 0]} m="chair" />
    </group>
  );
}

/* ---------- building levels ---------- */
function Furniture({ level, w, d }: { level: number; w: number; d: number }) {
  if (level === 0) {
    return (
      <group>
        <B a={[0.7, 0.14, 0.16]} p={[0, 0.145, -d / 2 + 0.4]} m="oak" />
        <B a={[0.72, 0.02, 0.18]} p={[0, 0.225, -d / 2 + 0.4]} m="marble" />
        <B a={[0.9, 0.24, 0.02]} p={[0, 0.25, -d / 2 + 0.12]} m="darkOak" />
        {[-1, 1].map((sx) => (
          <group key={sx} position={[sx * (w / 2 - 0.45), 0.08, 0.15]}>
            <B a={[0.36, 0.07, 0.14]} p={[0, 0.035, 0]} m="fabric" />
            <B a={[0.36, 0.1, 0.04]} p={[0, 0.09, -0.06]} m="fabric" />
            <B a={[0.16, 0.04, 0.12]} p={[0, 0.02, 0.2]} m="oak" />
          </group>
        ))}
        <Plant p={[-w / 2 + 0.15, 0.08, -d / 2 + 0.15]} s={1.4} />
        <Plant p={[w / 2 - 0.15, 0.08, -d / 2 + 0.15]} s={1.4} />
      </group>
    );
  }
  const cols = w > 2 ? [-w / 3, 0, w / 3] : [-w / 4, w / 4];
  const rows = [-d / 4, d / 4];
  const meeting = level % 2 === 0;
  return (
    <group>
      {meeting ? (
        <group>
          <B a={[w * 0.55, 0.025, 0.3]} p={[0, 0.24, 0]} m="oak" cast />
          <B a={[0.04, 0.14, 0.04]} p={[-w * 0.2, 0.15, 0]} m="silver" />
          <B a={[0.04, 0.14, 0.04]} p={[w * 0.2, 0.15, 0]} m="silver" />
          {lin(-w * 0.24, w * 0.24, 5).flatMap((x) => [-0.22, 0.22].map((z) => (
            <B key={`${x}${z}`} a={[0.08, 0.12, 0.08]} p={[x, 0.14, z]} m="chair" />
          )))}
          <B a={[0.5, 0.26, 0.01]} p={[0, 0.34, -d / 2 + 0.06]} m="screen" />
        </group>
      ) : (
        cols.flatMap((x) => rows.map((z) => (
          <group key={`${x}${z}`} position={[x, 0.08, z]}>
            <B a={[0.42, 0.02, 0.22]} p={[0, 0.15, 0]} m="oak" />
            <B a={[0.02, 0.15, 0.2]} p={[-0.19, 0.075, 0]} m="silver" />
            <B a={[0.02, 0.15, 0.2]} p={[0.19, 0.075, 0]} m="silver" />
            <B a={[0.14, 0.09, 0.01]} p={[-0.1, 0.21, -0.06]} m="screen" />
            <B a={[0.14, 0.09, 0.01]} p={[0.1, 0.21, -0.06]} m="screen" />
            <B a={[0.08, 0.1, 0.08]} p={[-0.1, 0.06, 0.15]} m="chair" />
            <B a={[0.08, 0.1, 0.08]} p={[0.1, 0.06, 0.15]} m="chair" />
          </group>
        )))
      )}
      {/* glass partition */}
      <B a={[0.012, FH * 0.7, d * 0.5]} p={[-w / 2 + 0.55, FH * 0.38, -d / 4]} m="glass" />
      <Plant p={[w / 2 - 0.14, 0.08, d / 2 - 0.14]} s={1.3} />
      <Plant p={[-w / 2 + 0.14, 0.08, d / 2 - 0.14]} s={1.3} />
    </group>
  );
}

function Facade({ w, d, h, level }: { w: number; d: number; h: number; level: number }) {
  const y = 0.07 + h / 2;
  const nx = Math.round(w / 0.32) + 1, nz = Math.round(d / 0.32) + 1;
  return (
    <group>
      {/* glass skins */}
      <B a={[w, h, 0.01]} p={[0, y, d / 2 - 0.03]} m="glass" />
      <B a={[w, h, 0.01]} p={[0, y, -d / 2 + 0.03]} m="glass" />
      <B a={[0.01, h, d]} p={[w / 2 - 0.03, y, 0]} m="glass" />
      <B a={[0.01, h, d]} p={[-w / 2 + 0.03, y, 0]} m="glass" />
      {/* champagne mullions */}
      {lin(-w / 2, w / 2, nx).slice(1, -1).flatMap((x) => [d / 2 - 0.02, -d / 2 + 0.02].map((z) => (
        <B key={`f${x}${z}`} a={[0.018, h, 0.03]} p={[x, y, z]} m="alu" />
      )))}
      {lin(-d / 2, d / 2, nz).slice(1, -1).flatMap((z) => [w / 2 - 0.02, -w / 2 + 0.02].map((x) => (
        <B key={`s${x}${z}`} a={[0.03, h, 0.018]} p={[x, y, z]} m="alu" />
      )))}
      {/* transoms */}
      <B a={[w, 0.02, 0.03]} p={[0, 0.07 + h * 0.78, d / 2 - 0.02]} m="alu" />
      <B a={[w, 0.02, 0.03]} p={[0, 0.07 + h * 0.78, -d / 2 + 0.02]} m="alu" />
      {/* balcony with glass railing on upper floors */}
      {level > 0 && (
        <group position={[0, 0, d / 2 + 0.14]}>
          <B a={[w * 0.7, 0.04, 0.26]} p={[-w * 0.15, 0.02, -0.02]} m="marble" cast />
          <B a={[w * 0.7, 0.13, 0.01]} p={[-w * 0.15, 0.1, 0.1]} m="glass" />
          <B a={[w * 0.7, 0.012, 0.02]} p={[-w * 0.15, 0.17, 0.1]} m="silver" />
          <Plant p={[-w * 0.45, 0.04, 0]} s={1.1} />
          <Plant p={[w * 0.12, 0.04, 0]} s={1.1} />
        </group>
      )}
    </group>
  );
}

function Level({ level, w, d, delay }: { level: number; w: number; d: number; delay: number }) {
  const h = FH - 0.09;
  const cx = lin(-w / 2, w / 2, w > 2 ? 4 : 3), cz = lin(-d / 2, d / 2, 3);
  return (
    <group position={[0, BASE + level * FH, 0]}>
      <Rise delay={delay}>
        {cx.flatMap((x) => [-d / 2, d / 2].map((z) => <B key={`c${x}${z}`} a={[0.07, FH, 0.07]} p={[x, FH / 2, z]} m="ivory" cast />))}
        {cz.slice(1, -1).flatMap((z) => [-w / 2, w / 2].map((x) => <B key={`c${x}${z}`} a={[0.07, FH, 0.07]} p={[x, FH / 2, z]} m="ivory" cast />))}
        {/* beams */}
        <B a={[w + 0.06, 0.05, 0.07]} p={[0, FH - 0.025, d / 2]} m="ivory" />
        <B a={[w + 0.06, 0.05, 0.07]} p={[0, FH - 0.025, -d / 2]} m="ivory" />
      </Rise>
      <Rise delay={delay + 0.2} from={0.4}>
        <B a={[w + 0.12, 0.07, d + 0.12]} p={[0, 0.035, 0]} m="marble" cast />
        <B a={[w - 0.06, 0.006, d - 0.06]} p={[0, 0.073, 0]} m="oak" />
      </Rise>
      <Rise delay={delay + 0.45} from={0.3}>
        <Furniture level={level} w={w} d={d} />
        <B a={[w - 0.3, 0.012, d - 0.3]} p={[0, FH - 0.035, 0]} m="light" />
      </Rise>
      <Rise delay={delay + 0.7} from={0.3}>
        <Facade w={w} d={d} h={h} level={level} />
      </Rise>
    </group>
  );
}

function Roof({ w, d, y, delay }: { w: number; d: number; y: number; delay: number }) {
  return (
    <group position={[0, y, 0]}>
      <Rise delay={delay}>
        <B a={[w + 0.16, 0.08, d + 0.16]} p={[0, 0.04, 0]} m="marble" cast />
        <B a={[w - 0.1, 0.01, d - 0.1]} p={[0, 0.085, 0]} m="oak" />
        {/* glass parapet */}
        <B a={[w + 0.14, 0.14, 0.012]} p={[0, 0.15, d / 2 + 0.07]} m="glass" />
        <B a={[w + 0.14, 0.14, 0.012]} p={[0, 0.15, -d / 2 - 0.07]} m="glass" />
        <B a={[0.012, 0.14, d + 0.14]} p={[w / 2 + 0.07, 0.15, 0]} m="glass" />
        <B a={[0.012, 0.14, d + 0.14]} p={[-w / 2 - 0.07, 0.15, 0]} m="glass" />
        <B a={[w + 0.16, 0.015, 0.02]} p={[0, 0.23, d / 2 + 0.07]} m="silver" />
        <B a={[w + 0.16, 0.015, 0.02]} p={[0, 0.23, -d / 2 - 0.07]} m="silver" />
        {/* planters with greenery along back & sides */}
        <B a={[w - 0.2, 0.1, 0.18]} p={[0, 0.13, -d / 2 + 0.14]} m="ivory" />
        {lin(-w / 2 + 0.2, w / 2 - 0.2, 6).map((x, i) => (
          <M key={x} p={[x, 0.22, -d / 2 + 0.14]} m={i % 2 ? "leaf" : "leaf2"} cast><icosahedronGeometry args={[0.1, 0]} /></M>
        ))}
        <B a={[0.18, 0.1, d * 0.6]} p={[-w / 2 + 0.14, 0.13, 0.1]} m="ivory" />
        {lin(-d * 0.2, d * 0.35, 3).map((z) => <M key={z} p={[-w / 2 + 0.14, 0.22, z]} m="leaf2"><icosahedronGeometry args={[0.09, 0]} /></M>)}
        <Tree p={[w / 2 - 0.25, 0.08, -d / 2 + 0.3]} s={0.75} />
        <Tree p={[-w / 2 + 0.25, 0.08, d / 2 - 0.25]} s={0.6} />
        {/* pergola */}
        <group position={[w * 0.12, 0.08, d * 0.08]}>
          {[[-0.4, -0.3], [0.4, -0.3], [-0.4, 0.3], [0.4, 0.3]].map(([x, z]) => (
            <B key={`${x}${z}`} a={[0.035, 0.36, 0.035]} p={[x!, 0.18, z!]} m="darkOak" />
          ))}
          {lin(-0.4, 0.4, 7).map((x) => <B key={x} a={[0.025, 0.025, 0.7]} p={[x, 0.37, 0]} m="oak" />)}
          <B a={[0.86, 0.03, 0.03]} p={[0, 0.35, -0.3]} m="darkOak" />
          <B a={[0.86, 0.03, 0.03]} p={[0, 0.35, 0.3]} m="darkOak" />
          <B a={[0.4, 0.02, 0.2]} p={[0, 0.12, 0]} m="oak" />
          <Bench p={[0, 0, -0.2]} />
          <Bench p={[0, 0, 0.2]} ry={Math.PI} />
          <M p={[0, 0.33, 0]} m="lamp"><sphereGeometry args={[0.03, 8, 6]} /></M>
        </group>
      </Rise>
    </group>
  );
}

function Building({ b, selected, onSelect }: { b: Bldg; selected: boolean; onSelect: () => void }) {
  const wire = useContext(WireCtx);
  const logo = useLogoTex(b.icon, b.color);
  const name = useNameTex(b.title.split(" ")[0]!);
  const [hover, setHover] = useState(false);
  const [w, d] = b.size;
  const floors = Math.max(1, Math.min(LEVELS, b.floors));
  const roofY = BASE + floors * FH;
  const lift = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (!lift.current) return;
    const target = hover || selected ? 0.12 : 0;
    lift.current.position.y += (target - lift.current.position.y) * Math.min(dt * 8, 1);
  });
  const panelH = floors >= 3 ? FH * 2 - 0.1 : FH - 0.08;
  const panelY = BASE + FH + 0.04 + panelH / 2;
  const roofDelay = floors * 0.5 + 0.8;

  return (
    <group position={[b.pos[0], 0.2, b.pos[1]]}>
      <group ref={lift}
        onPointerOver={(e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { setHover(false); document.body.style.cursor = ""; }}
        onClick={(e) => { e.stopPropagation(); onSelect(); }}>
        {/* plinth + landscaping */}
        <Rise delay={0} from={-0.3}>
          <B a={[w + 0.8, BASE, d + 0.8]} p={[0, BASE / 2, 0]} m="marble" cast />
          <B a={[w + 0.7, 0.01, 0.22]} p={[0, BASE + 0.005, -d / 2 - 0.25]} m="grass" />
          <B a={[0.22, 0.01, d + 0.4]} p={[-w / 2 - 0.25, BASE + 0.005, 0]} m="grass" />
          {lin(-w / 2, w / 2, 5).map((x) => <M key={x} p={[x, BASE + 0.06, -d / 2 - 0.27]} m="leaf"><icosahedronGeometry args={[0.07, 0]} /></M>)}
          {[0, 1, 2].map((i) => <B key={i} a={[w * 0.45, 0.04, 0.08]} p={[-w * 0.15, 0.02 + i * 0.04, d / 2 + 0.52 - i * 0.08]} m="marble" />)}
          <Lamp p={[w / 2 + 0.3, BASE, d / 2 + 0.3]} />
          <Lamp p={[-w / 2 - 0.3, BASE, d / 2 + 0.3]} />
          <Tree p={[w / 2 + 0.28, BASE, -d / 2 - 0.25]} s={0.7} />
          <Bench p={[w * 0.25, BASE, d / 2 + 0.28]} ry={Math.PI} />
        </Rise>

        {Array.from({ length: floors }).map((_, i) => (
          <Level key={i} level={i} w={w} d={d} delay={0.3 + i * 0.5} />
        ))}
        <Roof w={w} d={d} y={roofY} delay={roofDelay} />

        {/* entrance canopy + name sign */}
        <Rise delay={roofDelay + 0.2} from={0.2}>
          <B a={[w * 0.5, 0.04, 0.34]} p={[-w * 0.15, BASE + FH * 0.66, d / 2 + 0.17]} m="alu" cast />
          <mesh position={[-w * 0.15, BASE + FH * 0.66, d / 2 + 0.345]}>
            <planeGeometry args={[w * 0.5, 0.05]} />
            <meshStandardMaterial map={name} emissiveMap={name} emissive="#ffffff" emissiveIntensity={0.4} />
          </mesh>
          {/* glowing logo panel */}
          <B a={[0.66, panelH + 0.06, 0.06]} p={[w / 2 - 0.42, panelY, d / 2 + 0.05]} m="silver" cast />
          <mesh position={[w / 2 - 0.42, panelY, d / 2 + 0.085]}>
            <planeGeometry args={[0.58, panelH - 0.02]} />
            <meshStandardMaterial map={logo} emissiveMap={logo} emissive="#ffffff" emissiveIntensity={wire ? 0.2 : 0.9} toneMapped={false} />
          </mesh>
        </Rise>

        {/* future floors: wireframe preview */}
        {(hover || selected || wire) && Array.from({ length: LEVELS - floors }).map((_, i) => (
          <mesh key={"g" + i} position={[0, roofY + 0.1 + i * FH + FH / 2, 0]}>
            <boxGeometry args={[w, FH * 0.92, d]} />
            <meshBasicMaterial color={b.color} transparent opacity={0.06} depthWrite={false} />
            <Edges color={b.color} />
          </mesh>
        ))}

        <Html position={[0, roofY + 0.9, 0]} center distanceFactor={12} zIndexRange={[10, 0]}>
          <button onClick={onSelect} className={`glass flex w-52 gap-3 rounded-2xl p-3 text-left transition-transform ${selected ? "scale-110 ring-2 ring-cat-blue" : ""}`}>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-background text-lg">{b.icon}</span>
            <span className="flex-1">
              <span className="block text-sm font-bold leading-tight text-foreground">{b.title}</span>
              <span className="block text-[11px] text-muted-foreground">{b.sub}</span>
              <span className="mt-0.5 block text-[11px] text-muted-foreground">{b.floors}/5 Floors</span>
              <span className="mt-1 block h-1.5 rounded-full bg-muted"><span className="block h-full rounded-full" style={{ width: `${b.floors * 20}%`, background: b.color }} /></span>
            </span>
          </button>
        </Html>
      </group>
    </group>
  );
}

/* ---------- Times-Square style central plaza ---------- */
function LedTotem({ a, r, seed }: { a: number; r: number; seed: number }) {
  const tex = useLedTex(seed);
  const x = Math.cos(a) * r, z = Math.sin(a) * r;
  return (
    <group position={[x, 0.2, z]} rotation={[0, -a - Math.PI / 2, 0]}>
      <B a={[0.26, 0.5, 0.06]} p={[0, 0.3, 0]} m="silver" cast />
      <mesh position={[0, 0.31, -0.032]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.22, 0.44]} />
        <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={1} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Plaza() {
  const t0 = useLedTex(0), t1 = useLedTex(1), t2 = useLedTex(2), t3 = useLedTex(3);
  const screens: THREE.Texture[] = [t0, t1, t2, t3];
  const ring = useRef<THREE.Mesh>(null);
  const jets = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (ring.current) ring.current.rotation.z = t * 0.5;
    if (jets.current) jets.current.children.forEach((c, i) => { c.scale.y = 1 + Math.sin(t * 4 + i) * 0.18; });
  });
  const TH = 3.2;
  return (
    <group position={[0, 0.2, 0]}>
      <Rise delay={0.2} from={-0.2}>
        {/* stepped circular plaza */}
        <M p={[0, 0.03, 0]} m="paving"><cylinderGeometry args={[2.25, 2.3, 0.06, 64]} /></M>
        <M p={[0, 0.07, 0]} m="marble"><cylinderGeometry args={[1.5, 1.55, 0.04, 64]} /></M>
        <M p={[0, 0.1, 0]} m="paving"><cylinderGeometry args={[1.0, 1.05, 0.03, 64]} /></M>
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <group key={i}>
              <B a={[0.3, 0.012, 1.0]} p={[Math.cos(a) * 1.8, 0.065, Math.sin(a) * 1.8]} r={[0, -a + Math.PI / 2, 0]} m="ivory" />
              {i % 2 === 1 && (
                <group position={[Math.cos(a) * 1.85, 0.06, Math.sin(a) * 1.85]}>
                  <M p={[0, 0.05, 0]} m="ivory"><cylinderGeometry args={[0.22, 0.22, 0.1, 20]} /></M>
                  <M p={[0, 0.1, 0]} m="grass"><cylinderGeometry args={[0.2, 0.2, 0.01, 20]} /></M>
                  <Tree p={[0, 0.1, 0]} s={0.75} />
                </group>
              )}
              {i % 2 === 0 && <Bench p={[Math.cos(a + 0.4) * 1.3, 0.09, Math.sin(a + 0.4) * 1.3]} ry={-a - 0.4 - Math.PI / 2} />}
              <Lamp p={[Math.cos(a + 0.2) * 2.15, 0.06, Math.sin(a + 0.2) * 2.15]} />
            </group>
          );
        })}
      </Rise>

      {/* fountain */}
      <Rise delay={2.2} from={0.2}>
        <group position={[0, 0.1, 0.95]}>
          <M p={[0, 0.05, 0]} m="marble"><cylinderGeometry args={[0.55, 0.58, 0.1, 40]} /></M>
          <M p={[0, 0.1, 0]} m="pool"><cylinderGeometry args={[0.5, 0.5, 0.01, 40]} /></M>
          <M p={[0, 0.16, 0]} m="marble"><cylinderGeometry args={[0.14, 0.18, 0.12, 20]} /></M>
          <mesh ref={ring} position={[0, 0.12, 0]} rotation-x={-Math.PI / 2}>
            <torusGeometry args={[0.52, 0.015, 8, 64]} />
            <meshStandardMaterial color="#60a5fa" emissive="#60a5fa" emissiveIntensity={2} toneMapped={false} />
          </mesh>
          <group ref={jets}>
            <M p={[0, 0.42, 0]} m="water"><coneGeometry args={[0.07, 0.5, 14]} /></M>
            {Array.from({ length: 6 }).map((_, i) => {
              const a = (i / 6) * Math.PI * 2;
              return <M key={i} p={[Math.cos(a) * 0.32, 0.2, Math.sin(a) * 0.32]} m="water"><coneGeometry args={[0.025, 0.2, 8]} /></M>;
            })}
          </group>
        </group>
      </Rise>

      {/* central LED tower */}
      <Rise delay={0.8}>
        <group position={[0, 0.12, -0.25]}>
          <B a={[0.95, 0.12, 0.95]} p={[0, 0.06, 0]} m="marble" cast />
          <B a={[0.6, TH, 0.6]} p={[0, TH / 2 + 0.1, 0]} m="ivory" cast />
          {[0, 1, 2, 3].map((i) => {
            const a = (i * Math.PI) / 2;
            return (
              <group key={i} rotation={[0, a, 0]}>
                <B a={[0.62, TH - 0.4, 0.04]} p={[0, TH / 2 + 0.15, 0.32]} m="silver" />
                <mesh position={[0, TH / 2 + 0.15, 0.345]}>
                  <planeGeometry args={[0.56, TH - 0.5]} />
                  <meshStandardMaterial map={screens[i]!} emissiveMap={screens[i]!} emissive="#ffffff" emissiveIntensity={1.1} toneMapped={false} />
                </mesh>
              </group>
            );
          })}
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => (
            <B key={`${sx}${sz}`} a={[0.06, TH + 0.1, 0.06]} p={[sx! * 0.33, TH / 2 + 0.12, sz! * 0.33]} m="alu" />
          ))}
          <B a={[0.78, 0.08, 0.78]} p={[0, TH + 0.2, 0]} m="silver" cast />
          <M p={[0, TH + 0.42, 0]} m="alu"><cylinderGeometry args={[0.03, 0.06, 0.4, 8]} /></M>
          <M p={[0, TH + 0.7, 0]} mat={MAT.lamp}><octahedronGeometry args={[0.09, 0]} /></M>
        </group>
      </Rise>

      {/* small LED totems around plaza */}
      <Rise delay={1.8} from={0.3}>
        {[0.3, 1.2, 2.2, 3.4, 4.3, 5.4].map((a, i) => <LedTotem key={i} a={a} r={2.05} seed={i} />)}
      </Rise>
    </group>
  );
}

function Roads() {
  const crossings = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2, Math.PI / 4, (5 * Math.PI) / 4];
  return (
    <group position={[0, 0.2, 0]}>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.006, 0]} receiveShadow material={MAT.road}>
        <ringGeometry args={[2.32, 2.85, 72]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.008, 0]} material={MAT.stripe}>
        <ringGeometry args={[2.58, 2.6, 72]} />
      </mesh>
      {crossings.map((a, i) => (
        <group key={i} position={[Math.cos(a) * 2.58, 0.01, Math.sin(a) * 2.58]} rotation={[0, -a, 0]}>
          {lin(-0.18, 0.18, 6).map((z) => (
            <mesh key={z} rotation-x={-Math.PI / 2} position={[0, 0, z]} material={MAT.stripe}><planeGeometry args={[0.46, 0.035]} /></mesh>
          ))}
        </group>
      ))}
      {/* walkways from ring to buildings */}
      {[[-2.6, -1.8, 0.62], [0.2, -3.2, 1.5], [3.0, -1.3, 2.6], [-2.9, 1.6, -0.55], [2.7, 1.9, -2.5]].map(([x, z, r], i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, r!]} position={[x!, 0.004, z!]} material={MAT.paving} receiveShadow>
          <planeGeometry args={[0.5, 1.2]} />
        </mesh>
      ))}
    </group>
  );
}

function Cars() {
  const refs = useRef<THREE.Group[]>([]);
  const cars = useMemo(() => [0, 0.2, 0.45, 0.7].map((o, i) => ({ o, c: ["#f8fafc", "#334155", "#94a3b8", "#b91c1c"][i]!, lane: i % 2 ? 2.46 : 2.72 })), []);
  useFrame(({ clock }) => {
    cars.forEach((c, i) => {
      const g = refs.current[i]; if (!g) return;
      const t = ((clock.elapsedTime * 0.05 * (i % 2 ? -1 : 1) + c.o) % 1) * Math.PI * 2;
      g.position.set(Math.cos(t) * c.lane, 0.22, Math.sin(t) * c.lane);
      g.rotation.y = -t + (i % 2 ? Math.PI : 0);
    });
  });
  return <>{cars.map((c, i) => (
    <group key={i} ref={(el) => { if (el) refs.current[i] = el; }}>
      <mesh castShadow position={[0, 0.04, 0]}><boxGeometry args={[0.13, 0.06, 0.28]} /><meshStandardMaterial color={c.c} metalness={0.6} roughness={0.25} /></mesh>
      <mesh position={[0, 0.09, -0.01]}><boxGeometry args={[0.11, 0.05, 0.15]} /><meshStandardMaterial color="#1f2937" metalness={0.5} roughness={0.1} /></mesh>
    </group>
  ))}</>;
}

function Scene({ buildings, selected, onSelect }: { buildings: Bldg[]; selected: string | null; onSelect: (t: string | null) => void }) {
  const trees = useMemo(() => {
    const arr: [number, number][] = [];
    let s = 7; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 90; i++) {
      const p: [number, number] = [(rnd() - 0.5) * 14, (rnd() - 0.5) * 11];
      const r = Math.hypot(p[0], p[1]);
      if (r < 3.1) continue;
      if (buildings.some((b) => Math.abs(b.pos[0] - p[0]) < b.size[0] / 2 + 0.6 && Math.abs(b.pos[1] - p[1]) < b.size[1] / 2 + 0.7)) continue;
      arr.push(p);
    }
    return arr;
  }, [buildings]);
  return (
    <>
      <RoundedBox args={[15, 0.6, 12]} radius={0.3} position={[0, -0.1, 0]} receiveShadow castShadow>
        <meshStandardMaterial color="#f7f6f3" roughness={0.25} />
      </RoundedBox>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.202, 0]} receiveShadow material={MAT.grass}><planeGeometry args={[14.2, 11.2]} /></mesh>
      <Roads />
      <Plaza />
      {buildings.map((b) => (
        <Building key={b.title} b={b} selected={selected === b.title} onSelect={() => onSelect(selected === b.title ? null : b.title)} />
      ))}
      {trees.map((p, i) => <Tree key={i} p={[p[0], 0.2, p[1]]} s={0.6 + (i % 4) * 0.12} />)}
      <Cars />
    </>
  );
}

export default function CityScene({ buildings, selected, onSelect, wire = false, buildKey = 0 }: {
  buildings: Bldg[]; selected: string | null; onSelect: (t: string | null) => void; wire?: boolean; buildKey?: number;
}) {
  return (
    <Canvas shadows dpr={[1, 2]} camera={{ position: [10, 10.5, 15], fov: 34 }} onPointerMissed={() => onSelect(null)}
      onCreated={({ gl }) => gl.domElement.parentElement?.setAttribute("data-scene-ready", "1")}>
      <color attach="background" args={[wire ? "#0f172a" : "#f4f5f8"]} />
      <fog attach="fog" args={[wire ? "#0f172a" : "#f4f5f8", 30, 60]} />
      <ambientLight intensity={0.45} />
      <hemisphereLight args={["#fff4e0", "#c9d4e0", 0.5]} />
      <directionalLight castShadow position={[7, 11, 5]} intensity={2.1} color="#fff1dc" shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004}
        shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9} />
      <Environment>
        <Lightformer intensity={2} position={[0, 5, 0]} scale={[10, 10, 1]} />
        <Lightformer intensity={1.2} color="#ffd9a8" position={[-5, 1, -1]} rotation-y={Math.PI / 2} scale={[20, 1, 1]} />
        <Lightformer intensity={0.8} color="#cfe3ff" position={[5, 2, 3]} rotation-y={-Math.PI / 2} scale={[20, 2, 1]} />
      </Environment>

      {/* distant skyline */}
      {([[-9, -9, 3], [-5, -11, 5], [4, -12, 6], [9, -9, 4], [13, -3, 3], [-13, -2, 2.5], [0, -13, 4]] as [number, number, number][]).map(([x, z, h], i) => (
        <mesh key={i} position={[x, h / 2 - 0.4, z]}><boxGeometry args={[1.6, h, 1.6]} /><meshStandardMaterial color="#ffffff" /></mesh>
      ))}

      <WireCtx.Provider value={wire}>
        <group key={buildKey}>
          <Scene buildings={buildings} selected={selected} onSelect={onSelect} />
        </group>
      </WireCtx.Provider>
      {!wire && <ContactShadows position={[0, -0.41, 0]} opacity={0.35} scale={32} blur={2.5} far={4} />}
      <OrbitControls makeDefault enablePan={false} minDistance={8} maxDistance={30} maxPolarAngle={1.25} target={[-1.6, 0.8, 0.2]} />
    </Canvas>
  );
}

