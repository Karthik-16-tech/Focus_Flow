import { useEffect, useRef } from "react";
import * as THREE from "three";
import { CFG } from "./particleConfig";

export type PointerState = {
  clientX: number;
  clientY: number;
  x: number;
  y: number;
  active: boolean;
  isTouch: boolean;
  lastMove: number;
};

export function usePointer() {
  const ref = useRef<PointerState>({
    clientX: 0,
    clientY: 0,
    x: 0,
    y: 0,
    active: false,
    isTouch: false,
    lastMove: 0,
  });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        ref.current.isTouch = true;
        ref.current.active = false;
        return;
      }
      ref.current.isTouch = false;
      ref.current.clientX = e.clientX;
      ref.current.clientY = e.clientY;
      ref.current.x = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      ref.current.y = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
      ref.current.active = true;
      ref.current.lastMove = performance.now();
    };
    const onLeave = () => {
      ref.current.active = false;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave, { passive: true });
    window.addEventListener("blur", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, []);

  return ref;
}

export function createHeadTracker() {
  const state = { yaw: 0, pitch: 0 };
  return {
    state,
    update(
      dt: number,
      elapsedTime: number,
      p: PointerState,
      headNdc: { x: number; y: number },
      reduced: boolean,
    ) {
      if (reduced || p.isTouch) {
        state.yaw = THREE.MathUtils.damp(state.yaw, 0, CFG.headSpeed, dt);
        state.pitch = THREE.MathUtils.damp(state.pitch, 0, CFG.headSpeed, dt);
        return;
      }
      const isIdle = !p.active || performance.now() - p.lastMove > CFG.idleTimeout * 1000;
      let targetYaw: number;
      let targetPitch: number;
      if (isIdle) {
        targetYaw = Math.sin(elapsedTime * 0.45) * CFG.idleYaw;
        targetPitch = Math.sin(elapsedTime * 0.31 + 1.2) * CFG.idlePitch;
      } else {
        const dx = p.x - headNdc.x;
        const dy = p.y - headNdc.y;
        targetYaw = THREE.MathUtils.clamp(dx * CFG.maxYaw * 1.15, -CFG.maxYaw, CFG.maxYaw);
        targetPitch = THREE.MathUtils.clamp(-dy * CFG.maxPitch * 1.15, -CFG.maxPitch, CFG.maxPitch);
      }
      state.yaw = THREE.MathUtils.damp(state.yaw, targetYaw, CFG.headSpeed, dt);
      state.pitch = THREE.MathUtils.damp(state.pitch, targetPitch, CFG.headSpeed, dt);
    },
  };
}
