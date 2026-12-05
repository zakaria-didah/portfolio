// Draws the orb into its canvas with one WebGL fragment shader.
// The canvas spans 1.5x the orb's diameter so the halo has room to glow.

const VERT = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

// 3D simplex noise: Ashima Arts / Stefan Gustavson, MIT licence (webgl-noise).
const NOISE = `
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
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
`;

const FRAG = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;    // flow clock, runs faster with energy
uniform float u_level;   // live audio level, 0..1
uniform float u_energy;  // how awake the current state is, 0..1
uniform float u_breath;  // -1..1, slow idle swell
uniform float u_halo;    // halo strength (lower on light backgrounds)
uniform vec3 u_c0;
uniform vec3 u_c1;
uniform vec3 u_c2;
uniform vec3 u_c3;
${NOISE}
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

void main() {
  float px = 3.0 / u_res.y;
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) * px;
  float r = length(uv);
  float ang = atan(uv.y, uv.x);
  float t = u_time;

  // A living edge: calm at rest, rippling with the voice.
  vec3 ep = vec3(cos(ang), sin(ang), 0.0) * 1.3;
  float edge = snoise(ep + vec3(0.0, 0.0, t * 0.45)) * 0.6
             + snoise(ep * 2.1 + vec3(0.0, 0.0, t * 0.8 + 4.0)) * 0.4;
  float R = 0.88 + 0.018 * u_breath + 0.08 * u_level
          + edge * (0.01 + 0.075 * u_level + 0.02 * u_energy);
  float d = r - R;

  // Treat the disc as a sphere for shading.
  vec2 p = uv / R;
  float z = sqrt(max(0.0, 1.0 - dot(p, p)));
  vec3 n = normalize(vec3(p, z + 1e-4));

  // Plumes of light inside dark glass. Low-frequency, domain-warped noise
  // keeps them soft; they twist harder when the orb is busy.
  vec2 q = rot(t * 0.1 + (1.0 - z) * u_energy * 1.6) * p;
  q /= (0.7 + 0.3 * z);
  vec2 w = vec2(snoise(vec3(q * 0.7, t * 0.13)), snoise(vec3(q * 0.7 + 5.2, t * 0.13)));
  q += w * (0.38 + 0.25 * u_energy);
  float a0 = snoise(vec3(q * 0.85 + vec2(0.0, t * 0.06), t * 0.16)) * 0.5 + 0.5;
  float a1 = snoise(vec3(q * 0.95 + 11.0, t * 0.19 + 2.0)) * 0.5 + 0.5;
  float a2 = snoise(vec3(q * 1.1 - 7.0, t * 0.22 + 5.0)) * 0.5 + 0.5;
  float a3 = snoise(vec3(q * 1.3 + 3.0, t * 0.27 + 9.0)) * 0.5 + 0.5;

  vec3 col = vec3(0.01, 0.015, 0.05);
  col += u_c0 * smoothstep(0.22, 0.95, a0) * 1.05;
  col += u_c1 * smoothstep(0.42, 0.97, a1) * 1.1;
  col += u_c2 * smoothstep(0.45, 0.97, a2) * 0.95;
  col += u_c3 * smoothstep(0.6, 1.0, a3) * (0.6 + 0.9 * u_level);

  // Depth: plumes read brighter toward the front, the rim catches light.
  col *= 0.55 + 0.55 * z;
  float fres = pow(1.0 - z, 3.0);
  col += mix(u_c1, vec3(1.0), 0.45) * fres * (0.75 + 0.9 * u_level);
  col += u_c3 * exp(-dot(p, p) * 4.0) * (0.06 + 0.5 * u_level);
  float spec = pow(max(dot(n, normalize(vec3(-0.4, 0.62, 0.68))), 0.0), 36.0);
  col += vec3(spec) * 0.32 + vec3(pow(max(dot(n, normalize(vec3(-0.3, 0.5, 0.8))), 0.0), 6.0)) * 0.05;
  col = 1.0 - exp(-col * 1.35); // soft tone curve keeps colors from clipping

  float inside = 1.0 - smoothstep(-px * 1.6, px * 1.6, d);

  float g = exp(-max(d, 0.0) * (7.5 - 3.5 * u_level)) * (0.4 + 0.5 * u_level + 0.14 * u_energy);
  g *= (1.0 - smoothstep(1.2, 1.5, r)) * u_halo;
  vec3 halo = mix(u_c0, u_c1, 0.5 + 0.5 * sin(ang + t * 0.4));
  halo = mix(halo, u_c3, 0.2 + 0.3 * u_level);

  float ha = g * (1.0 - inside);
  gl_FragColor = vec4(col * inside + halo * ha, clamp(inside + ha, 0.0, 1.0));
}
`;

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(s);
    gl.deleteShader(s);
    throw new Error(log || 'shader compile failed');
  }
  return s;
}

/**
 * Returns { resize(cssSize), draw(state) } or null when WebGL is missing,
 * in which case the caller falls back to a CSS orb.
 */
export function createRenderer(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;

  let program, loc, lost = false;

  function init() {
    program = gl.createProgram();
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'link failed');
    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    loc = {};
    for (const name of ['u_res', 'u_time', 'u_level', 'u_energy', 'u_breath', 'u_halo', 'u_c0', 'u_c1', 'u_c2', 'u_c3']) {
      loc[name] = gl.getUniformLocation(program, name);
    }
    gl.clearColor(0, 0, 0, 0);
  }

  try {
    init();
  } catch (err) {
    console.warn('[orb] WebGL unavailable, using the CSS orb:', err);
    return null;
  }

  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; init(); });

  return {
    /** Size the backing store for an orb of `size` CSS pixels. */
    resize(size) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const px = Math.max(2, Math.min(1024, Math.round(size * 1.5 * dpr)));
      if (canvas.width !== px) {
        canvas.width = px;
        canvas.height = px;
      }
    },
    draw({ time, level, energy, breath, halo, palette }) {
      if (lost) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(loc.u_res, canvas.width, canvas.height);
      gl.uniform1f(loc.u_time, time);
      gl.uniform1f(loc.u_level, level);
      gl.uniform1f(loc.u_energy, energy);
      gl.uniform1f(loc.u_breath, breath);
      gl.uniform1f(loc.u_halo, halo);
      gl.uniform3fv(loc.u_c0, palette[0]);
      gl.uniform3fv(loc.u_c1, palette[1]);
      gl.uniform3fv(loc.u_c2, palette[2]);
      gl.uniform3fv(loc.u_c3, palette[3]);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
