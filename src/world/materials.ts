import * as THREE from "three";
import {
  brushedTexture,
  marbleTexture,
  woodTexture,
  pavingTexture,
  grassTexture,
  fabricTexture,
  waterNormalish,
  displayTexture,
  screenTexture,
} from "./textures";

// One shared material per surface: fewer shader programs, and the wireframe
// switch and the lighting ramp only have to touch this registry.

function build() {
  const brushed = brushedTexture();
  const marble = marbleTexture();
  const wood = woodTexture();
  const paving = pavingTexture();
  paving.repeat.set(0.09, 0.09);
  const grass = grassTexture();
  grass.repeat.set(0.12, 0.12);
  const fabric = fabricTexture();
  fabric.repeat.set(3, 3);
  const water = waterNormalish();
  marble.repeat.set(0.07, 0.07);
  wood.repeat.set(0.1, 0.1);

  const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p);

  const silver = new THREE.MeshPhysicalMaterial({
    color: "#d9dee4",
    metalness: 1,
    roughness: 0.34,
    roughnessMap: brushed,
    bumpMap: brushed,
    bumpScale: 0.35,
    anisotropy: 0.7,
    anisotropyRotation: Math.PI / 2,
    envMapIntensity: 1.25,
    side: THREE.DoubleSide,
  });

  const glass = new THREE.MeshPhysicalMaterial({
    color: "#9cc6e0",
    metalness: 0.25,
    roughness: 0.04,
    transparent: true,
    opacity: 0.36,
    envMapIntensity: 1.6,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  return {
    silver,
    glass,
    glassIn: std({ color: "#dff1fa", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }),
    white: std({ color: "#f6f7f9", roughness: 0.42, metalness: 0.02 }),
    whiteGloss: new THREE.MeshPhysicalMaterial({ color: "#fbfcfd", roughness: 0.22, metalness: 0.0, clearcoat: 0.6, clearcoatRoughness: 0.2 }),
    gold: new THREE.MeshPhysicalMaterial({ color: "#d9b97c", metalness: 1, roughness: 0.26, roughnessMap: brushed, envMapIntensity: 1.2 }),
    steel: std({ color: "#aeb6bf", metalness: 0.95, roughness: 0.3 }),
    dark: std({ color: "#1b2027", metalness: 0.4, roughness: 0.45 }),
    stone: std({ color: "#ffffff", map: paving, roughness: 0.6, metalness: 0 }),
    path: std({ color: "#fbfbfc", roughness: 0.5 }),
    marble: new THREE.MeshPhysicalMaterial({ color: "#ffffff", map: marble, roughness: 0.16, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.12 }),
    wood: std({ color: "#ffffff", map: wood, roughness: 0.55 }),
    woodDark: std({ color: "#7a5236", map: wood, roughness: 0.5 }),
    carpet: std({ color: "#d9dde3", map: fabric, roughness: 0.95 }),
    fabric: std({ color: "#c9ced6", map: fabric, roughness: 0.92 }),
    fabricBlue: std({ color: "#5d87b8", map: fabric, roughness: 0.9 }),
    leather: new THREE.MeshPhysicalMaterial({ color: "#8a5a3c", roughness: 0.5, sheen: 0.5, sheenRoughness: 0.4, sheenColor: new THREE.Color("#e0b592") }),
    grass: std({ color: "#b9c9b0", map: grass, roughness: 1 }),
    foliage: std({ color: "#3c7434", roughness: 0.9 }),
    foliageLight: std({ color: "#5a9548", roughness: 0.9 }),
    trunk: std({ color: "#6b4a33", roughness: 0.9 }),
    pot: std({ color: "#eceff2", roughness: 0.35 }),
    water: new THREE.MeshPhysicalMaterial({
      color: "#8fd3ff",
      roughness: 0.06,
      metalness: 0.2,
      transparent: true,
      opacity: 0.78,
      bumpMap: water,
      bumpScale: 0.6,
      envMapIntensity: 1.6,
      emissive: new THREE.Color("#2aa6ff"),
      emissiveIntensity: 0.0,
    }),
    jet: std({ color: "#e8f7ff", transparent: true, opacity: 0.55, roughness: 0.1, emissive: new THREE.Color("#7fd0ff"), emissiveIntensity: 0, depthWrite: false }),
    led: std({ color: "#bfe9ff", emissive: new THREE.Color("#5cc4ff"), emissiveIntensity: 0, roughness: 0.4, side: THREE.DoubleSide }),
    lantern: std({ color: "#fff4e0", emissive: new THREE.Color("#ffbf73"), emissiveIntensity: 0, roughness: 0.8 }),
    warm: std({ color: "#fff1d6", emissive: new THREE.Color("#ffc878"), emissiveIntensity: 0, roughness: 0.6 }),
    display: std({ color: "#0a2a55", emissiveMap: displayTexture(), emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0, roughness: 0.25, metalness: 0.2 }),
    screen: std({ color: "#07203f", emissiveMap: screenTexture("FocusFlow", "rows"), emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0, roughness: 0.25 }),
    screenBars: std({ color: "#07203f", emissiveMap: screenTexture("Progress", "bars"), emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0, roughness: 0.25 }),
    screenGrid: std({ color: "#07203f", emissiveMap: screenTexture("Showcase", "grid"), emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0, roughness: 0.25 }),
    screenMap: std({ color: "#07203f", emissiveMap: screenTexture("Skill map", "map"), emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0, roughness: 0.25 }),
    book: std({ color: "#ffffff", roughness: 0.75 }),
    trophyGold: new THREE.MeshPhysicalMaterial({ color: "#e6c067", metalness: 1, roughness: 0.16, envMapIntensity: 1.5 }),
    trophySilver: new THREE.MeshPhysicalMaterial({ color: "#e3e7ec", metalness: 1, roughness: 0.14, envMapIntensity: 1.5 }),
    paper: std({ color: "#fbf8ef", roughness: 0.8 }),
    ground: std({ color: "#f3f5f8", roughness: 0.95 }),
  };
}

export type Mats = ReturnType<typeof build>;
export type MatKey = keyof Mats;

let cache: Mats | null = null;
export function mats(): Mats {
  if (!cache) cache = build();
  return cache;
}

/** Technical wireframe view: same geometry, lines only. */
export function setWireframe(on: boolean) {
  const m = mats();
  for (const k of Object.keys(m) as MatKey[]) {
    const mat = m[k] as THREE.MeshStandardMaterial;
    mat.wireframe = on;
  }
}

/** Lighting activation: 0 = dark construction site, 1 = everything on. */
export function setGlow(g: number) {
  const m = mats();
  m.led.emissiveIntensity = 2.4 * g;
  m.warm.emissiveIntensity = 1.5 * g;
  m.lantern.emissiveIntensity = 0.55 * g;
  m.display.emissiveIntensity = 1.35 * g;
  m.screen.emissiveIntensity = m.screenBars.emissiveIntensity = m.screenGrid.emissiveIntensity = m.screenMap.emissiveIntensity = 1.1 * g;
  m.water.emissiveIntensity = 0.35 * g;
  m.jet.emissiveIntensity = 0.6 * g;
}
