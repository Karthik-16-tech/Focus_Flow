import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { mats, setGlow } from "../materials";
import { flatPath, offset, resample, ringSector, roundedRect, slab, wall } from "../geometry";
import { BUILDINGS, PLAZA_FOCUS, TOWER } from "../data";
import { live } from "../store";
import { BUILD_DURATION, easeInOutCubic, easeOutCubic, easeOutQuart, phase, span } from "../timeline";

export const FOUNTAIN: [number, number] = [0, 40];
const BASE_Z = -4;

const TREES: [number, number, number][] = [
  [-84, -2, 1.0], [84, -2, 1.05], [-80, -20, 0.85], [80, -20, 0.9],
  [-18, -74, 0.95], [18, -74, 1.0], [0, -78, 1.15],
  [-72, 60, 1.0], [-58, 66, 0.85], [-30, 68, 0.95], [30, 68, 0.9], [58, 66, 1.0], [72, 60, 0.85],
  [-24, 56, 0.8], [24, 56, 0.8], [-27, 6, 1.0], [27, 6, 0.95],
  [-70, -70, 1.05], [70, -70, 1.0], [-22, -48, 0.85], [22, -48, 0.85],
];
const LAMPS: [number, number][] = [
  [-12, 62], [12, 62], [-20, 30], [20, 30], [-9, 18], [9, 18], [-30, 44], [30, 44], [-46, -8], [46, -8], [-14, -44], [14, -44],
];
const BENCHES: [number, number, number][] = [0.6, 1.25, 1.9, 2.55, -0.45, 3.6].map((a) => [
  FOUNTAIN[0] + Math.cos(a) * 16.4,
  FOUNTAIN[1] + Math.sin(a) * 16.4,
  -a + Math.PI / 2,
]);

export function Campus() {
  const m = mats();
  const base = useRef<THREE.Group>(null);
  const hard = useRef<THREE.Group>(null);
  const fountain = useRef<THREE.Group>(null);
  const jets = useRef<THREE.Group>(null);
  const soft = useRef<THREE.Group>(null);
  const props = useRef<THREE.Group>(null);
  const trunks = useRef<THREE.InstancedMesh>(null);
  const crowns = useRef<THREE.InstancedMesh>(null);
  const crowns2 = useRef<THREE.InstancedMesh>(null);
  const lamps = useRef<THREE.InstancedMesh>(null);
  const lampHeads = useRef<THREE.InstancedMesh>(null);
  const lastTree = useRef(-1);

  const g = useMemo(() => {
    const outer = resample(roundedRect(95, 83, 50, 14), 120);
    const inner = resample(roundedRect(92, 80, 48, 14), 120);
    const plinth = slab(outer, 1.7, 0.2);
    const deck = slab(inner, 1.5, 0.18);
    const rim = wall(offset(inner, 0.05), -1.5, -1.28);
    const rim2 = wall(offset(outer, 0.05), -3.02, -2.86);

    // curved paths from the fountain ring to every entrance
    const paths: THREE.BufferGeometry[] = [];
    const ring = (x: number, z: number, r: number) => {
      const dx = x - FOUNTAIN[0];
      const dz = z - FOUNTAIN[1];
      const l = Math.hypot(dx, dz);
      return new THREE.Vector3(FOUNTAIN[0] + (dx / l) * r, 0, FOUNTAIN[1] + (dz / l) * r);
    };
    for (const b of BUILDINGS) {
      const rot = Math.atan2(PLAZA_FOCUS[0] - b.position[0], PLAZA_FOCUS[2] - b.position[2]);
      const door = new THREE.Vector3(b.position[0] + Math.sin(rot) * (b.half[1] + 1), 0, b.position[2] + Math.cos(rot) * (b.half[1] + 1));
      const lead = new THREE.Vector3(b.position[0] + Math.sin(rot) * (b.half[1] + 14), 0, b.position[2] + Math.cos(rot) * (b.half[1] + 14));
      const side = Math.sign(b.position[0]);
      const mid = new THREE.Vector3(side * 20, 0, b.position[2] > 0 ? 30 : 6);
      const start = ring(mid.x, mid.z, 18.5);
      paths.push(flatPath(new THREE.CatmullRomCurve3([start, mid, lead, door], false, "centripetal"), 4.4, 0.035, 48));
    }
    paths.push(flatPath(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 21.5), new THREE.Vector3(0, 0, 12), new THREE.Vector3(0, 0, TOWER.position[2] + 16.5)]), 7, 0.035, 12));
    paths.push(flatPath(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 58.5), new THREE.Vector3(0, 0, 68), new THREE.Vector3(0, 0, 76)]), 18, 0.035, 8));

    const plazaRing = ringSector(12.6, 19, 0, Math.PI * 2, 0.05, 72);
    const plazaLed = ringSector(19, 19.25, 0, Math.PI * 2, 0.07, 72);
    const deg = Math.PI / 180;
    const beds: [number, number][] = [
      [102, 190],
      [226, 254],
      [286, 314],
      [350, 438],
    ];
    const lawns = beds.map(([a, b]) => ringSector(21, 31, a * deg, b * deg, 0.35, 28));
    const hedges = beds.map(([a, b]) => ringSector(31, 32, a * deg, b * deg, 1.0, 28));
    const basin = ringSector(11.2, 12.6, 0, Math.PI * 2, 1.0, 72);
    const basinLed = wall(
      Array.from({ length: 72 }, (_, i) => [Math.cos((i / 72) * Math.PI * 2) * 12.66, Math.sin((i / 72) * Math.PI * 2) * 12.66] as [number, number]),
      0.12,
      0.3,
    );
    const innerRing = ringSector(3.4, 4.2, 0, Math.PI * 2, 1.5, 48);
    return { plinth, deck, rim, rim2, paths, plazaRing, plazaLed, lawns, hedges, basin, basinLed, innerRing };
  }, []);

  useLayoutEffect(() => {
    const mat = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    LAMPS.forEach(([x, z], i) => {
      lamps.current?.setMatrixAt(i, mat.compose(new THREE.Vector3(x, 2.4, z), q, new THREE.Vector3(0.14, 4.8, 0.14)));
      lampHeads.current?.setMatrixAt(i, mat.compose(new THREE.Vector3(x, 4.9, z), q, new THREE.Vector3(0.9, 0.12, 0.9)));
    });
    if (lamps.current) lamps.current.instanceMatrix.needsUpdate = true;
    if (lampHeads.current) lampHeads.current.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame((state) => {
    const t = live.t;
    const done = t >= BUILD_DURATION;
    const f = done ? 1 : easeOutQuart(span(t, 2, 3.2));
    if (base.current) {
      base.current.visible = f > 0.001;
      base.current.position.y = -(1 - f) * 9;
    }
    const h = done ? 1 : easeOutCubic(span(t, 2.9, 3.8));
    if (hard.current) {
      hard.current.visible = h > 0.001;
      hard.current.position.y = -(1 - h) * 0.6;
    }
    const fo = done ? 1 : easeOutQuart(span(t, 3.1, 4));
    if (fountain.current) {
      fountain.current.visible = fo > 0.001;
      fountain.current.position.y = -(1 - fo) * 2.2;
    }
    const s = done ? 1 : easeOutCubic(span(t, 3.3, 4));
    if (soft.current) {
      soft.current.visible = s > 0.001;
      soft.current.scale.y = Math.max(0.001, s);
    }
    const l = done ? 1 : phase(t, "landscape");
    if (props.current) {
      const pp = easeOutQuart(span(l, 0.35, 1));
      props.current.visible = pp > 0.001;
      props.current.scale.y = Math.max(0.001, pp);
    }
    if (l !== lastTree.current && trunks.current && crowns.current && crowns2.current) {
      lastTree.current = l;
      const mat = new THREE.Matrix4();
      const q = new THREE.Quaternion();
      TREES.forEach(([x, z, sc], i) => {
        const k = easeOutCubic(span(l, (i / TREES.length) * 0.5, (i / TREES.length) * 0.5 + 0.5)) * sc;
        const kk = Math.max(0.0001, k);
        trunks.current!.setMatrixAt(i, mat.compose(new THREE.Vector3(x, 2.4 * kk, z), q, new THREE.Vector3(0.5 * kk, 4.8 * kk, 0.5 * kk)));
        crowns.current!.setMatrixAt(i, mat.compose(new THREE.Vector3(x, 7 * kk, z), q, new THREE.Vector3(7 * kk, 6.4 * kk, 7 * kk)));
        crowns2.current!.setMatrixAt(i * 2, mat.compose(new THREE.Vector3(x + 1.7 * kk, 8.6 * kk, z + 0.9 * kk), q, new THREE.Vector3(4.2 * kk, 3.8 * kk, 4.2 * kk)));
        crowns2.current!.setMatrixAt(i * 2 + 1, mat.compose(new THREE.Vector3(x - 1.5 * kk, 6.2 * kk, z - 1.2 * kk), q, new THREE.Vector3(4.4 * kk, 3.6 * kk, 4.4 * kk)));
      });
      trunks.current.instanceMatrix.needsUpdate = true;
      crowns.current.instanceMatrix.needsUpdate = true;
      crowns2.current.instanceMatrix.needsUpdate = true;
      trunks.current.visible = crowns.current.visible = crowns2.current.visible = l > 0;
    }
    const glow = done ? 1 : easeInOutCubic(phase(t, "lights"));
    setGlow(glow);
    if (jets.current) {
      jets.current.visible = glow > 0.01;
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.7) * 0.04;
      jets.current.scale.set(1, Math.max(0.001, glow * pulse), 1);
    }
    if (m.water.bumpMap) m.water.bumpMap.offset.set(state.clock.elapsedTime * 0.012, state.clock.elapsedTime * 0.02);
  });

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -3.02, 0]} material={m.ground} receiveShadow>
        <circleGeometry args={[1400, 64]} />
      </mesh>

      <group ref={base} visible={false} position={[0, 0, BASE_Z]}>
        <mesh geometry={g.plinth} position={[0, -1.3, 0]} material={[m.white, m.whiteGloss]} castShadow receiveShadow />
        <mesh geometry={g.deck} material={[m.stone, m.whiteGloss]} castShadow receiveShadow />
        <mesh geometry={g.rim} material={m.led} />
        <mesh geometry={g.rim2} material={m.led} />
        {/* entrance staircase */}
        <group position={[0, 0, 80]}>
          {Array.from({ length: 6 }, (_, i) => (
            <group key={i} position={[0, -0.25 - i * 0.5, 0.9 + i * 1.6]}>
              <mesh material={m.whiteGloss} castShadow receiveShadow>
                <boxGeometry args={[38 + i * 1.2, 0.5, 1.7]} />
              </mesh>
              <mesh position={[0, -0.2, 0.86]} material={m.led}>
                <boxGeometry args={[37.6 + i * 1.2, 0.06, 0.03]} />
              </mesh>
            </group>
          ))}
          {[-1, 1].map((sx) => (
            <mesh key={sx} position={[sx * 23.4, -1.1, 5]} material={m.white} castShadow receiveShadow>
              <boxGeometry args={[2.2, 3.8, 11]} />
            </mesh>
          ))}
        </group>
      </group>

      <group ref={hard} visible={false}>
        {g.paths.map((p, i) => (
          <mesh key={i} geometry={p} material={m.path} receiveShadow />
        ))}
        <group position={[FOUNTAIN[0], 0, FOUNTAIN[1]]}>
          <mesh geometry={g.plazaRing} material={m.marble} receiveShadow />
          <mesh geometry={g.plazaLed} material={m.led} />
        </group>
      </group>

      <group ref={soft} visible={false} position={[FOUNTAIN[0], 0, FOUNTAIN[1]]}>
        {g.lawns.map((p, i) => (
          <mesh key={i} geometry={p} material={[m.grass, m.white]} receiveShadow />
        ))}
        {g.hedges.map((p, i) => (
          <mesh key={i} geometry={p} material={m.foliage} castShadow receiveShadow />
        ))}
      </group>

      <group ref={fountain} visible={false} position={[FOUNTAIN[0], 0, FOUNTAIN[1]]}>
        <mesh geometry={g.basin} material={[m.marble, m.whiteGloss]} castShadow receiveShadow />
        <mesh geometry={g.basinLed} material={m.led} />
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.72, 0]} material={m.water}>
          <circleGeometry args={[11.25, 72]} />
        </mesh>
        <mesh geometry={g.innerRing} material={[m.marble, m.whiteGloss]} castShadow />
        <mesh rotation-x={-Math.PI / 2} position={[0, 1.32, 0]} material={m.water}>
          <circleGeometry args={[3.45, 40]} />
        </mesh>
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.76, 0]} material={m.led}>
          <ringGeometry args={[7.2, 7.45, 72]} />
        </mesh>
        <group ref={jets} position={[0, 1.3, 0]}>
          <mesh position={[0, 3.4, 0]} material={m.jet}>
            <cylinderGeometry args={[0.1, 0.34, 6.8, 12, 1, true]} />
          </mesh>
          {Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 2.2, 1.5, Math.sin(a) * 2.2]} rotation={[Math.sin(a) * 0.28, 0, -Math.cos(a) * 0.28]} material={m.jet}>
                <cylinderGeometry args={[0.05, 0.12, 3.2, 8, 1, true]} />
              </mesh>
            );
          })}
          {Array.from({ length: 16 }, (_, i) => {
            const a = (i / 16) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 8.6, -0.1, Math.sin(a) * 8.6]} rotation={[-Math.sin(a) * 0.4, 0, Math.cos(a) * 0.4]} material={m.jet}>
                <cylinderGeometry args={[0.04, 0.08, 2.4, 6, 1, true]} />
              </mesh>
            );
          })}
        </group>
      </group>

      <instancedMesh ref={trunks} args={[undefined, m.trunk, TREES.length]} castShadow visible={false} frustumCulled={false}>
        <cylinderGeometry args={[0.35, 0.5, 1, 8]} />
      </instancedMesh>
      <instancedMesh ref={crowns} args={[undefined, m.foliage, TREES.length]} castShadow visible={false} frustumCulled={false}>
        <icosahedronGeometry args={[0.5, 2]} />
      </instancedMesh>
      <instancedMesh ref={crowns2} args={[undefined, m.foliageLight, TREES.length * 2]} castShadow visible={false} frustumCulled={false}>
        <icosahedronGeometry args={[0.5, 1]} />
      </instancedMesh>

      <group ref={props} visible={false}>
        <instancedMesh ref={lamps} args={[undefined, m.steel, LAMPS.length]} castShadow frustumCulled={false}>
          <cylinderGeometry args={[0.5, 0.5, 1, 8]} />
        </instancedMesh>
        <instancedMesh ref={lampHeads} args={[undefined, m.warm, LAMPS.length]} frustumCulled={false}>
          <cylinderGeometry args={[0.5, 0.5, 1, 16]} />
        </instancedMesh>
        {BENCHES.map(([x, z, r], i) => (
          <group key={i} position={[x, 0, z]} rotation-y={r}>
            <mesh position={[0, 0.5, 0]} material={m.wood} castShadow>
              <boxGeometry args={[3.4, 0.12, 0.8]} />
            </mesh>
            {[-1.3, 1.3].map((bx) => (
              <mesh key={bx} position={[bx, 0.24, 0]} material={m.whiteGloss} castShadow>
                <boxGeometry args={[0.25, 0.46, 0.8]} />
              </mesh>
            ))}
          </group>
        ))}
        {/* two digital wayfinding kiosks flanking the arrival path */}
        {[-1, 1].map((sx) => (
          <group key={sx} position={[sx * 15, 0, 64]} rotation-y={sx * -0.28}>
            <mesh position={[0, 0.12, 0]} material={m.steel} castShadow>
              <boxGeometry args={[2.6, 0.24, 1.1]} />
            </mesh>
            <mesh position={[0, 2.5, 0]} material={m.dark} castShadow>
              <boxGeometry args={[2.2, 4.6, 0.36]} />
            </mesh>
            <mesh position={[0, 2.7, 0.19]} material={sx < 0 ? m.screenGrid : m.screenMap}>
              <planeGeometry args={[1.9, 3.4]} />
            </mesh>
            <mesh position={[0, 4.86, 0]} material={m.led}>
              <boxGeometry args={[2.24, 0.08, 0.4]} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
