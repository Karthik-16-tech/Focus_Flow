// Shared by the surface and the particles so both deform identically.
uniform float uYaw;
uniform float uPitch;
uniform float uNeckLo;
uniform float uNeckHi;
uniform vec3 uPivot;
uniform vec3 uNeckMask; // x: half-width of neck, y: back-of-neck z limit, z: mask top y

vec3 rotX(vec3 p, float a) {
  float s = sin(a); float c = cos(a);
  return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z);
}
vec3 rotY(vec3 p, float a) {
  float s = sin(a); float c = cos(a);
  return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
}

// Rigid head weight: 1 for hair, face, jaw and chin; a short blend through the neck only.
// Wide or rear geometry at neck height (headphones, hood, shoulders) is masked to 0.
float headW(vec3 p) {
  float w = smoothstep(uNeckLo, uNeckHi, p.y);
  float side = smoothstep(uNeckMask.x, uNeckMask.x + 0.02, abs(p.x - uPivot.x));
  float back = smoothstep(uNeckMask.y, uNeckMask.y - 0.02, p.z);
  float wide = max(side, back) * (1.0 - smoothstep(uNeckMask.z - 0.01, uNeckMask.z, p.y));
  return w * (1.0 - wide);
}

vec3 headDeform(vec3 p, float w) {
  vec3 q = p - uPivot;
  q = rotY(rotX(q, uPitch * w), uYaw * w);
  return uPivot + q;
}
vec3 headDeformDir(vec3 d, float w) {
  return rotY(rotX(d, uPitch * w), uYaw * w);
}
