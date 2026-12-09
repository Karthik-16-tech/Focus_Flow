import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

// Dimensions in scene units (1 unit is roughly 10 cm).
const W = 3.0;
const D = 2.05;
const BASE_T = 0.07;
const LID_T = 0.04;
const LID_D = D - 0.02;
const HINGE_Y = BASE_T + 0.012;
export const SCREEN_W = 2.84;
export const SCREEN_H = SCREEN_W / 1.6;

/** Handles the scene animates every frame. Filled in by <Laptop>. */
export type LaptopRig = {
  root: THREE.Group | null;
  lid: THREE.Group | null;
  logo: THREE.MeshBasicMaterial | null;
  demo: THREE.MeshBasicMaterial | null;
  slides: (THREE.MeshBasicMaterial | null)[];
  glow: THREE.PointLight | null;
};
export const createRig = (): LaptopRig => ({
  root: null,
  lid: null,
  logo: null,
  demo: null,
  slides: [null, null, null],
  glow: null,
});

function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2,
    y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** Bevelled slab lying flat: width along x, depth along z, y from 0 to thickness. */
function slab(w: number, d: number, t: number, r: number, bevel: number, curve = 8) {
  const g = new THREE.ExtrudeGeometry(
    roundedRect(w - 2 * bevel, d - 2 * bevel, Math.max(r - bevel, 0.001)),
    {
      depth: t - 2 * bevel,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 3,
      curveSegments: curve,
    },
  );
  g.rotateX(-Math.PI / 2);
  g.translate(0, bevel, 0);
  return g;
}

/** Flat rounded panel lying on the base, facing up. */
function panel(w: number, d: number, r: number) {
  const g = new THREE.ShapeGeometry(roundedRect(w, d, r), 12);
  g.rotateX(-Math.PI / 2);
  return g;
}

const KEY_ROWS: readonly (readonly number[])[] = [
  Array.from({ length: 14 }, () => 14.5 / 14),
  [...Array.from({ length: 13 }, () => 1), 1.5],
  [1.5, ...Array.from({ length: 13 }, () => 1)],
  [1.75, ...Array.from({ length: 11 }, () => 1), 1.75],
  [2.25, ...Array.from({ length: 10 }, () => 1), 2.25],
  [1, 1, 1, 1.25, 5.5, 1.25, 1, 1, 1.5],
];
const KEYS_W = 2.36;
const KEY_U = KEYS_W / 14.5;
const KEY_GAP = 0.016;
const KEY_H = 0.012;

function keyMatrices() {
  const out: THREE.Matrix4[] = [];
  const m = new THREE.Matrix4();
  let z = -0.8;
  KEY_ROWS.forEach((row, r) => {
    const depth = r === 0 ? 0.082 : KEY_U - KEY_GAP;
    let x = -KEYS_W / 2;
    for (const units of row) {
      const w = units * KEY_U;
      m.makeScale(w - KEY_GAP, KEY_H, depth);
      m.setPosition(x + w / 2, HINGE_Y - 0.004 - KEY_H, z + depth / 2);
      out.push(m.clone());
      x += w;
    }
    z += depth + KEY_GAP;
  });
  return out;
}

type Props = {
  rig: LaptopRig;
  logoTexture: THREE.Texture;
  demoTexture: THREE.Texture;
  slideTextures: readonly THREE.Texture[];
};

export function Laptop({ rig, logoTexture, demoTexture, slideTextures }: Props) {
  const keys = useRef<THREE.InstancedMesh>(null);

  const geo = useMemo(
    () => ({
      base: slab(W, D, BASE_T, 0.15, 0.014),
      lid: slab(W, LID_D, LID_T, 0.15, 0.011),
      well: panel(KEYS_W + 0.06, 0.95, 0.045),
      trackpad: panel(1.18, 0.66, 0.05),
      bezel: new THREE.ShapeGeometry(roundedRect(W - 0.04, LID_D - 0.04, 0.135), 14),
      display: new THREE.PlaneGeometry(SCREEN_W, SCREEN_H),
      key: slab(1, 1, 1, 0.12, 0.04, 4),
      hinge: new THREE.CylinderGeometry(0.03, 0.03, W * 0.8, 24, 1),
      foot: new THREE.CylinderGeometry(0.07, 0.07, 0.012, 20),
    }),
    [],
  );
  const matrices = useMemo(keyMatrices, []);

  const mat = useMemo(() => {
    const aluminium = new THREE.MeshPhysicalMaterial({
      color: "#c2c8d1",
      metalness: 1,
      roughness: 0.3,
      clearcoat: 0.25,
      clearcoatRoughness: 0.5,
      envMapIntensity: 1.15,
    });
    return {
      aluminium,
      trackpad: new THREE.MeshPhysicalMaterial({
        color: "#b7bdc7",
        metalness: 1,
        roughness: 0.2,
        envMapIntensity: 1.1,
      }),
      well: new THREE.MeshStandardMaterial({ color: "#0c0d10", metalness: 0.2, roughness: 0.75 }),
      key: new THREE.MeshStandardMaterial({ color: "#17181c", metalness: 0.1, roughness: 0.5 }),
      dark: new THREE.MeshStandardMaterial({ color: "#1c1d22", metalness: 0.9, roughness: 0.4 }),
      bezel: new THREE.MeshPhysicalMaterial({
        color: "#050608",
        metalness: 0,
        roughness: 0.12,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        envMapIntensity: 0.9,
      }),
      black: new THREE.MeshBasicMaterial({ color: "#020203" }),
      glass: new THREE.MeshPhysicalMaterial({
        color: "#000000",
        metalness: 1,
        roughness: 0.06,
        transparent: true,
        opacity: 0.1,
        envMapIntensity: 1.4,
        depthWrite: false,
      }),
      mark: new THREE.MeshPhysicalMaterial({
        color: "#eef1f6",
        metalness: 1,
        roughness: 0.06,
        envMapIntensity: 1.5,
      }),
    };
  }, []);

  useLayoutEffect(() => {
    const mesh = keys.current;
    if (!mesh) return;
    matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.instanceMatrix.needsUpdate = true;
  }, [matrices]);

  const screenZ = LID_D / 2 + 0.018;

  return (
    <group
      ref={(g) => {
        rig.root = g;
      }}
    >
      <mesh geometry={geo.base} material={mat.aluminium} />
      <mesh geometry={geo.well} material={mat.well} position={[0, BASE_T + 0.0008, -0.345]} />
      <instancedMesh ref={keys} args={[geo.key, mat.key, matrices.length]} frustumCulled={false} />
      <mesh geometry={geo.trackpad} material={mat.trackpad} position={[0, BASE_T + 0.0008, 0.585]} />
      <mesh
        geometry={geo.hinge}
        material={mat.dark}
        position={[0, HINGE_Y - 0.004, -D / 2 + 0.03]}
        rotation={[0, 0, Math.PI / 2]}
      />

      <group
        position={[0, HINGE_Y, -D / 2 + 0.02]}
        ref={(g) => {
          rig.lid = g;
        }}
      >
        <mesh geometry={geo.lid} material={mat.aluminium} position={[0, 0, LID_D / 2]} />
        <mesh
          position={[0, LID_T + 0.0006, LID_D / 2]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={mat.mark}
        >
          <ringGeometry args={[0.085, 0.14, 48, 1, Math.PI * 0.16, Math.PI * 1.68]} />
        </mesh>

        <group position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh geometry={geo.bezel} material={mat.bezel} position={[0, LID_D / 2, 0.0008]} />
          <mesh geometry={geo.display} material={mat.black} position={[0, screenZ, 0.0014]} />
          <mesh geometry={geo.display} position={[0, screenZ, 0.002]} renderOrder={1}>
            <meshBasicMaterial
              ref={(m) => {
                rig.logo = m;
              }}
              map={logoTexture}
              transparent
              opacity={0}
              toneMapped={false}
              depthWrite={false}
            />
          </mesh>
          <mesh geometry={geo.display} position={[0, screenZ, 0.0026]} renderOrder={2}>
            <meshBasicMaterial
              ref={(m) => {
                rig.demo = m;
              }}
              map={demoTexture}
              transparent
              opacity={0}
              toneMapped={false}
              depthWrite={false}
            />
          </mesh>
          {slideTextures.map((tex, idx) => (
            <mesh key={idx} geometry={geo.display} position={[0, screenZ, 0.0028 + idx * 0.0001]} renderOrder={3 + idx}>
              <meshBasicMaterial
                ref={(m) => {
                  rig.slides[idx] = m;
                }}
                map={tex}
                transparent
                opacity={0}
                toneMapped={false}
                depthWrite={false}
              />
            </mesh>
          ))}
          <mesh geometry={geo.display} material={mat.glass} position={[0, screenZ, 0.0035]} renderOrder={6} />
          <mesh position={[0, LID_D - 0.05, 0.0016]} material={mat.dark}>
            <circleGeometry args={[0.012, 16]} />
          </mesh>
          <pointLight
            ref={(l) => {
              rig.glow = l;
            }}
            position={[0, LID_D * 0.42, 0.7]}
            color="#cfe0ff"
            intensity={0}
            distance={4}
            decay={1.6}
          />
        </group>
      </group>
    </group>
  );
}
