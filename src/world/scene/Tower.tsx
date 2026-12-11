import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { mats } from "../materials";
import { ribbon, slab, wall, type Pt } from "../geometry";
import { TOWER } from "../data";
import { live } from "../store";
import { BUILD_DURATION, ribbonProgress, span, easeOutQuart, towerFloorProgress, PHASES } from "../timeline";
import { Structure } from "./Structure";

const H = TOWER.height;
const FH = TOWER.floorH;
const TOP = FH * 5;

const radius = (y: number) => {
  const v = Math.max(0, y) / H;
  return TOWER.radius * (1 - 0.2 * Math.pow(Math.min(v, 0.82), 1.5)) * (v > 0.82 ? Math.max(0.06, 1 - Math.pow((v - 0.82) / 0.3, 1.4)) : 1);
};
const twist = (y: number) => (y / H) * 1.7;

/** Three-lobed plan that rotates as it rises: the twist of the tower. */
function plan(y: number, extra = 0, n = 84): Pt[] {
  const pts: Pt[] = [];
  const R = radius(y);
  const tw = twist(y);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = R * (1 + 0.065 * Math.cos(3 * (a - tw))) + extra;
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return pts;
}

function loft(y0: number, y1: number, steps: number, extra = 0) {
  const parts: THREE.BufferGeometry[] = [];
  for (let s = 0; s < steps; s++) {
    const a = y0 + ((y1 - y0) * s) / steps;
    const b = y0 + ((y1 - y0) * (s + 1)) / steps;
    parts.push(wall(plan(a, extra), a - y0, b - y0, plan(b, extra)));
  }
  return mergeGeometries(parts)!;
}

export function Tower() {
  const m = mats();
  const ribRefs = useRef<(THREE.Mesh | null)[]>([]);

  const kit = useMemo(() => {
    const slabGeo: THREE.BufferGeometry[] = [];
    const glassGeo: THREE.BufferGeometry[] = [];
    const ledGeo: THREE.BufferGeometry[] = [];
    const coveGeo: THREE.BufferGeometry[] = [];
    const finishGeo: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 5; i++) {
      const y = i * FH;
      slabGeo.push(slab(plan(y, 0.9), 0.6, 0.15));
      const fin = slab(plan(y, -0.15), 0.05, 0);
      fin.translate(0, 0.04, 0);
      finishGeo.push(fin);
      glassGeo.push(loft(y, y + FH - 0.6, 5));
      ledGeo.push(wall(plan(y, 0.94), -0.44, -0.18));
      coveGeo.push(wall(plan(y + FH - 0.7, -0.5), FH - 0.63, FH - 0.63, plan(y + FH - 0.7, -2.4)));
    }
    const topSlab = slab(plan(TOP, 0.9), 0.6, 0.15);
    const topLed = wall(plan(TOP, 0.94), -0.44, -0.18);
    const crown = loft(TOP, H + 3, 10);

    // spiral ribbons: three brushed bands sweeping from the plaza to the spire
    const ribbons: THREE.BufferGeometry[] = [];
    const segs = 150;
    for (let k = 0; k < 3; k++) {
      const path: THREE.Vector3[] = [];
      const out: THREE.Vector3[] = [];
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const y = -0.2 + u * (H + 9);
        const a = (k * Math.PI * 2) / 3 + 0.9 + u * Math.PI * 1.55;
        const tip = u > 0.84 ? 1 - 0.93 * Math.pow((u - 0.84) / 0.16, 2) : 1;
        const r = (radius(Math.min(y, H + 2)) * 1.07 + 1.9) * tip + 3.2 * Math.pow(1 - u, 3);
        path.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
        out.push(new THREE.Vector3(Math.cos(a), 0.12, Math.sin(a)).normalize());
      }
      ribbons.push(ribbon(path, out, (u) => 0.45 + 4.3 * Math.pow(1 - u, 0.8) * Math.min(1, u * 9 + 0.35), 0.4));
    }
    const R1 = radius(11) * 1.065 + 1.2;
    const display = new THREE.CylinderGeometry(R1, R1 * 0.985, 4.6, 48, 1, true, -0.62, 1.24);
    return { finishGeo, slabGeo, glassGeo, ledGeo, coveGeo, topSlab, topLed, crown, ribbons, display, segs };
  }, []);

  useFrame(() => {
    const t = live.t;
    const p = t >= BUILD_DURATION ? 1 : ribbonProgress(t);
    for (const r of ribRefs.current) {
      if (!r) continue;
      r.visible = p > 0;
      r.geometry.setDrawRange(0, Math.floor(p * kit.segs) * 24);
    }
  });

  return (
    <Structure
      id="tower"
      position={TOWER.position}
      rotY={0}
      floorH={FH}
      floors={TOWER.floors}
      slabGeo={kit.slabGeo}
      glassGeo={kit.glassGeo}
      ledGeo={kit.ledGeo}
      coveGeo={kit.coveGeo}
      finishGeo={kit.finishGeo}
      floorExtra={(i) =>
        i === 1 ? (
          <group position={[0, 11 - FH, 0]} rotation-y={0}>
            <mesh geometry={kit.display} material={m.display} />
            <mesh position={[0, -2.42, 0]} geometry={kit.display} material={m.steel} scale={[1.004, 0.05, 1.004]} />
            <mesh position={[0, 2.42, 0]} geometry={kit.display} material={m.steel} scale={[1.004, 0.05, 1.004]} />
          </group>
        ) : null
      }
      floorMat={["marble", "wood", "carpet", "carpet", "wood"]}
      half={[8.8, 8.8]}
      hit={[TOWER.radius * 2 + 6, H + 4, TOWER.radius * 2 + 6]}
      doorZ={radius(0) * 0.985}
      shellMode="spread"
      floorP={towerFloorProgress}
      roofP={(t) => easeOutQuart(span(t, PHASES.tower[1] - 1.1, PHASES.tower[1]))}
      roof={
        <>
          <mesh geometry={kit.topSlab} material={[m.white, m.whiteGloss]} castShadow />
          <mesh geometry={kit.topLed} material={m.led} />
          <mesh geometry={kit.crown} material={m.glass} renderOrder={2} />
          <mesh position={[0, H - TOP + 8, 0]} material={m.silver}>
            <cylinderGeometry args={[0.05, 0.42, 12, 12]} />
          </mesh>
        </>
      }
      shell={
        <>
          {kit.ribbons.map((g, i) => (
            <mesh key={i} ref={(r) => void (ribRefs.current[i] = r)} geometry={g} material={m.silver} castShadow visible={false} frustumCulled={false} />
          ))}
        </>
      }
    />
  );
}
