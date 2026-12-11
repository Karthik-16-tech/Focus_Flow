import { create } from "zustand";
import type { BuildingId } from "./data";

export type Mode = "build" | "overview" | "entering" | "reception" | "exploded" | "floor" | "leaving";
export type Quality = "high" | "balanced" | "low";

interface WorldState {
  mode: Mode;
  active: BuildingId | null;
  floor: number;
  hovered: BuildingId | null;
  wireframe: boolean;
  quality: Quality;
  ready: boolean;
  panel: string | null;
  shot: number;
  setHovered: (id: BuildingId | null) => void;
  enter: (id: BuildingId) => void;
  explode: () => void;
  selectFloor: (i: number) => void;
  backToWorld: () => void;
  arrive: () => void;
  replay: () => void;
  skip: () => void;
  finishBuild: () => void;
  toggleWireframe: () => void;
  setQuality: (q: Quality) => void;
  setReady: () => void;
  setPanel: (p: string | null) => void;
}

export const live = {
  t: 0,
  playing: true,
  warp: 1,
  skipping: false,
};

export const useWorld = create<WorldState>((set, get) => ({
  mode: "build",
  active: null,
  floor: 0,
  hovered: null,
  wireframe: false,
  quality: "balanced",
  ready: false,
  panel: null,
  shot: 0,
  setHovered: (id) => {
    if (get().hovered !== id) set({ hovered: id });
  },
  enter: (id) => {
    if (get().mode !== "overview") return;
    set((s) => ({ mode: "entering", active: id, floor: 0, hovered: null, panel: null, shot: s.shot + 1 }));
  },
  explode: () => {
    const m = get().mode;
    if (m !== "reception" && m !== "floor") return;
    set((s) => ({ mode: "exploded", panel: null, shot: s.shot + 1 }));
  },
  selectFloor: (i) => {
    const m = get().mode;
    if (m !== "reception" && m !== "floor" && m !== "exploded") return;
    set((s) => ({ mode: "floor", floor: Math.max(0, Math.min(4, i)), panel: null, shot: s.shot + 1 }));
  },
  backToWorld: () => {
    const m = get().mode;
    if (m !== "reception" && m !== "floor" && m !== "exploded") return;
    set((s) => ({ mode: "leaving", panel: null, shot: s.shot + 1 }));
  },
  arrive: () => {
    const m = get().mode;
    if (m === "entering") set({ mode: "reception" });
    else if (m === "leaving") set({ mode: "overview", active: null });
  },
  replay: () => {
    live.t = 0;
    live.playing = true;
    live.skipping = false;
    set((s) => ({ mode: "build", active: null, panel: null, hovered: null, shot: s.shot + 1 }));
  },
  skip: () => {
    live.skipping = true;
  },
  finishBuild: () => {
    live.playing = false;
    live.skipping = false;
    if (get().mode === "build") set({ mode: "overview" });
  },
  toggleWireframe: () => set((s) => ({ wireframe: !s.wireframe })),
  setQuality: (quality) => set({ quality }),
  setReady: () => set({ ready: true }),
  setPanel: (panel) => set({ panel }),
}));
