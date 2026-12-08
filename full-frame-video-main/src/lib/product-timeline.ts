export const INTRO_END = 4.2;
export const LID_OPEN_ANGLE = (110 * Math.PI) / 180; // 110 deg (1.9198 rad)

export const HERO_SHOT = {
  pos: [2.1, 0.75, 7.2] as const,
  look: [0.1, 1.6, 0.0] as const,
};

export const stageState = {
  t: 0,
  u: 0,
  pointerX: 0,
  pointerY: 0,
  reduced: false,
  frozen: false,
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep = (a: number, b: number, x: number) => {
  const k = clamp01((x - a) / (b - a));
  return k * k * (3 - 2 * k);
};
const easeOutCubic = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);

export function laptopPose(t: number) {
  const k = clamp01(t / 1.45);
  const drop = Math.pow(1 - k, 4); // smooth quartic settle, zero sudden snap
  return {
    y: drop * 1.25,
    rx: drop * 0.06,
    ry: (1 - easeOutCubic(t / 2.0)) * -0.14,
    rz: drop * -0.03,
  };
}

export function lidAngle(t: number) {
  const open = smoothstep(0.85, 2.95, t);
  return open * LID_OPEN_ANGLE;
}

export function screenState(t: number) {
  const logoIn = smoothstep(1.65, 2.35, t);
  const logoOut = 1 - smoothstep(2.65, 3.35, t);
  const demo = smoothstep(2.75, 3.85, t);
  return {
    logo: logoIn * logoOut,
    demo,
  };
}

export function contactShadow(y: number) {
  const k = clamp01(1 - y / 1.25);
  return {
    scale: 0.72 + k * 0.28,
    opacity: 0.14 + k * 0.64, // 0.78 at rest
  };
}

export function focusBlur(y: number) {
  return clamp01(y / 2.15) * 2.5;
}

export function cameraShot(
  t: number,
  u: number,
  poseY: number,
  narrow: boolean,
): { pos: [number, number, number]; look: [number, number, number] } {
  const intro = smoothstep(0, INTRO_END, t);

  // Start slightly pulled back and settle into HERO_SHOT [2.1, 0.75, 7.2] -> look [0.1, 1.6, 0]
  const startPos: [number, number, number] = [0.6, 1.25, narrow ? 11.8 : 10.6];
  const restPos: [number, number, number] = [
    HERO_SHOT.pos[0],
    HERO_SHOT.pos[1],
    narrow ? HERO_SHOT.pos[2] + 1.0 : HERO_SHOT.pos[2],
  ];

  let px = startPos[0] + (restPos[0] - startPos[0]) * intro;
  let py = startPos[1] + (restPos[1] - startPos[1]) * intro + poseY * 0.08;
  let pz = startPos[2] + (restPos[2] - startPos[2]) * intro;

  let lx = HERO_SHOT.look[0];
  let ly = HERO_SHOT.look[1];
  let lz = HERO_SHOT.look[2];

  // Scroll choreography: smoothly push in from the hero three-quarter angle toward the screen
  const zoom = smoothstep(0.05, 0.85, u);
  px -= zoom * 1.85;
  py += zoom * 0.28;
  pz -= zoom * (narrow ? 3.2 : 3.35);
  lx -= zoom * 0.1;
  ly -= zoom * 0.68;
  lz -= zoom * 0.35;

  return {
    pos: [px, py, pz],
    look: [lx, ly, lz],
  };
}
