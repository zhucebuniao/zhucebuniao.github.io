#!/usr/bin/env node
/**
 * Zero-dependency PNG generator for iOS 27 Liquid Glass + Classic Windows PWA icons.
 * Generates public/apple-touch-icon.png (180x180), public/icon-192.png, public/icon-512.png.
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { deflateSync } from 'node:zlib';

const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePNG(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 0; // filter: None
    rgba.copy(raw, rowStart + 1, y * stride, (y + 1) * stride);
  }

  const compressed = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(e0, e1, x) {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

function sdfRoundedBox(px, py, bx, by, r) {
  const qx = Math.abs(px) - bx + r;
  const qy = Math.abs(py) - by + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}

const PANES = [
  {
    cx: -0.172,
    cy: -0.172,
    top: [255, 102, 74],
    bot: [220, 42, 42],
    glow: [242, 80, 34],
  },
  {
    cx: 0.172,
    cy: -0.172,
    top: [152, 232, 52],
    bot: [68, 178, 28],
    glow: [127, 186, 0],
  },
  {
    cx: -0.172,
    cy: 0.172,
    top: [64, 198, 255],
    bot: [0, 108, 235],
    glow: [0, 164, 239],
  },
  {
    cx: 0.172,
    cy: 0.172,
    top: [255, 220, 64],
    bot: [240, 148, 0],
    glow: [255, 185, 0],
  },
];

function renderIcon(size) {
  const rgba = Buffer.alloc(size * size * 4);
  const aa = 1.4 / size;
  const hw = 0.144;
  const hh = 0.144;
  const rad = 0.036;

  for (let y = 0; y < size; y++) {
    const v = (y + 0.5) / size;
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size;

      // 1. Deep Obsidian Liquid Glass base gradient
      const bgT = clamp01(v * 0.85 + u * 0.15);
      let r = 20 * (1 - bgT) + 7 * bgT;
      let g = 28 * (1 - bgT) + 10 * bgT;
      let b = 46 * (1 - bgT) + 18 * bgT;

      // 2. Soft internal caustic light bleed from the 4 Windows panes
      const du = u - 0.5;
      const dv = v - 0.5;
      for (let i = 0; i < 4; i++) {
        const p = PANES[i];
        const dx = du - p.cx;
        const dy = dv - p.cy;
        const d2 = dx * dx + dy * dy;
        const glow = Math.exp(-d2 / 0.075) * 0.24;
        r += p.glow[0] * glow;
        g += p.glow[1] * glow;
        b += p.glow[2] * glow;
      }

      // Subtle frosted inner glass plate vignette
      const plateDist = sdfRoundedBox(du, dv, 0.43, 0.43, 0.14);
      const plateMask = 1 - smoothstep(-aa, aa, plateDist);
      const plateRim =
        smoothstep(-0.012, -0.002, plateDist) * (1 - smoothstep(-0.002, 0.004, plateDist));
      const plateLight = clamp01(0.65 - (du + dv) * 0.9);
      r += plateMask * 7 + plateRim * 52 * plateLight;
      g += plateMask * 9 + plateRim * 58 * plateLight;
      b += plateMask * 14 + plateRim * 72 * plateLight;

      // 3. Subtle classic Windows flag wave coordinates
      const uWave = du + dv * 0.032;
      const vWave = dv - 0.022 * Math.sin(du * Math.PI * 1.65);

      // Soft ambient shadow behind each glass pane
      for (let i = 0; i < 4; i++) {
        const p = PANES[i];
        const sd = sdfRoundedBox(uWave - p.cx - 0.012, vWave - p.cy - 0.026, hw, hh, rad);
        const sh = (1 - smoothstep(-0.015, 0.055, sd)) * 0.38;
        r *= 1 - sh;
        g *= 1 - sh;
        b *= 1 - sh;
      }

      // 4. Sculpted Liquid Glass 4-color Windows panes
      for (let i = 0; i < 4; i++) {
        const p = PANES[i];
        const lx = uWave - p.cx;
        const ly = vWave - p.cy;
        const sd = sdfRoundedBox(lx, ly, hw, hh, rad);
        if (sd > aa * 2) continue;

        const cov = 1 - smoothstep(-aa, aa, sd);
        const ny = clamp01((ly + hh) / (2 * hh));
        const nx = clamp01((lx + hw) / (2 * hw));
        const gradT = clamp01(ny * 0.78 + nx * 0.22);

        // Rich translucent colored glass fill
        let pr = p.top[0] * (1 - gradT) + p.bot[0] * gradT;
        let pg = p.top[1] * (1 - gradT) + p.bot[1] * gradT;
        let pb = p.top[2] * (1 - gradT) + p.bot[2] * gradT;

        // Curved Liquid Glass specular sheen across top of each pane
        const sheenBand =
          (1 - smoothstep(-hh * 0.95, hh * 0.15, ly + lx * 0.22)) *
          smoothstep(-hh, -hh * 0.75, ly);
        const sheen = sheenBand * 0.28;
        pr = pr * (1 - sheen) + 255 * sheen;
        pg = pg * (1 - sheen) + 255 * sheen;
        pb = pb * (1 - sheen) + 255 * sheen;

        // Luminous glass bevel rim (stronger on top-left, softer refraction on bottom-right)
        const rimBand = smoothstep(-0.022, -0.004, sd) * (1 - smoothstep(-0.004, aa, sd));
        const topLeftFactor = clamp01(0.55 - (lx + ly) * 2.4);
        const bottomRightFactor = clamp01((lx + ly) * 1.8 - 0.1) * 0.35;
        const rimStrength = rimBand * (topLeftFactor * 0.65 + bottomRightFactor * 0.32);

        pr = pr * (1 - rimStrength) + 255 * rimStrength;
        pg = pg * (1 - rimStrength) + 255 * rimStrength;
        pb = pb * (1 - rimStrength) + 255 * rimStrength;

        // Composite translucent pane over dark glass background
        const alpha = cov * 0.9;
        r = r * (1 - alpha) + pr * alpha;
        g = g * (1 - alpha) + pg * alpha;
        b = b * (1 - alpha) + pb * alpha;
      }

      // 5. Overarching iOS 27 diagonal liquid specular lens reflection
      const diag = u * 0.68 + v * 0.82;
      const lens = (1 - smoothstep(0.18, 0.76, diag)) * 0.085;
      r = r * (1 - lens) + 255 * lens;
      g = g * (1 - lens) + 255 * lens;
      b = b * (1 - lens) + 255 * lens;

      const idx = (y * size + x) * 4;
      rgba[idx] = r < 0 ? 0 : r > 255 ? 255 : Math.round(r);
      rgba[idx + 1] = g < 0 ? 0 : g > 255 ? 255 : Math.round(g);
      rgba[idx + 2] = b < 0 ? 0 : b > 255 ? 255 : Math.round(b);
      rgba[idx + 3] = 255;
    }
  }

  return encodePNG(size, size, rgba);
}

const targets = [
  { file: 'public/apple-touch-icon.png', size: 180 },
  { file: 'public/icon-192.png', size: 192 },
  { file: 'public/icon-512.png', size: 512 },
];

for (const t of targets) {
  const outPath = resolve(process.cwd(), t.file);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, renderIcon(t.size));
  console.log(`Generated ${t.file} (${t.size}x${t.size})`);
}
