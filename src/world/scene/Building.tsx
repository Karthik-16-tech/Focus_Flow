import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { mats, type MatKey } from "../materials";
import { offset, resample, roofShell, roundedRect, skirt, slab, strut, wall } from "../geometry";
import { FLOOR_H, PLAZA_FOCUS, type BuildingDef, type FloorKind } from "../data";
import { floorProgress, roofProgress } from "../timeline";
import { Structure } from "./Structure";
import { useWorld } from "../store";

const FINISH: Record<FloorKind, MatKey> = {
  reception: "marble",
  library: "wood",
  gallery: "marble",
  expo: "whiteGloss",
  analytics: "carpet",
  office: "carpet",
  interview: "wood",
  studio: "whiteGloss",
  editing: "carpet",
  lounge: "wood",
  conference: "wood",
};

function Card({ def }: { def: BuildingDef }) {
  const enter = useWorld((s) => s.enter);
  return (
    <button type="button" className="ff-card" data-testid={`card-${def.id}`} onClick={() => enter(def.id)}>
      <span className="ff-card-title">
        <span className="ff-card-dot" style={{ background: def.accent }} />
        {def.name}
      </span>
      <span className="ff-card-tag">{def.tagline}</span>
      <span className="ff-card-row">
        <span className="ff-card-bar">
          <span style={{ width: `${(def.floorsDone / 5) * 100}%`, background: def.accent }} />
        </span>
        <span className="ff-card-count">{def.floorsDone}/5 Floors</span>
      </span>
      <span className="ff-card-stem" />
    </button>
  );
}

export function Building({ def, index }: { def: BuildingDef; index: number }) {
  const m = mats();
  const [hx, hz] = def.half;
  const rotY = Math.atan2(PLAZA_FOCUS[0] - def.position[0], PLAZA_FOCUS[2] - def.position[2]);

  const kit = useMemo(() => {
    const outline = resample(roundedRect(hx, hz, def.corner), 80);
    const slabG = slab(offset(outline, 1.0), 0.55, 0.14);
    const glassG = wall(outline, 0, FLOOR_H - 0.55);
    const finishG = slab(offset(outline, -0.15), 0.05, 0);
    finishG.translate(0, 0.04, 0);
    const ledG = wall(offset(outline, 1.03), -0.4, -0.16);
    const coveG = wall(offset(outline, -0.5), FLOOR_H - 0.57, FLOOR_H - 0.57, offset(outline, -2.2));

    // mullions: one merged mesh per storey
    const unit = new THREE.BoxGeometry(0.1, FLOOR_H - 0.55, 0.22);
    const pieces: THREE.BufferGeometry[] = [];
    for (let i = 0; i < outline.length; i += 2) {
      const a = outline[(i - 1 + outline.length) % outline.length]!;
      const b = outline[(i + 1) % outline.length]!;
      const p = outline[i]!;
      const g = unit.clone();
      g.rotateY(-Math.atan2(b[1] - a[1], b[0] - a[0]));
      g.translate(p[0], (FLOOR_H - 0.55) / 2, p[1]);
      pieces.push(g);
    }
    const band = wall(offset(outline, 0.06), 2.5, 2.62);
    const mullionG = mergeGeometries([...pieces, band.index ? band.toNonIndexed() : band].map((g) => (g.index ? g.toNonIndexed() : g)).map((g) => {
      g.deleteAttribute("uv");
      return g;
    }))!;

    const { lift, curl, wave } = def.roof;
    const h = (x: number, z: number) => {
      const f = Math.max(0, (z + hz) / (2 * hz));
      return 0.7 + lift * Math.pow(f, 1.9) + curl * (x / hx) * (0.35 + 0.65 * f) + wave * Math.sin((x / hx) * Math.PI) * 0.6;
    };
    const rim = offset(outline, 3.4);
    const roofG = roofShell(rim, h, 1.2, 12);
    const clerestoryG = skirt(outline, 0, h);
    const topSlabG = slab(offset(outline, 1.0), 0.5, 0.14);
    const roofLedG = wall(offset(outline, 1.03), -0.36, -0.14);

    // champagne-gold raking columns under the front canopy
    const cols: THREE.Matrix4[] = [];
    const total = FLOOR_H * 5;
    const foot = offset(outline, 1.7);
    const head = offset(outline, 3.0);
    for (let i = 0; i < outline.length; i += 5) {
      const fp = foot[i]!;
      if (fp[1] < hz * 0.1) continue;
      if (Math.abs(fp[0]) < 5 && fp[1] > hz) continue; // keep the entrance clear
      const hp = head[i]!;
      cols.push(strut(new THREE.Vector3(fp[0], 0, fp[1]), new THREE.Vector3(hp[0], total + h(hp[0], hp[1]) + 0.1, hp[1]), 0.5));
    }
    return { finishG, slabG, glassG, ledG, coveG, mullionG, roofG, clerestoryG, topSlabG, roofLedG, cols };
  }, [def, hx, hz]);

  const colRef = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const c = colRef.current;
    if (!c) return;
    kit.cols.forEach((mat, i) => c.setMatrixAt(i, mat));
    c.instanceMatrix.needsUpdate = true;
    c.computeBoundingSphere();
  }, [kit]);

  const five = <T,>(v: T) => [v, v, v, v, v];

  return (
    <Structure
      id={def.id}
      position={def.position}
      rotY={rotY}
      floorH={FLOOR_H}
      floors={def.floors}
      slabGeo={five(kit.slabG)}
      glassGeo={five(kit.glassG)}
      ledGeo={five(kit.ledG)}
      coveGeo={five(kit.coveG)}
      finishGeo={five(kit.finishG)}
      facadeExtra={() => <mesh geometry={kit.mullionG} material={m.steel} castShadow />}
      floorMat={def.floors.map((f) => FINISH[f.kind])}
      half={[hx - 1.6, hz - 1.4]}
      hit={[hx * 2 + 4, FLOOR_H * 5 + 6, hz * 2 + 4]}
      doorZ={hz}
      shellMode="slide"
      floorP={(t, i) => floorProgress(t, index, i)}
      roofP={(t) => roofProgress(t, index)}
      roof={
        <>
          <mesh geometry={kit.topSlabG} material={[m.white, m.whiteGloss]} castShadow receiveShadow />
          <mesh geometry={kit.roofLedG} material={m.led} />
          <mesh geometry={kit.clerestoryG} material={m.glass} renderOrder={2} />
          <mesh geometry={kit.roofG} material={m.silver} castShadow receiveShadow />
        </>
      }
      shell={
        <instancedMesh ref={colRef} args={[undefined, m.gold, kit.cols.length]} castShadow>
          <cylinderGeometry args={[0.5, 0.5, 1, 14]} />
        </instancedMesh>
      }
      card={<Card def={def} />}
    />
  );
}
