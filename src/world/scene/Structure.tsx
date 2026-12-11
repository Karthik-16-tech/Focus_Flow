import { useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { mats, type MatKey } from "../materials";
import { live, useWorld } from "../store";
import { damp, BUILD_DURATION } from "../timeline";
import type { BuildingId, FloorDef } from "../data";
import { FloorInterior } from "./Interior";

export const GAP = 7.5; // extra space between storeys in the exploded view
export const LIFT = 46; // how far storeys above the chosen one clear out
const SLIDE = 44; // how far the facade shell slides away

export interface StructureProps {
  id: BuildingId;
  position: [number, number, number];
  rotY: number;
  floorH: number;
  floors: FloorDef[];
  slabGeo: THREE.BufferGeometry[];
  glassGeo: THREE.BufferGeometry[];
  ledGeo: THREE.BufferGeometry[];
  coveGeo: THREE.BufferGeometry[];
  /** thin floor finish laid on top of each slab */
  finishGeo: THREE.BufferGeometry[];
  /** extra facade pieces that travel with the glass (mullions) */
  facadeExtra?: (floor: number) => ReactNode;
  /** extra pieces fixed to a storey (the tower's display band) */
  floorExtra?: (floor: number) => ReactNode;
  floorMat: MatKey[];
  half: [number, number];
  hit: [number, number, number];
  doorZ: number;
  roof: ReactNode;
  shell?: ReactNode;
  shellMode: "slide" | "spread";
  floorP: (t: number, floor: number) => number;
  roofP: (t: number) => number;
  card?: ReactNode;
}


export function Structure(p: StructureProps) {
  const m = mats();
  const n = p.floors.length;
  const floorRefs = useRef<(THREE.Group | null)[]>([]);
  const glassRefs = useRef<(THREE.Group | null)[]>([]);
  const roofRef = useRef<THREE.Group>(null);
  const shellRef = useRef<THREE.Group>(null);
  const doorL = useRef<THREE.Mesh>(null);
  const doorR = useRef<THREE.Mesh>(null);
  const anim = useRef({ e: 0, lift: new Array(n + 1).fill(0) as number[], door: 0 });
  const led = useMemo(() => m.led.clone(), [m]);
  const hitMat = useMemo(() => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }), []);
  const doorWorld = useMemo(
    () => new THREE.Vector3(Math.sin(p.rotY) * p.doorZ, 1.5, Math.cos(p.rotY) * p.doorZ).add(new THREE.Vector3(...p.position)),
    [p.rotY, p.doorZ, p.position],
  );

  const active = useWorld((s) => s.active === p.id);
  const mode = useWorld((s) => s.mode);
  const floor = useWorld((s) => s.floor);
  const hovered = useWorld((s) => s.hovered === p.id);
  const [hoverFloor, setHoverFloor] = useState(-1);
  const furnished = active;

  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 0.1) * live.warp;
    const s = useWorld.getState();
    const on = s.active === p.id;
    const a = anim.current;
    a.e = damp(a.e, on && (s.mode === "exploded" || s.mode === "floor") ? 1 : 0, 2.6, dt);
    if (a.e < 0.0005) a.e = 0;
    const t = live.t;
    const built = t >= BUILD_DURATION;
    for (let i = 0; i < n; i++) {
      a.lift[i] = damp(a.lift[i]!, on && s.mode === "floor" && i > s.floor ? 1 : 0, 2.8, dt);
      const g = floorRefs.current[i];
      if (!g) continue;
      const bp = built ? 1 : p.floorP(t, i);
      g.visible = bp > 0.001;
      g.position.y = i * p.floorH + a.e * i * GAP + a.lift[i]! * LIFT + (1 - bp) * 20;
      const gl = glassRefs.current[i];
      if (gl) {
        gl.position.set(0, a.e * (6 - i * GAP) - a.lift[i]! * LIFT, -a.e * SLIDE);
      }
    }
    a.lift[n] = damp(a.lift[n]!, on && s.mode === "floor" ? 1 : 0, 2.8, dt);
    if (roofRef.current) {
      const rp = built ? 1 : p.roofP(t);
      roofRef.current.visible = rp > 0.001;
      roofRef.current.position.y = n * p.floorH + a.e * ((n - 1) * GAP + 5) + a.lift[n]! * LIFT + (1 - rp) * 26;
    }
    if (shellRef.current) {
      if (p.shellMode === "slide") shellRef.current.position.set(0, a.e * 6, -a.e * SLIDE);
      else shellRef.current.scale.set(1 + a.e * 1.15, 1, 1 + a.e * 1.15);
    }
    // sliding entrance doors open as the camera approaches
    const near = a.e < 0.05 && built && state.camera.position.distanceTo(doorWorld) < 42;
    a.door = damp(a.door, near ? 1 : 0, 2.2, dt);
    if (doorL.current) doorL.current.position.x = -1.05 - a.door * 1.9;
    if (doorR.current) doorR.current.position.x = 1.05 + a.door * 1.9;
    led.emissiveIntensity = m.led.emissiveIntensity * (s.hovered === p.id ? 2.4 : 1);
    led.wireframe = m.led.wireframe;
  });

  const canPick = mode === "overview";
  const exploded = active && mode === "exploded";

  return (
    <group position={p.position} rotation-y={p.rotY}>
      {p.floors.map((f, i) => (
        <group key={i} ref={(g) => void (floorRefs.current[i] = g)} visible={false}>
          <mesh geometry={p.slabGeo[i]!} material={[m.white, m.whiteGloss]} castShadow receiveShadow />
          <mesh geometry={p.finishGeo[i]!} material={m[p.floorMat[i]!]} receiveShadow />
          <mesh geometry={p.ledGeo[i]!} material={led} />
          <mesh geometry={p.coveGeo[i]!} material={m.warm} />
          {p.floorExtra?.(i)}
          <group ref={(g) => void (glassRefs.current[i] = g)}>
            <mesh geometry={p.glassGeo[i]!} material={m.glass} renderOrder={2} />
            {p.facadeExtra?.(i)}
            {i === 0 && (
              <group position={[0, 0, p.doorZ]}>
                <mesh position={[0, 3.25, 0.5]} material={m.whiteGloss} castShadow>
                  <boxGeometry args={[7.2, 0.28, 3.2]} />
                </mesh>
                <mesh position={[0, 3.08, 0.5]} material={m.warm}>
                  <boxGeometry args={[6.4, 0.05, 2.4]} />
                </mesh>
                {[-2.25, 2.25].map((x) => (
                  <mesh key={x} position={[x, 1.55, 0.25]} material={m.steel} castShadow>
                    <boxGeometry args={[0.16, 3.1, 0.3]} />
                  </mesh>
                ))}
                <mesh position={[0, 3.02, 0.25]} material={m.steel}>
                  <boxGeometry args={[4.66, 0.16, 0.3]} />
                </mesh>
                <mesh ref={doorL} position={[-1.05, 1.5, 0.3]} material={m.glassIn} renderOrder={3}>
                  <boxGeometry args={[2.1, 2.9, 0.06]} />
                </mesh>
                <mesh ref={doorR} position={[1.05, 1.5, 0.3]} material={m.glassIn} renderOrder={3}>
                  <boxGeometry args={[2.1, 2.9, 0.06]} />
                </mesh>
              </group>
            )}
          </group>
          {furnished ? (
            <FloorInterior
              kind={f.kind}
              hx={p.half[0]}
              hz={p.half[1]}
              interactive={active && ((mode === "floor" && floor === i) || (mode === "reception" && i === 0))}
            />
          ) : (
            <mesh position={[0, (p.floorH - 0.7) / 2, 0]} material={m.lantern}>
              <boxGeometry args={[p.half[0] * 1.25, p.floorH - 0.75, p.half[1] * 1.1]} />
            </mesh>
          )}
          {exploded && (
            <>
              <mesh
                position={[0, p.floorH / 2 - 0.4, 0]}
                material={hitMat}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  setHoverFloor(i);
                }}
                onPointerOut={() => setHoverFloor((h) => (h === i ? -1 : h))}
                onClick={(e) => {
                  e.stopPropagation();
                  useWorld.getState().selectFloor(i);
                }}
              >
                <boxGeometry args={[p.hit[0], p.floorH - 1, p.hit[2]]} />
              </mesh>
              <Html position={[p.hit[0] / 2 + 3, 1.6, 0]} zIndexRange={[30, 10]} style={{ pointerEvents: "auto" }}>
                <button
                  type="button"
                  className={`ff-floor-label ${hoverFloor === i ? "is-hot" : ""}`}
                  data-testid={`floor-label-${i}`}
                  onClick={() => useWorld.getState().selectFloor(i)}
                >
                  <span className="ff-floor-line" />
                  <span className="ff-floor-chip">{f.short}</span>
                  <span>{f.name}</span>
                </button>
              </Html>
            </>
          )}
        </group>
      ))}

      <group ref={roofRef} visible={false}>
        {p.roof}
      </group>
      {p.shell && <group ref={shellRef}>{p.shell}</group>}

      {canPick && (
        <mesh
          position={[0, p.hit[1] / 2, 0]}
          material={hitMat}
          onPointerOver={(e) => {
            e.stopPropagation();
            useWorld.getState().setHovered(p.id);
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            useWorld.getState().setHovered(null);
            document.body.style.cursor = "";
          }}
          onClick={(e) => {
            e.stopPropagation();
            document.body.style.cursor = "";
            useWorld.getState().enter(p.id);
          }}
        >
          <boxGeometry args={p.hit} />
        </mesh>
      )}
      {p.card && (
        <Html position={[0, p.hit[1] + 9, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
          <div className={`ff-card-wrap ${mode === "overview" ? "is-on" : ""} ${hovered ? "is-hot" : ""}`}>{p.card}</div>
        </Html>
      )}
    </group>
  );
}
