uniform vec3 uDeep;
uniform vec3 uDark;
uniform vec3 uMid;
uniform vec3 uLight;
uniform vec3 uIce;
uniform float uGrainScale;
uniform float uKey;
uniform float uFill;
uniform float uTop;
uniform float uFront;
uniform float uSpec;
uniform float uShade;
uniform float uRidge;
uniform float uFormation;
uniform vec3 uNavClearance;

varying vec3 vObj;
varying vec3 vN;
varying vec3 vViewPos;

vec3 ramp(float t) {
  t = clamp(t, 0.0, 1.0);
  if (t < 0.25) return mix(uDeep, uDark, t / 0.25);
  if (t < 0.55) return mix(uDark, uMid, (t - 0.25) / 0.3);
  if (t < 0.85) return mix(uMid, uLight, (t - 0.55) / 0.3);
  return mix(uLight, uIce, (t - 0.85) / 0.15);
}

void main() {
  if (uFormation < 0.999) {
    float reveal = smoothstep(0.35, 0.95, uFormation);
    if (reveal <= hash13(vec3(gl_FragCoord.xy, 13.0))) discard;
  }
  if (uNavClearance.y >= 0.0) {
    float clearance = smoothstep(0.0, uNavClearance.z, uNavClearance.y - gl_FragCoord.y);
    if (clearance <= hash13(vec3(gl_FragCoord.xy, 7.0))) discard;
  }
  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(-vViewPos);

  // Fast object-space procedural micro-grain: sticks to the geometry while the head moves.
  vec3 op = vObj * uGrainScale * 100.0;
  vec3 cellId = floor(op);
  vec3 cellF = fract(op) - 0.5;
  float dotDist = length(cellF + (hash33(cellId) - 0.5) * 0.45);
  float dotMask = 1.0 - smoothstep(0.18, 0.48, dotDist);
  float cellVal = hash13(cellId + 7.13);
  float macro = vnoise(vObj * 9.0);

  // Lights (view space)
  vec3 Lk = normalize(vec3(-0.55, 0.55, 0.65));
  vec3 Lf = normalize(vec3(0.8, 0.05, 0.35));
  vec3 Lt = normalize(vec3(0.0, 1.0, 0.15));
  float key = max(dot(N, Lk), 0.0) * uKey;
  float fill = max(dot(N, Lf), 0.0) * uFill;
  float top = pow(max(dot(N, Lt), 0.0), 1.6) * uTop;
  float front = pow(max(dot(N, V), 0.0), 2.2) * uFront;
  float light = (key * 0.55 + fill * 0.35 + top * 0.35 + front * 0.3) / uShade * 1.6;

  // Curvature from screen derivatives: ridges catch light, creases darken.
  float curv = length(fwidth(N)) / max(length(fwidth(vViewPos)) * 60.0, 1e-4);
  float ridge = clamp(curv * 0.06, 0.0, 1.0);
  float cavity = smoothstep(0.0, 0.6, 1.0 - dot(N, V)) * 0.25 + ridge * 0.35 * (1.0 - key);
  float lowDark = smoothstep(0.55, 0.15, vObj.y) * 0.18;

  float t = light * 0.82 + 0.14 - cavity * 0.45 - lowDark;
  t += ridge * 0.1 * uRidge * key;
  // Microscopic particle grain with seeded brightness
  t += (dotMask * (cellVal - 0.42)) * 0.32;
  t += (macro - 0.5) * 0.06;

  vec3 col = ramp(t);
  vec3 H = normalize(Lk + V);
  col += uIce * pow(max(dot(N, H), 0.0), 36.0) * (uSpec * 1.4);
  float fres = pow(1.0 - max(dot(N, V), 0.0), 2.8);
  float rimBias = 0.45 + 0.55 * clamp(N.y * 0.7 + 0.5, 0.0, 1.0);
  col = mix(col, mix(uLight, uIce, 0.55), fres * rimBias * 0.38);

  gl_FragColor = vec4(col, 1.0);
}
