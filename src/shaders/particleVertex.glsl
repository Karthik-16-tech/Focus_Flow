attribute vec3 aNormal;
attribute vec4 aSeed;
attribute float aType;   // 0 main, 1 secondary, 2 accent flake, 3 localized flake
attribute float aEdge;   // 0 = stays on surface, >0 = disperses

uniform float uTime;
uniform float uFormation;
uniform float uSize;
uniform float uProj;
uniform float uDustReach;
uniform float uDustFade;
uniform float uFanAngle;
uniform float uFlakeSpeed;
uniform float uFlakeTravel;
uniform vec2 uMouseView;
uniform float uMouseStrength;
uniform vec3 uDeep;
uniform vec3 uDark;
uniform vec3 uMid;
uniform vec3 uLight;
uniform vec3 uIce;

varying float vAlpha;
varying vec3 vColor;
varying float vSquare;

void main() {
  vec3 base = position + aNormal * 0.0025;
  float w = headW(position);
  bool flake = aType > 1.5;

  float speed = flake ? uFlakeSpeed * 0.35 : 0.12 + aSeed.y * 0.1;
  float life = fract(uTime * speed * (0.6 + aSeed.z * 0.8) + aSeed.x);

  // Wind blows to the sculpture's right and slightly up, fanned per particle.
  vec3 wind = normalize(vec3(1.0, 0.12, -0.1));
  vec3 dir = normalize(mix(aNormal, wind, 0.65));
  float fan = (aSeed.w - 0.5) * 2.0 * radians(uFanAngle);
  float cs = cos(fan), sn = sin(fan);
  dir = vec3(dir.x * cs - dir.y * sn, dir.x * sn + dir.y * cs, dir.z);

  float reach = uDustReach * (flake ? uFlakeTravel * 0.5 : 1.0) * (0.35 + aSeed.y * 0.65);
  float travel = aEdge * reach * pow(life, 1.35);
  vec3 drift = vec3(
    sin(uTime * 0.9 + aSeed.x * 40.0),
    sin(uTime * 0.7 + aSeed.y * 37.0),
    sin(uTime * 0.8 + aSeed.z * 31.0)) * 0.012 * aEdge * life;
  // micro shimmer for surface grain
  vec3 jitter = aNormal * sin(uTime * 1.3 + aSeed.w * 60.0) * 0.0012;

  float localForm = clamp((uFormation - aSeed.x * 0.25) / 0.75, 0.0, 1.0);
  localForm = localForm * localForm * (3.0 - 2.0 * localForm);
  vec3 disperse = normalize(aNormal + vec3(aSeed.y - 0.5, aSeed.z - 0.5, aSeed.w - 0.5) * 1.4) * (1.0 - localForm) * 0.14;

  vec3 off = dir * travel + drift + jitter + disperse;
  vec3 p = headDeform(base, w) + headDeformDir(off, w);

  vec4 mv = modelViewMatrix * vec4(p, 1.0);

  // Localised cursor dispersion in view space (soft Gaussian falloff + fluid flow)
  vec2 delta = mv.xy - uMouseView;
  float d2 = dot(delta, delta);
  float influence = exp(-d2 / 0.018);
  vec2 dirM = delta / max(length(delta), 0.0001);
  float swirl = (aSeed.z - 0.5) * 0.55;
  vec2 flow = normalize(dirM + vec2(-dirM.y, dirM.x) * swirl);
  mv.xy += flow * influence * 0.052 * uMouseStrength * (0.5 + aSeed.y);
  mv.z += influence * 0.022 * uMouseStrength;

  gl_Position = projectionMatrix * mv;

  float fade = 1.0;
  if (aEdge > 0.0) {
    fade = smoothstep(0.0, 0.06, life) * (1.0 - smoothstep(uDustFade, 1.0, life));
    fade = mix(1.0, fade, clamp(aEdge * 1.5, 0.0, 1.0));
  }
  vAlpha = fade * smoothstep(0.0, 0.22, localForm);

  float sz;
  if (aType < 0.5) sz = 0.0026 + aSeed.w * 0.002;
  else if (aType < 1.5) sz = 0.003 + aSeed.w * 0.003;
  else sz = 0.0035 + aSeed.w * 0.0035;
  gl_PointSize = max(uSize * sz * uProj / -mv.z, 1.0);

  // Mostly dark particles with restrained lighter accents
  float b = aSeed.y;
  vec3 c;
  if (flake) c = b < 0.55 ? mix(uMid, uLight, b / 0.55) : mix(uLight, uIce, (b - 0.55) / 0.45);
  else if (b < 0.62) c = mix(uDeep, uDark, b / 0.62);
  else if (b < 0.9) c = mix(uDark, uMid, (b - 0.62) / 0.28);
  else c = mix(uMid, uLight, (b - 0.9) / 0.1);
  c = mix(c, uLight, influence * uMouseStrength * 0.5);
  vColor = c;
  vSquare = flake ? 1.0 : 0.0;
}
