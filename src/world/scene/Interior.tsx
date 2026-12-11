import { memo, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import { layout, type Part, type Shape } from "../furniture";
import { mats, type MatKey } from "../materials";
import { HOTSPOTS, type FloorKind } from "../data";
import { useWorld } from "../store";

let shapes: Record<Shape, THREE.BufferGeometry> | null = null;
function unitShapes() {
  if (!shapes) {
    const cup = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.0, -0.5),
        new THREE.Vector2(0.3, -0.5),
        new THREE.Vector2(0.36, -0.42),
        new THREE.Vector2(0.5, 0.5),
        new THREE.Vector2(0.44, 0.5),
        new THREE.Vector2(0.32, -0.36),
        new THREE.Vector2(0, -0.36),
      ],
      20,
    );
    shapes = {
      box: new THREE.BoxGeometry(1, 1, 1),
      cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 24),
      sph: new THREE.IcosahedronGeometry(0.5, 2),
      cone: new THREE.ConeGeometry(0.5, 1, 20),
      cup,
    };
  }
  return shapes;
}

function Batch({ shape, mat, parts }: { shape: Shape; mat: MatKey; parts: Part[] }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const col = new THREE.Color();
    parts.forEach((p, i) => {
      m.setMatrixAt(i, p.matrix);
      if (p.color) m.setColorAt(i, col.set(p.color));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
  }, [parts]);
  const soft = mat === "glassIn";
  return (
    <instancedMesh
      ref={ref}
      args={[unitShapes()[shape], mats()[mat], parts.length]}
      castShadow={!soft}
      receiveShadow={!soft}
    />
  );
}

/** One furnished storey. Mounted only for the building the visitor is in. */
export const FloorInterior = memo(function FloorInterior({
  kind,
  hx,
  hz,
  interactive,
}: {
  kind: FloorKind;
  hx: number;
  hz: number;
  interactive: boolean;
}) {
  const { groups, spots } = useMemo(() => {
    const { parts, spots } = layout(kind, hx, hz);
    const map = new Map<string, { shape: Shape; mat: MatKey; parts: Part[] }>();
    for (const p of parts) {
      const key = `${p.shape}|${p.mat}`;
      let g = map.get(key);
      if (!g) map.set(key, (g = { shape: p.shape, mat: p.mat, parts: [] }));
      g.parts.push(p);
    }
    return { groups: [...map.entries()], spots };
  }, [kind, hx, hz]);
  const setPanel = useWorld((s) => s.setPanel);

  return (
    <group>
      {groups.map(([key, g]) => (
        <Batch key={key} shape={g.shape} mat={g.mat} parts={g.parts} />
      ))}
      {interactive &&
        spots.map((s) => (
          <Html key={s.key} position={s.pos} center zIndexRange={[30, 10]}>
            <button
              type="button"
              className="ff-spot"
              data-testid={`spot-${s.key}`}
              onClick={(e) => {
                e.stopPropagation();
                setPanel(s.key);
              }}
            >
              <span className="ff-spot-dot" />
              {HOTSPOTS[s.key]?.label}
            </button>
          </Html>
        ))}
    </group>
  );
});
