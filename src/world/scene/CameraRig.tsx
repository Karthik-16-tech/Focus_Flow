import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitImpl } from "three-stdlib";
import { BUILDINGS, FLOOR_H, PLAZA_FOCUS, TOWER, type BuildingId } from "../data";
import { live, useWorld } from "../store";
import { BUILD_DURATION, easeInOutCubic, easeInOutSine } from "../timeline";
import { GAP } from "./Structure";

// Every camera move is a spline: the camera dollies, orbits and cranes along
// a continuous path and never cuts or teleports.

interface Frame {
  c: THREE.Vector3;
  f: THREE.Vector3;
  r: THREE.Vector3;
  hz: number;
  fh: number;
}

function frameOf(id: BuildingId): Frame {
  if (id === "tower") {
    return { c: new THREE.Vector3(...TOWER.position), f: new THREE.Vector3(0, 0, 1), r: new THREE.Vector3(1, 0, 0), hz: TOWER.radius, fh: TOWER.floorH };
  }
  const b = BUILDINGS.find((x) => x.id === id)!;
  const rot = Math.atan2(PLAZA_FOCUS[0] - b.position[0], PLAZA_FOCUS[2] - b.position[2]);
  const f = new THREE.Vector3(Math.sin(rot), 0, Math.cos(rot));
  // camera drifts toward the open side of the campus
  const r = new THREE.Vector3(f.z, 0, -f.x).multiplyScalar(b.position[0] < 0 ? 1 : -1);
  return { c: new THREE.Vector3(...b.position), f, r, hz: b.half[1], fh: FLOOR_H };
}

const at = (fr: Frame, fwd: number, right: number, up: number) =>
  fr.c.clone().addScaledVector(fr.f, fwd).addScaledVector(fr.r, right).add(new THREE.Vector3(0, up, 0));

export function overviewPose(aspect: number) {
  const k = Math.max(1, 1.55 / aspect);
  return { pos: new THREE.Vector3(0, 112 * k, 4 + 262 * k), look: new THREE.Vector3(0, 9, 2) };
}

interface Move {
  pos: THREE.CatmullRomCurve3;
  look: THREE.CatmullRomCurve3;
  dur: number;
  u: number;
}

export function CameraRig() {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const controls = useRef<OrbitImpl>(null);
  const move = useRef<Move | null>(null);
  const look = useRef(new THREE.Vector3(0, 8, 0));
  const shot = useWorld((s) => s.shot);
  const mode = useWorld((s) => s.mode);
  const aspect = size.width / Math.max(1, size.height);

  const intro = useMemo(() => {
    const o = overviewPose(aspect);
    return {
      pos: new THREE.CatmullRomCurve3(
        [new THREE.Vector3(-210, 22, 270), new THREE.Vector3(-150, 34, 236), new THREE.Vector3(-60, 92, 226), new THREE.Vector3(64, 96, 214), o.pos],
        false,
        "centripetal",
      ),
      look: new THREE.CatmullRomCurve3([new THREE.Vector3(0, 4, 10), new THREE.Vector3(0, 8, 4), new THREE.Vector3(0, 16, -6), o.look], false, "centripetal"),
    };
  }, [aspect]);

  // start a new move whenever the store asks for one
  useEffect(() => {
    const s = useWorld.getState();
    if (s.mode === "build" || !s.active) {
      move.current = null;
      return;
    }
    const fr = frameOf(s.active);
    const cur = camera.position.clone();
    const curLook = look.current.clone();
    const stack = 4 * (fr.fh + GAP) + fr.fh;
    let pos: THREE.Vector3[] = [];
    let lk: THREE.Vector3[] = [];
    let dur = 4;
    if (s.mode === "entering") {
      pos = [cur, at(fr, fr.hz + 62, 30, 34), at(fr, fr.hz + 26, 6, 6.5), at(fr, fr.hz + 8, 0, 2.7), at(fr, fr.hz - 6.5, 0, 2.3)];
      lk = [curLook, at(fr, 0, 0, 13), at(fr, 0, 0, 6), at(fr, 0, 0, 2.4), at(fr, -fr.hz * 0.55, 0, 1.7)];
      dur = 8;
    } else if (s.mode === "exploded") {
      pos = [cur, at(fr, fr.hz + 34, 10, 20 + stack * 0.2), at(fr, fr.hz + stack * 1.25, stack * 0.85, stack * 1.05)];
      lk = [curLook, at(fr, 0, 0, stack * 0.3), at(fr, 0, 6, stack * 0.48)];
      dur = 4.6;
    } else if (s.mode === "floor") {
      const y0 = s.floor * (fr.fh + GAP);
      const dest = at(fr, fr.hz + 15, 9, y0 + 12.5);
      const mid = cur.clone().lerp(dest, 0.5).addScaledVector(fr.f, 16);
      mid.y = Math.max(mid.y, y0 + 16);
      pos = [cur, mid, dest];
      lk = [curLook, at(fr, 0, 0, y0 + 4), at(fr, -3, 0, y0 + 0.8)];
      dur = 4;
    } else if (s.mode === "leaving") {
      const o = overviewPose(aspect);
      pos = [cur, at(fr, fr.hz + 46, 14, 38), o.pos.clone().lerp(at(fr, fr.hz + 70, 20, 60), 0.35), o.pos];
      lk = [curLook, at(fr, 0, 0, 14), o.look.clone().lerp(fr.c, 0.3), o.look];
      dur = 5.5;
    } else return;
    move.current = {
      pos: new THREE.CatmullRomCurve3(pos, false, "centripetal"),
      look: new THREE.CatmullRomCurve3(lk, false, "centripetal"),
      dur,
      u: 0,
    };
    if (controls.current) controls.current.enabled = false;
  }, [shot, camera, aspect]);

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.1) * live.warp;
    const s = useWorld.getState();
    const c = controls.current;
    if (s.mode === "build") {
      const u = easeInOutSine(Math.min(1, live.t / BUILD_DURATION));
      intro.pos.getPoint(u, camera.position);
      intro.look.getPoint(u, look.current);
      camera.lookAt(look.current);
      if (c) c.enabled = false;
      return;
    }
    const mv = move.current;
    if (mv) {
      mv.u = Math.min(1, mv.u + dt / mv.dur);
      const e = easeInOutCubic(mv.u);
      mv.pos.getPoint(e, camera.position);
      mv.look.getPoint(e, look.current);
      camera.lookAt(look.current);
      if (mv.u >= 1) {
        move.current = null;
        s.arrive();
        if (c) {
          c.target.copy(look.current);
          c.update();
        }
      }
      return;
    }
    if (c && !c.enabled) {
      c.target.copy(look.current);
      c.enabled = true;
      c.update();
    }
    if (c) look.current.copy(c.target);
  });

  // when the build film ends, hand over exactly at the reference composition
  useEffect(() => {
    if (mode === "overview" && !move.current) {
      const o = overviewPose(aspect);
      if (live.t >= BUILD_DURATION && camera.position.distanceTo(o.pos) < 1) look.current.copy(o.look);
    }
  }, [mode, aspect, camera]);

  const inside = mode === "reception";
  return (
    <OrbitControls
      ref={controls}
      enabled={false}
      enablePan={false}
      enableDamping
      dampingFactor={0.06}
      rotateSpeed={0.45}
      zoomSpeed={0.6}
      minDistance={inside ? 4 : 24}
      maxDistance={inside ? 30 : 900}
      minPolarAngle={inside ? 1.2 : 0.25}
      maxPolarAngle={inside ? 1.62 : 1.45}
    />
  );
}
