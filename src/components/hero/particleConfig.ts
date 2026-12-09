// Tunable values for the FocusFlow student sculpture. Distances are in the
// normalized model space: height 0..1, centered on x/z.
export const CFG = {
  // Measured from the GLB: shoulders/hood/headphones end ~0.54, neck is narrowest
  // at 0.54-0.58 (|x| < 0.095), chin underside reaches down to ~0.55.
  neckLo: 0.495,
  neckHi: 0.545,
  /** Neck joint, below the jaw. */
  pivot: [0, 0.515, 0.0] as const,
  /** [neck half-width, back-of-neck z, top of the masked band] */
  neckMask: [0.095, -0.055, 0.56] as const,

  maxYaw: 0.11,
  maxPitch: 0.065,
  headSpeed: 4.8,
  idleTimeout: 2.8,
  idleYaw: 0.035,
  idlePitch: 0.018,

  counts: { main: 34000, secondary: 4200, accent: 900, local: 500 },

  sizeMul: 1.0,
  grainScale: 3.4,
  dustReach: 0.45,
  dustFade: 0.65,
  fanAngle: 28,
  flakeSpeed: 0.585,
  flakeTravel: 1.8,

  mouseDamping: 7.5,
  recoveryDamping: 4.0,

  light: { key: 1.0, fill: 0.45, top: 0.8, front: 0.85, spec: 0.05, shade: 1.5, ridge: 1.25 },

  palette: {
    deep: "#10233D",
    dark: "#193553",
    mid: "#315A86",
    light: "#709AC8",
    ice: "#C3D9F2",
  },

  fov: 28,
  /** Fraction of the visible frame height the sculpture fills. */
  heightFill: 0.80,
  /** Empty space above the hair, as a fraction of frame height. */
  topMargin: 0.16,
  /** Vertical band the nav links actually occupy, plus the gap kept below it. */
  navbarHeight: 50,
  navbarGap: 4,
  navbarFade: 9,
} as const;

/** Screen-space protection; mobile sculpture already sits below the headline. */
export function navigationClearance(height: number, pixelRatio: number, desktop: boolean) {
  return [
    height * pixelRatio,
    desktop ? (height - CFG.navbarHeight - CFG.navbarGap) * pixelRatio : -1,
    CFG.navbarFade * pixelRatio,
  ] as const;
}

export function sculptureTopMargin(height: number, desktop: boolean) {
  return desktop
    ? Math.max(CFG.topMargin, (CFG.navbarHeight + CFG.navbarGap + CFG.navbarFade) / Math.max(height, 1))
    : CFG.topMargin;
}

/** Scale particle counts to the device: fewer cores / small screens get fewer. */
export function densityFactor(): number {
  if (typeof window === "undefined") return 1;
  const cores = navigator.hardwareConcurrency || 4;
  const w = window.innerWidth;
  let f = 1;
  if (cores <= 4) f *= 0.7;
  if (w < 768) f *= 0.5;
  else if (w < 1200) f *= 0.8;
  return f;
}
