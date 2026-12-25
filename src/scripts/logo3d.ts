// Logo Loverse dalam 3D, tanpa library: peta jarak (SDF) dari path SVG,
// dipakai untuk membentuk partikel dan untuk menggambar logam padatnya (raymarching).
import { jalurLogo } from '../data/logo';
import { matriks, type Pose } from './partikel';
import { rapikan, type Titik } from './bentuk';

const LB = 480, TG = 384, PX = 200;       // ukuran peta, dan piksel per satuan
const JANGKAU = 0.1;                      // jarak terjauh yang disimpan
const TEBAL = 0.095, BULAT = 0.072;       // setengah tebal logo dan radius lengkung tepinya

// Transformasi jarak Euclidean (Felzenszwalb & Huttenlocher)
function edt(grid: Float64Array) {
  const n = Math.max(LB, TG);
  const f = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  const satu = (awal: number, lompat: number, panjang: number) => {
    for (let q = 0; q < panjang; q++) f[q] = grid[awal + q * lompat];
    v[0] = 0; z[0] = -1e20; z[1] = 1e20;
    for (let q = 1, k = 0; q < panjang; q++) {
      let s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s <= z[k]) { k--; s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
      v[++k] = q; z[k] = s; z[k + 1] = 1e20;
    }
    for (let q = 0, k = 0; q < panjang; q++) {
      while (z[k + 1] < q) k++;
      grid[awal + q * lompat] = (q - v[k]) * (q - v[k]) + f[v[k]];
    }
  };
  for (let x = 0; x < LB; x++) satu(x, LB, TG);
  for (let y = 0; y < TG; y++) satu(y * LB, 1, LB);
}

// Jarak bertanda ke tepi logo (negatif = di dalam)
export function petaLogo(): Float32Array {
  const c = document.createElement('canvas');
  c.width = LB; c.height = TG;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  const s = PX / 324;
  g.setTransform(s, 0, 0, s, LB / 2 - 324 * s, TG / 2 - 247 * s);
  g.fillStyle = '#fff';
  jalurLogo.forEach((d) => g.fill(new Path2D(d)));
  const a = g.getImageData(0, 0, LB, TG).data;
  const luar = new Float64Array(LB * TG), dalam = new Float64Array(LB * TG);
  for (let i = 0; i < LB * TG; i++) {
    const al = a[i * 4 + 3] / 255;
    luar[i] = al === 1 ? 0 : al === 0 ? 1e12 : Math.max(0, 0.5 - al) ** 2;
    dalam[i] = al === 0 ? 0 : al === 1 ? 1e12 : Math.max(0, al - 0.5) ** 2;
  }
  edt(luar);
  edt(dalam);
  const kasar = new Float32Array(LB * TG), halus = new Float32Array(LB * TG);
  for (let i = 0; i < LB * TG; i++) kasar[i] = (Math.sqrt(luar[i]) - Math.sqrt(dalam[i])) / PX;
  for (let y = 0; y < TG; y++) {
    for (let x = 0; x < LB; x++) {
      let jumlah = 0;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) jumlah += kasar[Math.min(TG - 1, Math.max(0, y + dy)) * LB + Math.min(LB - 1, Math.max(0, x + dx))];
      halus[y * LB + x] = jumlah / 9;
    }
  }
  return halus;
}

// Arah keluar (2D, sumbu y ke atas) pada satu titik peta
function arah(d: Float32Array, x: number, y: number, jauh = 2): [number, number] {
  const ambil = (kx: number, ky: number) => d[Math.min(TG - 1, Math.max(0, ky)) * LB + Math.min(LB - 1, Math.max(0, kx))];
  const gx = ambil(x + jauh, y) - ambil(x - jauh, y), gy = ambil(x, y - jauh) - ambil(x, y + jauh);
  const p = Math.hypot(gx, gy) || 1;
  return [gx / p, gy / p];
}

// Logo sebagai awan titik, sudah diberi bayangan supaya terlihat 3D
export function titikLogo(d: Float32Array, n: number) {
  const isi: number[] = [];
  for (let i = 0; i < d.length; i++) if (d[i] < 0) isi.push(i);
  const r = (a: number, b: number) => b + Math.random() * (a - b);
  const titik: Titik[] = [];
  for (let k = 0; k < n * 0.88; k++) {
    const i = isi[Math.floor(Math.random() * isi.length)];
    const kx = i % LB, ky = Math.floor(i / LB);
    const x = (kx + r(0.5, -0.5) - LB / 2) / PX, y = (TG / 2 - ky + r(0.5, -0.5)) / PX;
    const e = Math.min(-d[i], BULAT);
    const sisi = Math.random() < 0.72 ? 1 : -1;
    if (e < 0.012 && Math.random() < 0.6) {
      titik.push([x, y, r(TEBAL - BULAT, BULAT - TEBAL), r(0.9, 0.5)]);
      continue;
    }
    const z = TEBAL - BULAT + Math.sqrt(Math.max(0, BULAT * BULAT - (BULAT - e) ** 2));
    const [gx, gy] = arah(d, kx, ky);
    const miring = (BULAT - e) / BULAT;
    const cahaya = Math.max(0, gx * miring * -0.5 + gy * miring * 0.6 + Math.sqrt(1 - miring * miring) * 0.62);
    titik.push([x, y, z * sisi, 0.16 + 0.84 * cahaya * cahaya]);
  }
  // Debu cahaya yang mengorbit
  for (let k = 0; k < n * 0.12; k++) {
    const a = r(Math.PI * 2, 0), j = 1.2 + Math.random() * Math.random() * 0.9;
    titik.push([Math.cos(a) * j, Math.sin(a) * j * 0.8, r(0.5, -0.5), r(0.4, 0.06)]);
  }
  return rapikan(titik, n);
}

const VS = `
attribute vec2 a; varying vec2 vUv;
void main() { vUv = a * 0.5; gl_Position = vec4(a, 0.0, 1.0); }`;

const FS = `
uniform sampler2D uPeta;
uniform mat3 uM; uniform vec3 uO;
uniform vec2 uPusat; uniform float uSisi, uS, uD, uAlpha, uTime, uKilat;
varying vec2 vUv;
const float T = ${TEBAL}, B = ${BULAT}, J = ${JANGKAU};

vec4 baca(vec2 q) { return texture2D(uPeta, vec2(q.x / ${(LB / PX).toFixed(4)} + 0.5, 0.5 - q.y / ${(TG / PX).toFixed(4)})); }
float peta(vec3 p) {
  vec2 w = vec2((baca(p.xy).r - 0.5) * 2.0 * J + B, abs(p.z) - (T - B));
  return min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - B;
}
// Studio foto: satu lampu besar di atas dan dua lampu garis di samping
vec3 studio(vec3 r) {
  float v = 0.10 + 0.20 * smoothstep(-0.5, 0.8, r.y);
  v += 0.95 * smoothstep(0.42, 0.72, r.y);
  v += 0.90 * smoothstep(0.17, 0.0, abs(r.x + 0.52 + 0.14 * sin(uTime * 0.5)));
  v += 0.60 * smoothstep(0.12, 0.0, abs(r.x - 0.66));
  v += 0.24 * smoothstep(0.35, 0.9, -r.y);
  v += 0.30 * pow(max(r.z, 0.0), 6.0);
  return vec3(v);
}

void main() {
  vec2 s = uPusat + vUv * uSisi;
  vec3 mata = vec3(0.0, 0.0, uD);
  vec3 rd = normalize(vec3(s, 0.0) - mata);
  vec3 o = ((mata - uO) * uM) / uS;
  vec3 d = rd * uM;

  vec3 kotak = vec3(1.1, 0.86, T + 0.004);
  vec3 inv = 1.0 / (d + vec3(1e-5));
  vec3 t0 = (-kotak - o) * inv, t1 = (kotak - o) * inv;
  vec3 mn = min(t0, t1), mx = max(t0, t1);
  float t = max(max(mn.x, mn.y), mn.z), jauh = min(min(mx.x, mx.y), mx.z);
  if (t > jauh) discard;

  float kena = 0.0, dekat = 1e5, tDekat = t;
  for (int i = 0; i < 80; i++) {
    float h = peta(o + d * t);
    if (h * uS < dekat) { dekat = h * uS; tDekat = t; }
    if (h < 0.0009) { kena = 1.0; tDekat = t; break; }
    t += h * 0.75;
    if (t > jauh) break;
  }
  float isi = kena > 0.5 ? 1.0 : clamp(1.0 - dekat, 0.0, 1.0);
  if (isi <= 0.0) discard;

  vec3 p = o + d * tDekat;
  vec4 s4 = baca(p.xy);
  vec2 g = s4.gb * 2.0 - 1.0;
  g /= max(length(g), 0.001);
  vec2 w = vec2((s4.r - 0.5) * 2.0 * J + B, abs(p.z) - (T - B));
  vec2 q = max(w, 0.0);
  if (q.x + q.y < 1e-5) q = w.x > w.y ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec3 n = normalize(uM * normalize(vec3(g * q.x, sign(p.z) * q.y)));

  vec3 r = reflect(rd, n);
  vec3 dasar = vec3(1.0, 0.80, 0.64);                       // emas mawar, senada warna logo
  vec3 warna = dasar * studio(r) * 0.95;
  warna += dasar * 0.16 * max(dot(n, normalize(vec3(-0.4, 0.6, 0.7))), 0.0);
  warna += vec3(1.0, 0.95, 0.9) * pow(max(dot(r, normalize(vec3(0.35, 0.55, 0.75))), 0.0), 40.0) * 0.9;
  warna += vec3(1.0, 0.9, 0.82) * pow(1.0 - max(dot(n, -rd), 0.0), 3.0) * 0.35;
  // Kilau yang menyapu permukaan
  float sapu = mod(uTime * 0.75, 5.0) - 1.8;
  warna += vec3(1.0, 0.96, 0.92) * smoothstep(0.17, 0.0, abs(p.x * 0.85 + p.y * 0.5 - sapu)) * 0.34;
  warna += dasar * uKilat * 0.7;
  warna = warna / (1.0 + warna * 0.22) * 1.12;

  float a = isi * uAlpha;
  gl_FragColor = vec4(min(warna, 1.0) * a, a);
}`;

export function logoPadat(kanvas: HTMLCanvasElement, d: Float32Array) {
  const gl = kanvas.getContext('webgl', { alpha: true, antialias: false });
  if (!gl) return null;
  const presisi = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT)?.precision ? 'highp' : 'mediump';
  const shader = (jenis: number, src: string) => {
    const s = gl.createShader(jenis)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, `precision ${presisi} float;\n${FS}`));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);

  // R = jarak, G dan B = arah keluar (supaya pantulan mulus)
  const data = new Uint8Array(LB * TG * 4);
  for (let y = 0; y < TG; y++) {
    for (let x = 0; x < LB; x++) {
      const i = y * LB + x, [gx, gy] = arah(d, x, y);
      data.set([Math.round(Math.min(1, Math.max(0, 0.5 + d[i] / (2 * JANGKAU))) * 255), Math.round((gx * 0.5 + 0.5) * 255), Math.round((gy * 0.5 + 0.5) * 255), 255], i * 4);
    }
  }
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, LB, TG, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
  for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v);

  const u = Object.fromEntries(['uM', 'uO', 'uPusat', 'uSisi', 'uS', 'uD', 'uAlpha', 'uTime', 'uKilat'].map((n) => [n, gl.getUniformLocation(prog, n)]));
  let tampak = false;

  return {
    mutu: 1.5, // diturunkan kalau perangkat kewalahan
    gambar(pose: Pose, D: number, W: number, H: number, alpha: number, waktu: number, kilat: number) {
      if (alpha <= 0.005) {
        if (tampak) kanvas.style.visibility = 'hidden';
        tampak = false;
        return;
      }
      if (!tampak) kanvas.style.visibility = 'visible';
      tampak = true;
      const sisi = Math.ceil((pose.skala * 2.6) / 16) * 16;
      const dpr = Math.min(devicePixelRatio || 1, this.mutu);
      const piksel = Math.round(sisi * dpr);
      if (kanvas.width !== piksel) {
        kanvas.width = kanvas.height = piksel;
        kanvas.style.width = kanvas.style.height = `${sisi}px`;
        gl.viewport(0, 0, piksel, piksel);
      }
      kanvas.style.transform = `translate(${W / 2 + pose.x - sisi / 2}px, ${H / 2 - pose.y - sisi / 2}px)`;
      const m = matriks(pose.rx, pose.ry, pose.rz);
      gl.uniformMatrix3fv(u.uM, false, [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]);
      gl.uniform3f(u.uO, pose.x, pose.y, 0);
      gl.uniform2f(u.uPusat, pose.x, pose.y);
      gl.uniform1f(u.uSisi, sisi);
      gl.uniform1f(u.uS, pose.skala);
      gl.uniform1f(u.uD, D);
      gl.uniform1f(u.uAlpha, alpha);
      gl.uniform1f(u.uTime, waktu);
      gl.uniform1f(u.uKilat, kilat);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
