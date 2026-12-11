export const BUILD_DURATION = 16;

export const PHASES = {
  approach: [0, 2],
  foundation: [2, 4],
  tower: [4, 7],
  buildings: [7, 11],
  landscape: [11, 13],
  lights: [13, 15],
  settle: [15, 16],
} as const;

export type PhaseName = keyof typeof PHASES;

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);

export function span(t: number, start: number, end: number) {
  if (end <= start) return t >= end ? 1 : 0;
  return clamp01((t - start) / (end - start));
}

export function phase(t: number, name: PhaseName) {
  const [a, b] = PHASES[name];
  return span(t, a, b);
}

export const easeInOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
export const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
export const easeOutQuart = (x: number) => 1 - Math.pow(1 - x, 4);
export const easeInOutSine = (x: number) => -(Math.cos(Math.PI * x) - 1) / 2;
export const easeOutExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));

export const FLOORS = 5;

export function floorProgress(t: number, buildingIndex: number, floor: number) {
  const [a, b] = PHASES.buildings;
  const start = a + buildingIndex * 0.35 + floor * 0.42;
  const end = Math.min(b, start + 1.15);
  return easeOutQuart(span(t, start, end));
}

export function roofProgress(t: number, buildingIndex: number) {
  const [a, b] = PHASES.buildings;
  const start = a + buildingIndex * 0.35 + FLOORS * 0.42;
  return easeOutQuart(span(t, start, Math.min(b, start + 1.1)));
}

export function towerFloorProgress(t: number, floor: number) {
  const [a, b] = PHASES.tower;
  const start = a + floor * 0.34;
  return easeOutQuart(span(t, start, Math.min(b - 0.6, start + 1.0)));
}

export function ribbonProgress(t: number) {
  const [a, b] = PHASES.tower;
  return easeInOutCubic(span(t, a + 0.5, b));
}

export function damp(current: number, target: number, lambda: number, dt: number) {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}
