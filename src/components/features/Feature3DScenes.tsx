import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";

export type FeatureSceneKind = "plan" | "study" | "track" | "create";

interface SceneProps {
  kind: FeatureSceneKind;
  hovered: boolean;
  pointer: React.RefObject<{ x: number; y: number }>;
}

function useReducedMotionFlag() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

function StudioLighting() {
  return (
    <>
      <hemisphereLight args={["#f4f9ff", "#b8d4f4", 1.25]} />
      <directionalLight position={[4.5, 6, 5]} intensity={1.75} color="#ffffff" />
      <directionalLight position={[-4, 2, 3]} intensity={0.75} color="#8fc4ff" />
      <pointLight position={[0, -2.2, 3.2]} intensity={0.65} color="#0066ff" distance={9} />
    </>
  );
}

/** Shared studio materials matching FocusFlow's ice-blue, glass, ceramic & aluminium palette. */
function useStudioMaterials() {
  return useMemo(() => {
    const frostedGlass = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#eef6ff"),
      roughness: 0.16,
      metalness: 0.04,
      transmission: 0.52,
      thickness: 0.35,
      ior: 1.46,
      transparent: true,
      opacity: 0.88,
    });
    const iceCeramic = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#dcebfa"),
      roughness: 0.42,
      metalness: 0.06,
    });
    const brushedBlue = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#0066ff"),
      roughness: 0.26,
      metalness: 0.72,
    });
    const softBlueGlow = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#4ba3ff"),
      emissive: new THREE.Color("#0066ff"),
      emissiveIntensity: 0.38,
      roughness: 0.25,
      metalness: 0.3,
    });
    const paper = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#fbfdff"),
      roughness: 0.78,
      metalness: 0.02,
    });
    const navy = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#0b1428"),
      roughness: 0.36,
      metalness: 0.22,
    });
    const slateBar = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#c5d9f1"),
      roughness: 0.45,
      metalness: 0.1,
    });
    return { frostedGlass, iceCeramic, brushedBlue, softBlueGlow, paper, navy, slateBar };
  }, []);
}

/** PLAN — Interactive Academic Workspace */
function PlanWorkspace({ hovered, pointer, reduced }: Omit<SceneProps, "kind"> & { reduced: boolean }) {
  const root = useRef<THREE.Group>(null);
  const backPanel = useRef<THREE.Group>(null);
  const task1 = useRef<THREE.Group>(null);
  const task2 = useRef<THREE.Group>(null);
  const task3 = useRef<THREE.Group>(null);
  const check1 = useRef<THREE.Mesh>(null);
  const check2 = useRef<THREE.Mesh>(null);
  const check3 = useRef<THREE.Mesh>(null);
  const mats = useStudioMaterials();

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reduced ? 1.5 : state.clock.elapsedTime;
    const px = pointer.current?.x ?? 0;
    const py = pointer.current?.y ?? 0;

    if (root.current) {
      root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, -0.22 + px * 0.22, 6, dt);
      root.current.rotation.x = THREE.MathUtils.damp(root.current.rotation.x, 0.12 - py * 0.14, 6, dt);
    }
    const spread = hovered ? 0.26 : 0;
    if (backPanel.current) {
      backPanel.current.position.z = THREE.MathUtils.damp(backPanel.current.position.z, -0.18 - spread * 0.6, 5, dt);
    }

    const tasks = [task1.current, task2.current, task3.current];
    const checks = [check1.current, check2.current, check3.current];
    tasks.forEach((row, i) => {
      if (!row) return;
      const wave = reduced ? 0 : Math.sin(t * 1.4 + i * 0.9) * 0.025;
      const targetZ = 0.08 + i * 0.04 + spread * (0.45 + i * 0.22);
      row.position.z = THREE.MathUtils.damp(row.position.z, targetZ, 5, dt);
      row.position.y = THREE.MathUtils.damp(row.position.y, 0.34 - i * 0.36 + wave, 6, dt);
    });
    checks.forEach((dot, i) => {
      if (!dot) return;
      const activePulse = reduced ? 1 : (Math.sin(t * 2.1 - i * 1.1) + 1) * 0.5;
      const s = 0.88 + activePulse * 0.22;
      dot.scale.setScalar(s);
    });
  });

  return (
    <group ref={root} position={[0, -0.04, 0]}>
      {/* Calendar / Timetable Frosted Glass Panel */}
      <group ref={backPanel} position={[0, 0, -0.18]}>
        <RoundedBox args={[2.55, 1.78, 0.1]} radius={0.1} smoothness={4} material={mats.frostedGlass} />
        {/* Top header bar */}
        <RoundedBox args={[2.22, 0.22, 0.04]} radius={0.04} position={[0, 0.66, 0.06]} material={mats.iceCeramic} />
        {/* Miniature timetable columns */}
        {[-0.78, -0.26, 0.26, 0.78].map((x, idx) => (
          <RoundedBox
            key={idx}
            args={[0.42, 1.05, 0.025]}
            radius={0.03}
            position={[x, -0.12, 0.055]}
            material={idx === 1 ? mats.iceCeramic : mats.paper}
          />
        ))}
      </group>

      {/* Floating Task Sheets */}
      {[task1, task2, task3].map((ref, idx) => (
        <group key={idx} ref={ref} position={[0.08, 0.34 - idx * 0.36, 0.1 + idx * 0.04]}>
          <RoundedBox args={[2.05, 0.28, 0.055]} radius={0.05} smoothness={3} material={mats.paper} />
          <RoundedBox
            args={[0.16, 0.16, 0.04]}
            radius={0.035}
            position={[-0.78, 0, 0.035]}
            material={mats.brushedBlue}
            ref={idx === 0 ? check1 : idx === 1 ? check2 : check3}
          />
          <RoundedBox
            args={[1.22 - idx * 0.15, 0.075, 0.025]}
            radius={0.02}
            position={[0.04 - idx * 0.06, 0, 0.03]}
            material={idx === 0 ? mats.navy : mats.slateBar}
          />
        </group>
      ))}
    </group>
  );
}

/** STUDY — Immersive Study Environment */
function StudyEnvironment({ hovered, pointer, reduced }: Omit<SceneProps, "kind"> & { reduced: boolean }) {
  const root = useRef<THREE.Group>(null);
  const pageTurn = useRef<THREE.Mesh>(null);
  const pen = useRef<THREE.Group>(null);
  const note1 = useRef<THREE.Group>(null);
  const note2 = useRef<THREE.Group>(null);
  const timerRing = useRef<THREE.Mesh>(null);
  const mats = useStudioMaterials();

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reduced ? 1 : state.clock.elapsedTime;
    const px = pointer.current?.x ?? 0;
    const py = pointer.current?.y ?? 0;

    if (root.current) {
      root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, 0.15 + px * 0.24, 6, dt);
      root.current.rotation.x = THREE.MathUtils.damp(root.current.rotation.x, 0.28 - py * 0.15, 6, dt);
    }

    if (pageTurn.current) {
      const flip = reduced ? 0.35 : (Math.sin(t * 1.1) * 0.5 + 0.5) * 1.15 + 0.2;
      pageTurn.current.rotation.y = THREE.MathUtils.damp(pageTurn.current.rotation.y, -flip, 4, dt);
    }

    if (pen.current) {
      const writeX = reduced ? 0.42 : 0.42 + Math.sin(t * 2.2) * 0.16;
      const writeZ = reduced ? 0.22 : 0.22 + Math.cos(t * 2.2) * 0.08;
      pen.current.position.x = THREE.MathUtils.damp(pen.current.position.x, writeX + px * 0.1, 6, dt);
      pen.current.position.z = THREE.MathUtils.damp(pen.current.position.z, writeZ + (hovered ? 0.18 : 0), 6, dt);
      pen.current.position.y = THREE.MathUtils.damp(pen.current.position.y, 0.28 + (hovered ? 0.12 : 0), 6, dt);
    }

    if (note1.current) {
      note1.current.position.y = THREE.MathUtils.damp(
        note1.current.position.y,
        0.72 + (hovered ? 0.18 : 0) + (reduced ? 0 : Math.sin(t * 1.5) * 0.04),
        5,
        dt,
      );
    }
    if (note2.current) {
      note2.current.position.y = THREE.MathUtils.damp(
        note2.current.position.y,
        0.52 + (hovered ? 0.24 : 0) + (reduced ? 0 : Math.cos(t * 1.3) * 0.04),
        5,
        dt,
      );
    }
    if (timerRing.current) {
      timerRing.current.rotation.z = reduced ? 0.4 : -t * 0.65;
    }
  });

  return (
    <group ref={root} position={[0, -0.18, 0]}>
      {/* Notebook Cover */}
      <RoundedBox args={[2.3, 0.08, 1.55]} radius={0.03} position={[0, -0.06, 0]} material={mats.brushedBlue} />
      {/* Left & Right Pages */}
      <RoundedBox args={[1.04, 0.09, 1.42]} radius={0.02} position={[-0.55, 0.02, 0]} rotation={[0, 0, -0.04]} material={mats.paper} />
      <RoundedBox args={[1.04, 0.09, 1.42]} radius={0.02} position={[0.55, 0.02, 0]} rotation={[0, 0, 0.04]} material={mats.paper} />

      {/* Turning Page */}
      <mesh ref={pageTurn} position={[0, 0.07, 0]} material={mats.paper}>
        <boxGeometry args={[0.98, 0.015, 1.36]} />
      </mesh>

      {/* Blue Metallic Pen */}
      <group ref={pen} position={[0.42, 0.28, 0.22]} rotation={[0.35, 0.2, -0.55]}>
        <mesh material={mats.brushedBlue}>
          <cylinderGeometry args={[0.045, 0.045, 1.05, 20]} />
        </mesh>
        <mesh position={[0, -0.6, 0]} material={mats.navy}>
          <coneGeometry args={[0.045, 0.16, 20]} />
        </mesh>
      </group>

      {/* Floating Translucent Study Notes */}
      <group ref={note1} position={[-0.68, 0.72, -0.2]} rotation={[0.1, 0.2, -0.08]}>
        <RoundedBox args={[0.82, 0.52, 0.03]} radius={0.05} material={mats.frostedGlass} />
        <RoundedBox args={[0.52, 0.045, 0.02]} radius={0.015} position={[0, 0.08, 0.02]} material={mats.brushedBlue} />
        <RoundedBox args={[0.42, 0.035, 0.02]} radius={0.015} position={[-0.05, -0.04, 0.02]} material={mats.slateBar} />
      </group>

      <group ref={note2} position={[0.78, 0.52, -0.15]} rotation={[0.08, -0.18, 0.06]}>
        <RoundedBox args={[0.68, 0.48, 0.03]} radius={0.05} material={mats.frostedGlass} />
        <mesh ref={timerRing} position={[0, 0, 0.025]} material={mats.brushedBlue}>
          <torusGeometry args={[0.13, 0.026, 12, 32, Math.PI * 1.45]} />
        </mesh>
      </group>
    </group>
  );
}

/** TRACK — Live Academic Analytics */
function TrackAnalytics({ hovered, pointer, reduced }: Omit<SceneProps, "kind"> & { reduced: boolean }) {
  const root = useRef<THREE.Group>(null);
  const barsRef = useRef<(THREE.Mesh | null)[]>([]);
  const dotsRef = useRef<(THREE.Mesh | null)[]>([]);
  const ringRef = useRef<THREE.Mesh>(null);
  const mats = useStudioMaterials();

  const barHeights = [0.46, 0.72, 0.58, 0.96, 1.18];

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reduced ? 1 : state.clock.elapsedTime;
    const px = pointer.current?.x ?? 0;
    const py = pointer.current?.y ?? 0;

    if (root.current) {
      root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, 0.22 + px * 0.22, 6, dt);
      root.current.rotation.x = THREE.MathUtils.damp(root.current.rotation.x, 0.1 - py * 0.14, 6, dt);
    }

    barsRef.current.forEach((bar, i) => {
      if (!bar) return;
      const lift = hovered ? 0.14 : 0;
      const wave = reduced ? 1 : 0.9 + Math.sin(t * 1.7 + i * 0.65) * 0.12;
      bar.scale.y = THREE.MathUtils.damp(bar.scale.y, wave + lift, 5, dt);
      bar.position.z = THREE.MathUtils.damp(bar.position.z, 0.12 + (hovered ? 0.18 : 0), 5, dt);
    });

    dotsRef.current.forEach((dot, i) => {
      if (!dot) return;
      const bob = reduced ? 0 : Math.sin(t * 2 + i * 0.8) * 0.04;
      dot.position.y = THREE.MathUtils.damp(dot.position.y, -0.4 + barHeights[i] + 0.18 + bob, 6, dt);
    });

    if (ringRef.current) {
      ringRef.current.rotation.z = reduced ? 0.3 : -t * 0.55;
    }
  });

  return (
    <group ref={root} position={[0, -0.05, 0]}>
      {/* Frosted Glass Analytics Backdrop */}
      <RoundedBox args={[2.5, 1.65, 0.08]} radius={0.1} position={[0, 0, -0.14]} material={mats.frostedGlass} />

      {/* Layered Blue Glass Bars */}
      {barHeights.map((h, i) => (
        <mesh
          key={i}
          ref={(el) => {
            barsRef.current[i] = el;
          }}
          position={[-0.82 + i * 0.34, -0.5 + h / 2, 0.12]}
          material={i >= 3 ? mats.brushedBlue : mats.iceCeramic}
        >
          <boxGeometry args={[0.21, h, 0.16]} />
        </mesh>
      ))}

      {/* Floating Data Points */}
      {barHeights.map((h, i) => (
        <mesh
          key={`dot-${i}`}
          ref={(el) => {
            dotsRef.current[i] = el;
          }}
          position={[-0.82 + i * 0.34, -0.4 + h + 0.18, 0.25]}
          material={mats.softBlueGlow}
        >
          <sphereGeometry args={[0.055, 16, 16]} />
        </mesh>
      ))}

      {/* Circular Completion Indicator */}
      <group position={[0.84, 0.36, 0.2]}>
        <mesh material={mats.iceCeramic}>
          <torusGeometry args={[0.25, 0.045, 14, 36]} />
        </mesh>
        <mesh ref={ringRef} position={[0, 0, 0.02]} material={mats.brushedBlue}>
          <torusGeometry args={[0.25, 0.048, 14, 36, Math.PI * 1.4]} />
        </mesh>
      </group>
    </group>
  );
}

/** CREATE — Interactive Creative Workspace */
function CreateWorkspace({ hovered, pointer, reduced }: Omit<SceneProps, "kind"> & { reduced: boolean }) {
  const root = useRef<THREE.Group>(null);
  const layer1 = useRef<THREE.Group>(null);
  const layer2 = useRef<THREE.Group>(null);
  const layer3 = useRef<THREE.Group>(null);
  const stylus = useRef<THREE.Group>(null);
  const mats = useStudioMaterials();

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reduced ? 1 : state.clock.elapsedTime;
    const px = pointer.current?.x ?? 0;
    const py = pointer.current?.y ?? 0;

    if (root.current) {
      root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, -0.35 + px * 0.25, 6, dt);
      root.current.rotation.x = THREE.MathUtils.damp(root.current.rotation.x, 0.32 - py * 0.15, 6, dt);
    }

    const gap = hovered ? 0.36 : 0.22;
    if (layer1.current) {
      layer1.current.position.y = THREE.MathUtils.damp(layer1.current.position.y, -gap, 5, dt);
    }
    if (layer2.current) {
      layer2.current.position.y = THREE.MathUtils.damp(layer2.current.position.y, 0, 5, dt);
    }
    if (layer3.current) {
      layer3.current.position.y = THREE.MathUtils.damp(layer3.current.position.y, gap, 5, dt);
    }
    if (stylus.current) {
      stylus.current.position.x = THREE.MathUtils.damp(
        stylus.current.position.x,
        0.58 + (reduced ? 0 : Math.sin(t * 1.9) * 0.14),
        6,
        dt,
      );
      stylus.current.position.y = THREE.MathUtils.damp(stylus.current.position.y, gap + 0.35, 5, dt);
    }
  });

  return (
    <group ref={root} position={[0, -0.05, 0]}>
      {/* Bottom Ceramic Base Sheet */}
      <group ref={layer1} position={[0, -0.22, 0]}>
        <RoundedBox args={[1.65, 0.08, 1.35]} radius={0.04} material={mats.iceCeramic} />
      </group>

      {/* Middle Frosted Glass Canvas */}
      <group ref={layer2} position={[0, 0, 0]}>
        <RoundedBox args={[1.65, 0.08, 1.35]} radius={0.04} material={mats.frostedGlass} />
      </group>

      {/* Top Creative Document + Connected Idea Nodes */}
      <group ref={layer3} position={[0, 0.22, 0]}>
        <RoundedBox args={[1.65, 0.08, 1.35]} radius={0.04} material={mats.paper} />
        {[
          [-0.4, 0.08, -0.25],
          [0.05, 0.08, 0.18],
          [0.42, 0.08, -0.18],
        ].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]} material={mats.softBlueGlow}>
            <sphereGeometry args={[0.075, 16, 16]} />
          </mesh>
        ))}
        {/* Connecting Path Bars */}
        <RoundedBox args={[0.62, 0.025, 0.035]} radius={0.01} position={[-0.18, 0.07, -0.04]} rotation={[0, -0.75, 0]} material={mats.brushedBlue} />
        <RoundedBox args={[0.52, 0.025, 0.035]} radius={0.01} position={[0.24, 0.07, 0]} rotation={[0, 0.72, 0]} material={mats.brushedBlue} />
      </group>

      {/* Stylus */}
      <group ref={stylus} position={[0.58, 0.56, 0.2]} rotation={[0.25, 0.15, -0.5]}>
        <mesh material={mats.navy}>
          <cylinderGeometry args={[0.04, 0.04, 0.95, 20]} />
        </mesh>
        <mesh position={[0, -0.54, 0]} material={mats.brushedBlue}>
          <coneGeometry args={[0.04, 0.15, 20]} />
        </mesh>
      </group>
    </group>
  );
}

export function Feature3DScene({
  kind,
  hovered,
  className = "",
}: {
  kind: FeatureSceneKind;
  hovered: boolean;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [visible, setVisible] = useState(true);
  const [mounted, setMounted] = useState(false);
  const reduced = useReducedMotionFlag();

  useEffect(() => {
    setMounted(true);
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setVisible(!!entry?.isIntersecting),
      { threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerRef.current.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
  };

  const handlePointerLeave = () => {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
  };

  return (
    <div
      ref={wrapRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative h-full w-full select-none ${className}`}
      aria-hidden="true"
    >
      {mounted && (
        <Canvas
          frameloop={visible ? "always" : "never"}
          dpr={[1, 1.5]}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          camera={{ position: [0, 0.25, 3.85], fov: 36 }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
          }}
          style={{ background: "transparent" }}
        >
          <StudioLighting />
          <Suspense fallback={null}>
            {kind === "plan" && <PlanWorkspace hovered={hovered} pointer={pointerRef} reduced={reduced} />}
            {kind === "study" && <StudyEnvironment hovered={hovered} pointer={pointerRef} reduced={reduced} />}
            {kind === "track" && <TrackAnalytics hovered={hovered} pointer={pointerRef} reduced={reduced} />}
            {kind === "create" && <CreateWorkspace hovered={hovered} pointer={pointerRef} reduced={reduced} />}
          </Suspense>
        </Canvas>
      )}
    </div>
  );
}
