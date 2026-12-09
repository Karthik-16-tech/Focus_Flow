varying vec3 vObj;
varying vec3 vN;
varying vec3 vViewPos;

void main() {
  float w = headW(position);
  vec3 p = headDeform(position, w);
  vec3 n = normalize(headDeformDir(normal, w));
  vObj = position;
  vN = normalize(normalMatrix * n);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vViewPos = mv.xyz;
  gl_Position = projectionMatrix * mv;
}
