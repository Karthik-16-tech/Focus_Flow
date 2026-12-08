import * as THREE from "three";

const W = 1600;
const H = 1000;

function drawMark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
) {
  const s = size / 60;
  ctx.save();
  ctx.translate(cx - 32 * s, cy - 28 * s);
  ctx.scale(s, s);

  const gTop = ctx.createLinearGradient(8, 3, 55, 24);
  gTop.addColorStop(0, "#DCEEFF");
  gTop.addColorStop(0.55, "#8BD0FF");
  gTop.addColorStop(1, "#42AEFF");
  ctx.fillStyle = gTop;
  ctx.beginPath();
  ctx.moveTo(11, 26);
  ctx.bezierCurveTo(15, 11, 24, 3, 38, 3);
  ctx.lineTo(58, 3);
  ctx.bezierCurveTo(53, 15, 44, 20, 31, 20);
  ctx.bezierCurveTo(22, 20, 17, 22, 11, 26);
  ctx.closePath();
  ctx.fill();

  const gBot = ctx.createLinearGradient(12, 28, 50, 53);
  gBot.addColorStop(0, "#2CC6FF");
  gBot.addColorStop(0.55, "#0088FF");
  gBot.addColorStop(1, "#0052EB");
  ctx.fillStyle = gBot;
  ctx.beginPath();
  ctx.moveTo(6, 53);
  ctx.bezierCurveTo(10, 38, 18, 28, 33, 28);
  ctx.lineTo(52, 28);
  ctx.bezierCurveTo(47, 39, 39, 44, 27, 44);
  ctx.bezierCurveTo(21, 44, 17, 47, 13, 53);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/** Startup screen: the FocusFlow logo on black. */
function drawLogo(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#04060b";
  ctx.fillRect(0, 0, W, H);
  drawMark(ctx, W / 2 - 260, H / 2, 136);
  ctx.fillStyle = "#ffffff";
  ctx.font = "italic 800 132px Urbanist, system-ui, sans-serif";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText("Focus", W / 2 - 150, H / 2 + 6);
  const w = ctx.measureText("Focus").width;
  ctx.fillStyle = "#0088ff";
  ctx.fillText("Flow", W / 2 - 150 + w, H / 2 + 6);
}

/** Temporary poster shown until the real demo recording is added. */
function drawPoster(ctx: CanvasRenderingContext2D) {
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.55, "#eaf2ff");
  g.addColorStop(1, "#c9dcff");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W * 0.78, H * 0.2, 0, W * 0.78, H * 0.2, W * 0.6);
  glow.addColorStop(0, "rgba(31,91,255,0.20)");
  glow.addColorStop(1, "rgba(31,91,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  drawMark(ctx, 146, 140, 86);
  ctx.fillStyle = "#0b0f1a";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.font = "italic 800 60px Urbanist, system-ui, sans-serif";
  ctx.fillText("Focus", 210, 144);
  const fw = ctx.measureText("Focus").width;
  ctx.fillStyle = "#0066ff";
  ctx.fillText("Flow", 210 + fw, 144);

  ctx.font = '800 188px "Barlow Condensed", "Arial Narrow", sans-serif';
  ctx.fillText("A UNIFIED SPACE", 108, 420);
  ctx.fillText("FOR YOUR ENTIRE", 108, 590);
  ctx.fillStyle = "#1f5bff";
  ctx.fillText("STUDENT JOURNEY.", 108, 760);

  ctx.fillStyle = "rgba(11,15,26,0.55)";
  ctx.font = "500 38px Urbanist, system-ui, sans-serif";
  ctx.fillText("Plan  ·  Study  ·  Track  ·  Create", 112, 900);
}

function canvasTexture(draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const paint = () => {
    if (!ctx) return;
    draw(ctx);
    tex.needsUpdate = true;
  };
  paint();
  void Promise.all([
    document.fonts.load("700 60px Urbanist"),
    document.fonts.load('800 188px "Barlow Condensed"'),
  ]).then(paint, () => undefined);
  return tex;
}

export const createLogoTexture = () => canvasTexture(drawLogo);
export const createPosterTexture = () => canvasTexture(drawPoster);

/** Loads a static screenshot URL as a cover-fit sRGB Canvas/Texture for the laptop display. */
export function createSlideTexture(url: string, screenAspect: number): THREE.Texture {
  const loader = new THREE.TextureLoader();
  const tex = loader.load(url, (loaded) => {
    const img = loaded.image as { width?: number; height?: number } | undefined;
    if (img?.width && img?.height) {
      const imgAspect = img.width / img.height;
      if (imgAspect > screenAspect) {
        loaded.repeat.set(screenAspect / imgAspect, 1);
        loaded.offset.set((1 - loaded.repeat.x) / 2, 0);
      } else {
        loaded.repeat.set(1, imgAspect / screenAspect);
        loaded.offset.set(0, (1 - loaded.repeat.y) / 2);
      }
      loaded.needsUpdate = true;
    }
  });
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 2;
  return tex;
}

/** Soft radial blob used as the contact shadow under the laptop. */
export function createShadowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(0,0,0,1)");
    g.addColorStop(0.45, "rgba(0,0,0,0.75)");
    g.addColorStop(0.8, "rgba(0,0,0,0.18)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  }
  return new THREE.CanvasTexture(canvas);
}

/**
 * Loads the demo recording if a playable video exists at `src`.
 * Resolves to null (keep the poster) when the file is missing or cannot play.
 */
export async function loadDemoVideo(
  src: string,
  screenAspect: number,
): Promise<{ video: HTMLVideoElement; texture: THREE.VideoTexture } | null> {
  try {
    const head = await fetch(src, { method: "HEAD" });
    if (!head.ok || !(head.headers.get("content-type") ?? "").startsWith("video/")) return null;
  } catch {
    return null;
  }
  const video = document.createElement("video");
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = "auto";
  video.crossOrigin = "anonymous";
  video.src = src;
  const ok = await new Promise<boolean>((resolve) => {
    video.addEventListener("loadeddata", () => resolve(true), { once: true });
    video.addEventListener("error", () => resolve(false), { once: true });
  });
  if (!ok || !video.videoWidth) return null;
  const texture = new THREE.VideoTexture(video);
  texture.colorSpace = THREE.SRGBColorSpace;
  const videoAspect = video.videoWidth / video.videoHeight;
  if (videoAspect > screenAspect) {
    texture.repeat.set(screenAspect / videoAspect, 1);
    texture.offset.set((1 - texture.repeat.x) / 2, 0);
  } else {
    texture.repeat.set(1, videoAspect / screenAspect);
    texture.offset.set(0, (1 - texture.repeat.y) / 2);
  }
  return { video, texture };
}
