/**
 * GLSL for the orb. Three.js compiles these as GLSL ES 3.0 on WebGL2.
 *
 * Simplex noise: Ian McEwan & Stefan Gustavson, Ashima Arts (MIT licence),
 * https://github.com/ashima/webgl-noise
 */
const noise = /* glsl */ `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
`;

/** Cyclic four-stop gradient: indigo → cyan → violet → magenta → indigo. */
const palette = /* glsl */ `
uniform vec3 uPalette[4];
vec3 palette(float h) {
  h = fract(h) * 4.0;
  int i = int(floor(h));
  int j = i == 3 ? 0 : i + 1;
  return mix(uPalette[i], uPalette[j], smoothstep(0.0, 1.0, fract(h)));
}
`;

export const shellVertex = /* glsl */ `
${noise}
uniform float uPhase;
uniform float uAmp;
uniform float uFreq;
uniform float uTwist;
uniform float uRipple;
uniform vec3 uLean;

varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec3 vObj;
varying float vDisp;

float field(vec3 p) {
  float n = snoise(p * uFreq + vec3(0.0, uPhase * 0.55, uPhase * 0.3));
  n += 0.5 * snoise(p * uFreq * 2.03 - vec3(uPhase * 0.4, 0.0, uPhase * 0.45));
  n += 0.2 * snoise(p * uFreq * 4.1 + vec3(uPhase * 0.7));
  return n * uAmp + sin(p.y * 5.0 - uPhase * 3.0) * uRipple;
}

vec3 twist(vec3 p) {
  float a = uTwist * p.y;
  float c = cos(a);
  float s = sin(a);
  return vec3(c * p.x - s * p.z, p.y, s * p.x + c * p.z);
}

vec3 displace(vec3 p) {
  vec3 q = twist(p);
  vec3 n = normalize(q);
  float lean = length(uLean);
  float d = field(q);
  if (lean > 0.0001) d += max(dot(n, uLean / lean), 0.0) * lean;
  return q * (1.0 + d);
}

void main() {
  vec3 n = normalize(position);
  vec3 t = normalize(cross(n, abs(n.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
  vec3 b = cross(n, t);
  const float e = 0.012;
  vec3 p0 = displace(n);
  vec3 p1 = displace(normalize(n + t * e));
  vec3 p2 = displace(normalize(n + b * e));
  vec3 dn = normalize(cross(p1 - p0, p2 - p0));
  if (dot(dn, n) < 0.0) dn = -dn;

  vDisp = length(p0) - 1.0;
  vObj = p0;
  vec4 world = modelMatrix * vec4(p0, 1.0);
  vWorldPos = world.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * dn);
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

export const shellFragment = /* glsl */ `
${noise}
${palette}
uniform float uPhase;
uniform float uHue;
uniform float uIntensity;
uniform float uFresnel;
uniform float uEnergy;
uniform float uCore;

varying vec3 vWorldPos;
varying vec3 vWorldNormal;
varying vec3 vObj;
varying float vDisp;

void main() {
  vec3 V = normalize(cameraPosition - vWorldPos);
  vec3 N = normalize(vWorldNormal);
  float facing = dot(N, V);
  float fres = pow(1.0 - abs(facing), uFresnel);

  // domain-warped flow that rides on the surface
  vec3 q = vObj * 1.3;
  vec3 w = vec3(
    snoise(q + vec3(0.0, 0.0, uPhase * 0.22)),
    snoise(q + vec3(5.2, 1.3, -uPhase * 0.18)),
    snoise(q + vec3(1.7, 9.2, uPhase * 0.15))
  );
  float f = snoise(q * 1.1 + w * 1.25 + vec3(0.0, uPhase * 0.25, 0.0));

  // thin-film feel: hue drifts with the flow, the view angle and the swelling
  float h = uHue + f * 0.3 + fres * 0.28 + vDisp * 0.9;
  vec3 a = palette(h);
  vec3 b = palette(h + 0.33);

  float veins = pow(1.0 - abs(f), 9.0);
  float body = uCore * (0.3 + 0.7 * smoothstep(-0.5, 0.9, w.x));

  vec3 c = a * body * 0.22;
  c += mix(a, b, 0.5 + 0.5 * w.y) * fres * 1.15;
  c += b * veins * (0.25 + uEnergy * 0.7) * (0.3 + fres);
  c += vec3(0.85, 0.9, 1.0) * pow(fres, 6.0) * 0.35;
  c *= uIntensity;
  if (facing < 0.0) c *= 0.35;
  gl_FragColor = vec4(min(c, vec3(1.4)), 1.0);
}
`;

export const haloVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const haloFragment = /* glsl */ `
${palette}
uniform float uPhase;
uniform float uHue;
uniform float uStrength;
uniform float uHeart;
varying vec2 vUv;

void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float d = length(p);
  float a = atan(p.y, p.x);
  float wobble = 0.1 * sin(a * 3.0 + uPhase * 0.7) + 0.06 * sin(a * 5.0 - uPhase * 1.1);
  float glow = exp(-pow(d * (2.7 + wobble), 2.0));
  vec3 col = mix(palette(uHue + 0.12 * sin(a + uPhase * 0.3)), palette(uHue + 0.45), 0.45);
  vec3 c = col * glow * uStrength;
  c += vec3(0.7, 0.82, 1.0) * exp(-pow(d * 6.5, 2.0)) * uHeart;
  c *= smoothstep(1.0, 0.85, d);
  gl_FragColor = vec4(c, 1.0);
}
`;

/** Radial RGB split around the orb's centre on screen. */
export const aberrationShader = {
  uniforms: {
    tDiffuse: { value: null },
    uCenter: { value: [0.5, 0.5] },
    uAmount: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec2 uCenter;
    uniform float uAmount;
    varying vec2 vUv;
    void main() {
      vec2 off = (vUv - uCenter) * uAmount;
      vec4 base = texture2D(tDiffuse, vUv);
      float r = texture2D(tDiffuse, vUv + off).r;
      float b = texture2D(tDiffuse, vUv - off).b;
      gl_FragColor = vec4(r, base.g, b, base.a);
    }
  `,
};
