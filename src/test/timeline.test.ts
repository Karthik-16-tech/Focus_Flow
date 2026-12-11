import { describe, expect, it } from "vitest";
import {
  BUILD_DURATION,
  PHASES,
  FLOORS,
  floorProgress,
  roofProgress,
  towerFloorProgress,
  ribbonProgress,
  phase,
  easeOutQuart,
  easeInOutCubic,
} from "../world/timeline";

describe("construction timeline", () => {
  it("runs 16 seconds with the phases from the brief, back to back", () => {
    expect(BUILD_DURATION).toBe(16);
    expect(PHASES.foundation).toEqual([2, 4]);
    expect(PHASES.tower).toEqual([4, 7]);
    expect(PHASES.buildings).toEqual([7, 11]);
    expect(PHASES.landscape).toEqual([11, 13]);
    expect(PHASES.lights).toEqual([13, 15]);
    expect(PHASES.settle).toEqual([15, 16]);
  });

  it("builds every building floor by floor, bottom first, done by 11 s", () => {
    for (let b = 0; b < 4; b++) {
      for (let f = 0; f < FLOORS; f++) {
        expect(floorProgress(7, b, f)).toBe(0);
        expect(floorProgress(11, b, f)).toBe(1);
        if (f > 0) expect(floorProgress(8.6, b, f)).toBeLessThanOrEqual(floorProgress(8.6, b, f - 1));
      }
      expect(roofProgress(11, b)).toBe(1);
      expect(roofProgress(8, b)).toBe(0);
    }
  });

  it("finishes the tower inside its own phase", () => {
    for (let f = 0; f < FLOORS; f++) {
      expect(towerFloorProgress(4, f)).toBe(0);
      expect(towerFloorProgress(7, f)).toBe(1);
    }
    expect(ribbonProgress(4)).toBe(0);
    expect(ribbonProgress(7)).toBe(1);
  });

  it("never overshoots, so nothing bounces", () => {
    for (let i = 0; i <= 100; i++) {
      const x = i / 100;
      for (const e of [easeOutQuart, easeInOutCubic]) {
        expect(e(x)).toBeGreaterThanOrEqual(0);
        expect(e(x)).toBeLessThanOrEqual(1);
      }
    }
    expect(phase(20, "settle")).toBe(1);
    expect(phase(0, "foundation")).toBe(0);
  });
});
