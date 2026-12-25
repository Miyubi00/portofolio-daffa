// Mesin partikel WebGL ringan (tanpa library 3D).
// Satu kumpulan titik yang berpindah dari satu bentuk ke bentuk lain.

export type Pose = {
  skala: number; x: number; y: number;
  rx: number; ry: number; rz: number;
  ukuran: number; datar: number; alir: number;
};
export const JENIS = { biasa: 0, terowongan: 1, gelombang: 2, bumi: 3, logo: 4 } as const;

// Matriks putar baris-demi-baris: Rz * Rx * Ry
export function matriks(rx: number, ry: number, rz: number): number[] {
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  const a = [cy, 0, sy, sx * sy, cx, -sx * cy, -cx * sy, sx, cx * cy]; // Rx * Ry
  return [
    cz * a[0] - sz * a[3], cz * a[1] - sz * a[4], cz * a[2] - sz * a[5],
    sz * a[0] + cz * a[3], sz * a[1] + cz * a[4], sz * a[2] + cz * a[5],
    a[6], a[7], a[8],
  ];
}

const VS = `
attribute vec4 aA; attribute vec4 aB; attribute float aR;
uniform mat3 uMA, uMB; uniform vec3 uOA, uOB;
uniform float uSA, uSB, uZA, uZB, uDA, uDB, uFA, uFB, uKA, uKB;
uniform float uT, uTime, uD, uDpr, uMouseF, uOpacity;
uniform vec2 uHalf, uMouse; uniform vec3 uShock;
varying float vA;

vec3 letak(vec4 s, mat3 m, float skala, vec3 o, float datar, float alir, float jenis, out float terang) {
  vec3 p = s.xyz;
  terang = s.w;
  if (jenis > 0.5 && jenis < 1.5) {
    p.z = mod(p.z + alir, 8.0) - 6.0;
    terang *= smoothstep(-6.0, -3.5, p.z) * (1.0 - smoothstep(0.7, 1.8, p.z));
  } else if (jenis > 1.5 && jenis < 2.5) {
    p.y += sin(p.x * 3.0 + uTime * 0.9) * 0.09 + cos(p.z * 4.0 + uTime * 0.7) * 0.07;
    terang *= 0.5 + 2.2 * max(0.0, p.y + 0.04);
  }
  p.z *= datar;
  vec3 r = m * p;
  if (jenis > 2.5 && jenis < 3.5 && length(p) < 1.12) terang *= mix(0.05, 1.0, smoothstep(-0.12, 0.35, r.z));
  return r * skala + o;
}

void main() {
  float tA, tB;
  vec3 a = letak(aA, uMA, uSA, uOA, uDA, uFA, uKA, tA);
  vec3 b = letak(aB, uMB, uSB, uOB, uDB, uFB, uKB, tB);
  float e = clamp(uT * 1.6 - aR * 0.6, 0.0, 1.0);
  e = e * e * (3.0 - 2.0 * e);
  vec3 p = mix(a, b, e);
  float terang = mix(tA, tB, e);

  // Pusaran saat berubah bentuk
  float s = sin(e * 3.14159);
  p += vec3(sin(aR * 41.0 + uTime * 0.6 + p.y * 0.006), cos(aR * 67.0 + uTime * 0.5 + p.x * 0.006), sin(aR * 23.0 + uTime * 0.4)) * s * (40.0 + aR * 190.0);
  p.xy += vec2(sin(uTime * 1.3 + aR * 90.0), cos(uTime * 1.1 + aR * 70.0)) * 0.5;

  float k = uD / max(uD - p.z, 1.0);
  vec2 layar = p.xy * k;
  // Kursor mendorong partikel
  vec2 d = layar - uMouse;
  float f = smoothstep(120.0, 0.0, length(d)) * uMouseF;
  p.xy += normalize(d + 0.001) * f * (24.0 + aR * 34.0) / k;
  p.z += f * 50.0 * aR;
  float kilau = f * 0.35;
  // Gelombang kejut saat diklik
  if (uShock.z < 1.0) {
    vec2 g = layar - uShock.xy;
    float q = length(g) - uShock.z * 1100.0;
    float w = exp(-q * q / 3600.0) * (1.0 - uShock.z);
    p.xy += normalize(g + 0.001) * w * (40.0 + aR * 70.0);
    kilau += w;
  }

  float jarak = max(uD - p.z, 1.0);
  gl_Position = vec4(p.x / uHalf.x, p.y / uHalf.y, 0.0, jarak / uD);
  gl_PointSize = mix(uZA, uZB, e) * uDpr * clamp(uD / jarak, 0.62, 3.5) * (0.62 + clamp(terang, 0.0, 1.0) * 0.55);
  vA = clamp(terang + kilau, 0.0, 1.0) * uOpacity;
}`;

const FS = `
precision mediump float;
varying float vA;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.18, d) * vA;
  gl_FragColor = vec4(vec3(0.95, 0.945, 0.93) * a, a);
}`;

export type Frame = {
  a: number; b: number; t: number; poseA: Pose; poseB: Pose;
  waktu: number; opacity: number;
  mouse: { x: number; y: number; kuat: number };
  kejut: { x: number; y: number; umur: number };
};

export function mesinPartikel(kanvas: HTMLCanvasElement, jumlah: number) {
  const gl = kanvas.getContext('webgl', { antialias: false, alpha: true, powerPreference: 'high-performance' });
  if (!gl) return null;
  const shader = (jenis: number, src: string) => {
    const s = gl.createShader(jenis)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const lokasi: Record<string, WebGLUniformLocation | null> = {};
  const u = (n: string) => (lokasi[n] ??= gl.getUniformLocation(prog, n));
  const aA = gl.getAttribLocation(prog, 'aA'), aB = gl.getAttribLocation(prog, 'aB'), aR = gl.getAttribLocation(prog, 'aR');

  const acak = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, acak);
  gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: jumlah }, Math.random), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(aR);
  gl.vertexAttribPointer(aR, 1, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(aA);
  gl.enableVertexAttribArray(aB);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const bentuk: { buf: WebGLBuffer; jenis: number }[] = [];
  let lebar = 1, tinggi = 1, D = 1000, dpr = 1;

  return {
    jumlah,
    tampil: jumlah, // diturunkan otomatis kalau perangkat kewalahan
    get D() { return D; },
    isi(i: number, data: Float32Array, jenis = 0) {
      const buf = bentuk[i]?.buf ?? gl.createBuffer()!;
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      bentuk[i] = { buf, jenis };
    },
    ukur(w: number, h: number) {
      dpr = Math.min(devicePixelRatio || 1, w < 800 ? 1.5 : 2);
      lebar = w; tinggi = h; D = Math.max(w, h) * 1.25;
      kanvas.width = Math.round(w * dpr);
      kanvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, kanvas.width, kanvas.height);
    },
    kosongkan() { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); },
    gambar(f: Frame) {
      this.kosongkan();
      const A = bentuk[f.a], B = bentuk[f.b];
      if (!A || !B || f.opacity <= 0.001) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, A.buf);
      gl.vertexAttribPointer(aA, 4, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, B.buf);
      gl.vertexAttribPointer(aB, 4, gl.FLOAT, false, 0, 0);
      const pasang = (s: 'A' | 'B', p: Pose, jenis: number) => {
        const m = matriks(p.rx, p.ry, p.rz);
        gl.uniformMatrix3fv(u('uM' + s), false, [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]);
        gl.uniform3f(u('uO' + s), p.x, p.y, 0);
        gl.uniform1f(u('uS' + s), p.skala);
        gl.uniform1f(u('uZ' + s), p.ukuran * Math.min(1.5, Math.sqrt(jumlah / this.tampil)));
        gl.uniform1f(u('uD' + s), p.datar);
        gl.uniform1f(u('uF' + s), p.alir);
        gl.uniform1f(u('uK' + s), jenis);
      };
      pasang('A', f.poseA, A.jenis);
      pasang('B', f.poseB, B.jenis);
      gl.uniform1f(u('uT'), f.t);
      gl.uniform1f(u('uTime'), f.waktu);
      gl.uniform1f(u('uD'), D);
      gl.uniform1f(u('uDpr'), dpr);
      gl.uniform1f(u('uOpacity'), f.opacity);
      gl.uniform2f(u('uHalf'), lebar / 2, tinggi / 2);
      gl.uniform2f(u('uMouse'), f.mouse.x, f.mouse.y);
      gl.uniform1f(u('uMouseF'), f.mouse.kuat);
      gl.uniform3f(u('uShock'), f.kejut.x, f.kejut.y, f.kejut.umur);
      gl.drawArrays(gl.POINTS, 0, this.tampil);
    },
  };
}
