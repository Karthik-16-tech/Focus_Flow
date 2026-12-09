import * as THREE from "three";
import { CFG } from "./particleConfig";
import type { PointerState } from "./useHeadTracking";

const ray = new THREE.Raycaster();
const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
const hit = new THREE.Vector3();
const ndc = new THREE.Vector2();

/** Converts the pointer to a view-space point on the sculpture plane and damps it. */
export function createParticleInteraction() {
  const s = { view: new THREE.Vector2(99, 99), strength: 0, init: false };
  return {
    state: s,
    update(
      dt: number,
      p: PointerState,
      canvasRect: DOMRect,
      camera: THREE.Camera,
      planeZ: number,
      reduced: boolean,
    ) {
      if (reduced || p.isTouch || canvasRect.width <= 0 || canvasRect.height <= 0) {
        s.strength = THREE.MathUtils.damp(s.strength, 0, CFG.recoveryDamping, dt);
        return;
      }

      ndc.set(
        ((p.clientX - canvasRect.left) / canvasRect.width) * 2 - 1,
        -(((p.clientY - canvasRect.top) / canvasRect.height) * 2 - 1),
      );
      const inside = Math.abs(ndc.x) <= 1 && Math.abs(ndc.y) <= 1;
      const recent = performance.now() - p.lastMove < 1200;
      const target = p.active && inside && recent ? 1 : 0;

      ray.setFromCamera(ndc, camera);
      plane.constant = -planeZ;
      if (ray.ray.intersectPlane(plane, hit)) {
        hit.applyMatrix4(camera.matrixWorldInverse);
        if (!s.init) {
          s.view.set(hit.x, hit.y);
          s.init = true;
        } else {
          s.view.x = THREE.MathUtils.damp(s.view.x, hit.x, CFG.mouseDamping, dt);
          s.view.y = THREE.MathUtils.damp(s.view.y, hit.y, CFG.mouseDamping, dt);
        }
      }

      const lambda = target > s.strength ? CFG.mouseDamping : CFG.recoveryDamping;
      s.strength = THREE.MathUtils.damp(s.strength, target, lambda, dt);
    },
  };
}
