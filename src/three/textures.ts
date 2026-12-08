import * as THREE from 'three';
import { EnvironmentId, JerseyPattern } from '../types/game';

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createAsphaltTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 2048;
  const logical = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRand(4041);

  // Fast ImageData pixel-level mineral aggregate tarmac base (4M pixels in ~15ms)
  const imgData = ctx.createImageData(size, size);
  const buf = imgData.data;
  let s = 4041 >>> 0;
  for (let i = 0; i < buf.length; i += 4) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const r1 = (s >>> 16) & 0xff;
    s = (s * 1664525 + 1013904223) >>> 0;
    const r2 = (s >>> 24) & 0xff;
    const grain = r1 < 55 ? Math.floor((r2 / 255) * 44) - 16 : Math.floor((r2 / 255) * 14) - 7;
    const base = 36 + grain;
    const warm = r1 > 215 ? 4 : 0;
    buf[i] = Math.max(14, Math.min(96, base + warm));
    buf[i + 1] = Math.max(16, Math.min(98, base + 2));
    buf[i + 2] = Math.max(20, Math.min(104, base + 6));
    buf[i + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);

  // Scale 2x for crisp 2K vector grooves, marbles, tar cracks & FIA markings
  ctx.save();
  ctx.scale(2, 2);

  // Subtle longitudinal asphalt paving seam
  ctx.fillStyle = 'rgba(12, 15, 20, 0.28)';
  ctx.fillRect(508, 0, 8, logical);

  // Rubberized racing-line tire wear tracks
  const drawWearBand = (cx: number, width: number, alpha: number) => {
    const g = ctx.createLinearGradient(cx - width * 0.5, 0, cx + width * 0.5, 0);
    g.addColorStop(0, 'rgba(11,13,17,0)');
    g.addColorStop(0.5, `rgba(11,13,17,${alpha})`);
    g.addColorStop(1, 'rgba(11,13,17,0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - width * 0.5, 0, width, logical);
  };
  drawWearBand(330, 184, 0.38);
  drawWearBand(694, 184, 0.38);
  drawWearBand(512, 136, 0.18);

  // Off-line rubber marbles along outer track edges
  for (let i = 0; i < 2400; i++) {
    const side = rand() > 0.5 ? 1 : -1;
    const x = side > 0 ? 78 + rand() * 88 : logical - 166 + rand() * 88;
    const y = rand() * logical;
    ctx.fillStyle = rand() > 0.4 ? 'rgba(12, 14, 18, 0.55)' : 'rgba(20, 22, 28, 0.4)';
    ctx.fillRect(x, y, 1.5 + rand() * 2.2, 1.5 + rand() * 3.0);
  }

  // Subtle weathered tar-seal micro-cracks
  ctx.strokeStyle = 'rgba(10, 12, 16, 0.46)';
  ctx.lineWidth = 1.4;
  for (let c = 0; c < 14; c++) {
    let cx = 120 + rand() * 784;
    let cy = rand() * logical;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    for (let st = 0; st < 7; st++) {
      cx += (rand() - 0.5) * 42;
      cy += 28 + rand() * 44;
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  }

  // Outer crisp FIA-style white track boundary lines
  ctx.fillStyle = '#e7ebf2';
  ctx.fillRect(48, 0, 24, logical);
  ctx.fillRect(952, 0, 24, logical);

  // Subtle dark shoulder runoff next to painted lines
  ctx.fillStyle = 'rgba(10, 13, 18, 0.38)';
  ctx.fillRect(0, 0, 44, logical);
  ctx.fillRect(980, 0, 44, logical);

  // Center dashed lane line
  ctx.fillStyle = 'rgba(241, 245, 249, 0.88)';
  ctx.fillRect(502, 48, 20, 352);
  ctx.fillRect(502, 560, 20, 352);

  // Aggregate speckle over painted lines for realistic weathered paint
  for (let i = 0; i < 2000; i++) {
    ctx.fillStyle = 'rgba(35, 39, 46, 0.36)';
    const x = rand() > 0.5 ? 48 + rand() * 24 : 952 + rand() * 24;
    ctx.fillRect(x, rand() * logical, 1.8, 1.8);
    ctx.fillRect(502 + rand() * 20, rand() * logical, 1.8, 1.8);
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createAsphaltBumpTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const imgData = ctx.createImageData(size, size);
  const buf = imgData.data;
  let s = 8123 >>> 0;
  for (let i = 0; i < buf.length; i += 4) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const v = 78 + ((s >>> 24) % 116);
    buf[i] = v;
    buf[i + 1] = v;
    buf[i + 2] = v;
    buf[i + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);

  ctx.fillStyle = 'rgba(138,138,138,0.28)';
  ctx.fillRect(124, 0, 88, size);
  ctx.fillRect(300, 0, 88, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createAsphaltNormalTexture(maxAnisotropy: number): THREE.DataTexture {
  const size = 512;
  const heights = new Float32Array(size * size);
  const rand = seededRand(9921);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const u = x / size;
      // Smoother polished rubber bands along tire tracks
      const trackSmooth =
        Math.exp(-Math.pow((u - 0.32) / 0.08, 2)) +
        Math.exp(-Math.pow((u - 0.68) / 0.08, 2));
      const amp = 1.0 - 0.52 * Math.min(1, trackSmooth);
      heights[idx] = (rand() - 0.5) * amp;
    }
  }

  const data = new Uint8Array(size * size * 4);
  const strength = 2.8;
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (heights[y * size + xp] - heights[y * size + xm]) * strength;
      const dy = (heights[yp * size + x] - heights[ym * size + x]) * strength;
      const nz = 1.0;
      const invLen = 1 / Math.hypot(dx, dy, nz);
      const out = (y * size + x) * 4;
      data[out] = Math.round(((-dx * invLen) * 0.5 + 0.5) * 255);
      data[out + 1] = Math.round(((-dy * invLen) * 0.5 + 0.5) * 255);
      data[out + 2] = Math.round(((nz * invLen) * 0.5 + 0.5) * 255);
      data[out + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function createAsphaltRoughnessTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRand(5412);

  // High roughness base (rough aggregate ~0.84)
  ctx.fillStyle = '#d6d6d6';
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.scale(2, 2);
  // Slightly smoother polished racing lines (creates realistic grazing specular sheen)
  const drawBand = (cx: number, w: number) => {
    const g = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
    g.addColorStop(0, 'rgba(135,135,135,0)');
    g.addColorStop(0.5, 'rgba(122,122,122,0.72)');
    g.addColorStop(1, 'rgba(135,135,135,0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - w / 2, 0, w, 256);
  };
  drawBand(82, 48);
  drawBand(174, 48);

  for (let i = 0; i < 8500; i++) {
    const v = 175 + Math.floor(rand() * 65);
    ctx.fillStyle = `rgba(${v},${v},${v},0.4)`;
    ctx.fillRect(rand() * 256, rand() * 256, 1.5, 1.5);
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createCarbonWeaveTexture(maxAnisotropy = 8): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#11141a';
  ctx.fillRect(0, 0, size, size);

  const cell = 16;
  for (let y = 0; y < size; y += cell) {
    for (let x = 0; x < size; x += cell) {
      const diag = ((x / cell) + (y / cell)) % 2 === 0;
      const g = ctx.createLinearGradient(x, y, x + cell, y + cell);
      if (diag) {
        g.addColorStop(0, '#1e232e');
        g.addColorStop(0.5, '#2b3242');
        g.addColorStop(1, '#141820');
      } else {
        g.addColorStop(0, '#101319');
        g.addColorStop(0.5, '#191e27');
        g.addColorStop(1, '#0d1015');
      }
      ctx.fillStyle = g;
      ctx.fillRect(x, y, cell, cell);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(12, 12);
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createCarbonWeaveNormalTexture(maxAnisotropy = 8): THREE.DataTexture {
  const size = 256;
  const heights = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // 2x2 twill carbon weave height field
      const tx = (x % 16) / 16;
      const ty = (y % 16) / 16;
      const shift = Math.floor(y / 16) % 2;
      const isWarp = (Math.floor(x / 16) + shift) % 2 === 0;
      const ridge = isWarp
        ? Math.sin(tx * Math.PI) * 0.85
        : Math.sin(ty * Math.PI) * 0.85;
      heights[y * size + x] = ridge;
    }
  }

  const data = new Uint8Array(size * size * 4);
  const strength = 2.4;
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (heights[y * size + xp] - heights[y * size + xm]) * strength;
      const dy = (heights[yp * size + x] - heights[ym * size + x]) * strength;
      const nz = 1.0;
      const invLen = 1 / Math.hypot(dx, dy, nz);
      const out = (y * size + x) * 4;
      data[out] = Math.round(((-dx * invLen) * 0.5 + 0.5) * 255);
      data[out + 1] = Math.round(((-dy * invLen) * 0.5 + 0.5) * 255);
      data[out + 2] = Math.round(((nz * invLen) * 0.5 + 0.5) * 255);
      data[out + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 12);
  tex.anisotropy = maxAnisotropy;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function createTireNormalTexture(maxAnisotropy = 8): THREE.DataTexture {
  const size = 256;
  const heights = new Float32Array(size * size);
  const rand = seededRand(6173);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Micro-rubber grain + subtle circumferential mold rib
      const moldLine = x === 127 || x === 128 ? -0.35 : 0;
      heights[y * size + x] = (rand() - 0.5) * 0.45 + moldLine;
    }
  }
  const data = new Uint8Array(size * size * 4);
  const strength = 1.9;
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (heights[y * size + xp] - heights[y * size + xm]) * strength;
      const dy = (heights[yp * size + x] - heights[ym * size + x]) * strength;
      const nz = 1.0;
      const invLen = 1 / Math.hypot(dx, dy, nz);
      const out = (y * size + x) * 4;
      data[out] = Math.round(((-dx * invLen) * 0.5 + 0.5) * 255);
      data[out + 1] = Math.round(((-dy * invLen) * 0.5 + 0.5) * 255);
      data[out + 2] = Math.round(((nz * invLen) * 0.5 + 0.5) * 255);
      data[out + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 6);
  tex.anisotropy = maxAnisotropy;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function createTireRoughnessTexture(maxAnisotropy = 8): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRand(6174);

  // Satin scrubbed center tread vs matte sidewall
  const g = ctx.createLinearGradient(0, 0, size, 0);
  g.addColorStop(0, '#e8e8e8');
  g.addColorStop(0.25, '#c4c4c4');
  g.addColorStop(0.5, '#b0b0b0');
  g.addColorStop(0.75, '#c4c4c4');
  g.addColorStop(1, '#e8e8e8');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 4200; i++) {
    const v = 155 + Math.floor(rand() * 85);
    ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    ctx.fillRect(rand() * size, rand() * size, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createBrakeDiscTexture(maxAnisotropy = 8): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.save();
  ctx.scale(2, 2);
  const cx = 128;
  const cy = 128;

  ctx.fillStyle = '#4b515c';
  ctx.fillRect(0, 0, 256, 256);

  // Concentric brushed machining grooves
  for (let r = 36; r < 122; r += 3) {
    ctx.strokeStyle = r % 6 === 0 ? 'rgba(210, 220, 232, 0.25)' : 'rgba(28, 32, 38, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Cross-drilled ventilation holes in spiral pattern
  ctx.fillStyle = '#181b20';
  const rings = [52, 70, 88, 106];
  for (let i = 0; i < 18; i++) {
    const baseAngle = (i / 18) * Math.PI * 2;
    rings.forEach((rad, rIdx) => {
      const a = baseAngle + rIdx * 0.12;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, 3.1, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createFabricNormalTexture(maxAnisotropy = 4): THREE.DataTexture {
  const size = 64;
  const heights = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      heights[y * size + x] =
        Math.sin((x / 4) * Math.PI * 2) * 0.45 + Math.cos((y / 4) * Math.PI * 2) * 0.45;
    }
  }
  const data = new Uint8Array(size * size * 4);
  const strength = 1.4;
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (heights[y * size + xp] - heights[y * size + xm]) * strength;
      const dy = (heights[yp * size + x] - heights[ym * size + x]) * strength;
      const nz = 1.0;
      const invLen = 1 / Math.hypot(dx, dy, nz);
      const out = (y * size + x) * 4;
      data[out] = Math.round(((-dx * invLen) * 0.5 + 0.5) * 255);
      data[out + 1] = Math.round(((-dy * invLen) * 0.5 + 0.5) * 255);
      data[out + 2] = Math.round(((nz * invLen) * 0.5 + 0.5) * 255);
      data[out + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.anisotropy = maxAnisotropy;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function createCurbNormalTexture(maxAnisotropy = 4): THREE.DataTexture {
  const size = 128;
  const heights = new Float32Array(size * size);
  const rand = seededRand(2901);
  for (let y = 0; y < size; y++) {
    const rib = Math.sin((y / size) * Math.PI * 16) * 0.75;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const bevel = Math.sin(u * Math.PI) * 0.35;
      heights[y * size + x] = rib + bevel + (rand() - 0.5) * 0.14;
    }
  }
  const data = new Uint8Array(size * size * 4);
  const strength = 2.6;
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (heights[y * size + xp] - heights[y * size + xm]) * strength;
      const dy = (heights[yp * size + x] - heights[ym * size + x]) * strength;
      const nz = 1.0;
      const invLen = 1 / Math.hypot(dx, dy, nz);
      const out = (y * size + x) * 4;
      data[out] = Math.round(((-dx * invLen) * 0.5 + 0.5) * 255);
      data[out + 1] = Math.round(((-dy * invLen) * 0.5 + 0.5) * 255);
      data[out + 2] = Math.round(((nz * invLen) * 0.5 + 0.5) * 255);
      data[out + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function createF1DashTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#070b12';
  ctx.fillRect(0, 0, 256, 128);

  // Top RPM shift LED bar (green -> red -> purple)
  const ledColors = [
    '#22c55e', '#22c55e', '#22c55e', '#22c55e',
    '#ef4444', '#ef4444', '#ef4444', '#ef4444',
    '#a855f7', '#a855f7', '#a855f7', '#a855f7',
  ];
  ledColors.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(22 + i * 19, 16, 5.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Telemetry LCD panel frame
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(14, 30, 228, 86);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 30, 228, 86);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 42px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('8', 128, 68);

  ctx.fillStyle = '#22c55e';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('ERS 100% · DRS', 128, 102);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createWaterNormalTexture(maxAnisotropy = 4): THREE.DataTexture {
  const size = 256;
  const heights = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    const v = (y / size) * Math.PI * 2;
    for (let x = 0; x < size; x++) {
      const u = (x / size) * Math.PI * 2;
      // Multi-directional overlapping capillary & wind waves (seamless tile)
      const h =
        Math.sin(u * 4 + v * 3) * 0.42 +
        Math.cos(u * 7 - v * 5) * 0.28 +
        Math.sin(u * 11 + v * 9) * 0.16 +
        Math.cos(u * 15 - v * 13) * 0.1;
      heights[y * size + x] = h;
    }
  }

  const data = new Uint8Array(size * size * 4);
  const strength = 1.6;
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (heights[y * size + xp] - heights[y * size + xm]) * strength;
      const dy = (heights[yp * size + x] - heights[ym * size + x]) * strength;
      const nz = 1.0;
      const invLen = 1 / Math.hypot(dx, dy, nz);
      const out = (y * size + x) * 4;
      data[out] = Math.round(((-dx * invLen) * 0.5 + 0.5) * 255);
      data[out + 1] = Math.round(((-dy * invLen) * 0.5 + 0.5) * 255);
      data[out + 2] = Math.round(((nz * invLen) * 0.5 + 0.5) * 255);
      data[out + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function createGroundTexture(envId: EnvironmentId, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRand(3000 + envId.length * 97);

  ctx.save();
  ctx.scale(2, 2);

  const palettes: Record<EnvironmentId, { base: string; a: string; b: string }> = {
    city: { base: '#464e59', a: '#39404a', b: '#545d69' },
    mountain: { base: '#576152', a: '#454c41', b: '#73796c' },
    forest: { base: '#274226', a: '#1c331c', b: '#385c33' },
    countryside: { base: '#467532', a: '#376125', b: '#5c8f3e' },
    stadium: { base: '#286636', a: '#21542c', b: '#327a42' },
    desert: { base: '#b06639', a: '#924f26', b: '#c77f4f' },
    coastal: { base: '#748753', a: '#b5a47a', b: '#56733f' },
    snow: { base: '#d9e6f0', a: '#bad0e2', b: '#eef5fb' },
    night: { base: '#1a2332', a: '#121925', b: '#263245' },
  };

  const p = palettes[envId];
  ctx.fillStyle = p.base;
  ctx.fillRect(0, 0, 512, 512);

  if (envId === 'city' || envId === 'night') {
    ctx.strokeStyle = envId === 'night' ? 'rgba(90, 120, 165, 0.22)' : 'rgba(20, 25, 32, 0.3)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= 512; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }
    for (let y = 0; y <= 512; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }
  } else if (envId === 'stadium') {
    ctx.fillStyle = p.a;
    for (let y = 0; y < 512; y += 64) {
      ctx.fillRect(0, y, 512, 32);
    }
  } else if (envId === 'desert') {
    ctx.fillStyle = 'rgba(227, 168, 114, 0.26)';
    for (let y = 0; y < 512; y += 48) {
      ctx.fillRect(0, y, 512, 16);
    }
  } else if (envId === 'snow') {
    ctx.fillStyle = 'rgba(182, 208, 232, 0.38)';
    for (let y = 0; y < 512; y += 40) {
      ctx.fillRect(0, y, 512, 14);
    }
  }

  for (let i = 0; i < 14000; i++) {
    ctx.fillStyle = rand() > 0.5 ? p.a : p.b;
    ctx.globalAlpha = 0.3;
    ctx.fillRect(rand() * 512, rand() * 512, 2.2, 2.2);
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(90, 90);
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createGroundNormalTexture(envId: EnvironmentId, maxAnisotropy: number): THREE.DataTexture {
  const size = 256;
  const heights = new Float32Array(size * size);
  const rand = seededRand(7100 + envId.length * 53);

  const isRidged = envId === 'desert' || envId === 'snow';
  const isPaved = envId === 'city' || envId === 'night';

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let h = (rand() - 0.5) * 0.45;
      if (isRidged) {
        h += Math.sin((y / size) * Math.PI * 12 + Math.sin((x / size) * Math.PI * 4) * 1.4) * 0.5;
      } else if (isPaved) {
        const seam = x % 32 === 0 || y % 32 === 0 ? -0.8 : 0;
        h = h * 0.25 + seam;
      } else {
        h += Math.sin((x / size) * Math.PI * 8) * Math.cos((y / size) * Math.PI * 8) * 0.3;
      }
      heights[y * size + x] = h;
    }
  }

  const data = new Uint8Array(size * size * 4);
  const strength = 1.8;
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (heights[y * size + xp] - heights[y * size + xm]) * strength;
      const dy = (heights[yp * size + x] - heights[ym * size + x]) * strength;
      const nz = 1.0;
      const invLen = 1 / Math.hypot(dx, dy, nz);
      const out = (y * size + x) * 4;
      data[out] = Math.round(((-dx * invLen) * 0.5 + 0.5) * 255);
      data[out + 1] = Math.round(((-dy * invLen) * 0.5 + 0.5) * 255);
      data[out + 2] = Math.round(((nz * invLen) * 0.5 + 0.5) * 255);
      data[out + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(90, 90);
  tex.anisotropy = maxAnisotropy;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function createBuildingTexture(seed: number, nightMode = false): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  ctx.save();
  ctx.scale(2, 2);

  const tones = nightMode
    ? ['#111827', '#162033', '#1a2438', '#0f172a']
    : ['#2c3748', '#334155', '#3c495e', '#475569'];
  ctx.fillStyle = tones[seed % tones.length];
  ctx.fillRect(0, 0, 256, 512);

  // Horizontal floor spandrel bands for architectural depth
  ctx.fillStyle = nightMode ? '#090e1a' : '#1f2937';
  const cols = 6;
  const rows = 14;
  const padX = 10;
  const padY = 10;
  const w = (256 - padX * (cols + 1)) / cols;
  const h = (512 - padY * (rows + 1)) / rows;

  for (let r = 0; r < rows; r++) {
    const wy = padY + r * (h + padY);
    ctx.fillStyle = nightMode ? '#090e1a' : '#232c3b';
    ctx.fillRect(0, wy + h + 1, 256, padY - 2);

    for (let c = 0; c < cols; c++) {
      const wx = padX + c * (w + padX);
      const lit = ((r * 7 + c * 13 + seed) % (nightMode ? 3 : 5)) !== 0;
      if (nightMode) {
        const cyanWindow = (r + c) % 4 === 0;
        ctx.fillStyle = lit ? (cyanWindow ? '#38bdf8' : '#fbbf24') : '#0b1220';
      } else {
        const grad = ctx.createLinearGradient(wx, wy, wx, wy + h);
        if (lit) {
          grad.addColorStop(0, '#9bd0f2');
          grad.addColorStop(0.55, '#649cc4');
          grad.addColorStop(1, '#3b5873');
        } else {
          grad.addColorStop(0, '#1e293b');
          grad.addColorStop(1, '#111827');
        }
        ctx.fillStyle = grad;
      }
      ctx.fillRect(wx, wy, w, h);

      // Subtle window mullion divider
      ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
      ctx.fillRect(wx + w * 0.48, wy, 2, h);
    }
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createJerseyTexture(params: {
  primary: string;
  secondary: string;
  accent: string;
  pattern: JerseyPattern;
  clubCode: string;
  raceNumber?: string;
  maxAnisotropy?: number;
}): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  ctx.save();
  ctx.scale(2, 2);

  // Base primary fill
  ctx.fillStyle = params.primary;
  ctx.fillRect(0, 0, 512, 512);

  // Pattern styling
  ctx.fillStyle = params.secondary;
  if (params.pattern === 'stripes') {
    for (let x = 0; x < 512; x += 64) {
      ctx.fillRect(x, 0, 32, 512);
    }
  } else if (params.pattern === 'hoops') {
    for (let y = 0; y < 512; y += 72) {
      ctx.fillRect(0, y, 512, 34);
    }
  } else if (params.pattern === 'halves') {
    ctx.fillRect(256, 0, 256, 512);
  } else if (params.pattern === 'sash') {
    ctx.save();
    ctx.translate(256, 256);
    ctx.rotate(-Math.PI / 5);
    ctx.fillRect(-420, -45, 840, 90);
    ctx.restore();
  } else if (params.pattern === 'chevron') {
    ctx.fillRect(0, 160, 512, 95);
    ctx.fillStyle = params.accent;
    ctx.fillRect(0, 152, 512, 10);
    ctx.fillRect(0, 255, 512, 10);
  } else {
    ctx.fillStyle = params.secondary;
    ctx.fillRect(0, 0, 512, 42);
    ctx.fillRect(0, 455, 512, 57);
  }

  // Subtle fabric micro-weave shading
  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  for (let y = 0; y < 512; y += 4) {
    ctx.fillRect(0, y, 512, 1);
  }
  ctx.fillStyle = 'rgba(0, 0, 0, 0.06)';
  for (let x = 0; x < 512; x += 8) {
    ctx.fillRect(x, 0, 2, 512);
  }

  // Accent collar, seam lines & trim
  ctx.fillStyle = params.accent;
  ctx.fillRect(0, 0, 512, 18);
  ctx.fillRect(0, 488, 512, 24);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
  ctx.fillRect(110, 0, 4, 512);
  ctx.fillRect(398, 0, 4, 512);

  // Back of jersey race number plate
  ctx.fillStyle = 'rgba(255,255,255,0.94)';
  ctx.fillRect(196, 275, 120, 110);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4;
  ctx.strokeRect(196, 275, 120, 110);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 54px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(params.raceNumber ?? '10', 256, 330);

  // Club short code header above number
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(186, 224, 140, 38);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(params.clubCode.slice(0, 4), 256, 244);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = params.maxAnisotropy ?? 8;
  texture.needsUpdate = true;
  return texture;
}

export function createFinishBannerTexture(maxAnisotropy = 8): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.save();
  ctx.scale(2, 2);

  const sq = 32;
  for (let y = 0; y < 256; y += sq) {
    for (let x = 0; x < 1024; x += sq) {
      const dark = ((x / sq) + (y / sq)) % 2 === 0;
      ctx.fillStyle = dark ? '#0f172a' : '#f8fafc';
      ctx.fillRect(x, y, sq, sq);
    }
  }

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(140, 48, 744, 160);
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 8;
  ctx.strokeRect(140, 48, 744, 160);

  ctx.fillStyle = '#f59e0b';
  ctx.font = 'bold 56px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FINISH LINE', 512, 108);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('Y4 SHINANO · GRAND PRIX', 512, 164);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createDistanceBannerTexture(label: string, maxAnisotropy = 8): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.save();
  ctx.scale(2, 2);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 0, 512, 12);
  ctx.fillRect(0, 116, 512, 12);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 52px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 256, 66);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 120);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.64)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.28)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export function createSkyDomeTexture(
  envId: EnvironmentId,
  skyColor: string,
  fogColor: string
): THREE.CanvasTexture {
  // True 4K UHD panoramic sky dome (4096 x 2048)
  const canvas = document.createElement('canvas');
  canvas.width = 4096;
  canvas.height = 2048;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRand(2025 + envId.length * 17);

  ctx.save();
  ctx.scale(4, 4);

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  if (envId === 'night') {
    grad.addColorStop(0, '#040812');
    grad.addColorStop(0.38, skyColor);
    grad.addColorStop(0.53, fogColor);
    grad.addColorStop(1, fogColor);
  } else if (envId === 'stadium') {
    grad.addColorStop(0, '#0c1528');
    grad.addColorStop(0.35, skyColor);
    grad.addColorStop(0.53, fogColor);
    grad.addColorStop(1, fogColor);
  } else if (envId === 'desert') {
    grad.addColorStop(0, '#5d4766');
    grad.addColorStop(0.28, skyColor);
    grad.addColorStop(0.52, fogColor);
    grad.addColorStop(1, fogColor);
  } else {
    grad.addColorStop(0, '#163f6e');
    grad.addColorStop(0.28, skyColor);
    grad.addColorStop(0.51, fogColor);
    grad.addColorStop(1, fogColor);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  if (envId === 'night' || envId === 'stadium') {
    for (let i = 0; i < 360; i++) {
      const x = rand() * 1024;
      const y = rand() * 215;
      const alpha = 0.2 + rand() * 0.72;
      const r = rand() > 0.85 ? 1.2 : 0.65;
      ctx.fillStyle = `rgba(226, 240, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (envId === 'night') {
      // Soft moonlight halo
      const moonGrad = ctx.createRadialGradient(740, 140, 6, 740, 140, 95);
      moonGrad.addColorStop(0, 'rgba(226, 240, 255, 0.92)');
      moonGrad.addColorStop(0.14, 'rgba(219, 234, 254, 0.55)');
      moonGrad.addColorStop(0.4, 'rgba(147, 197, 253, 0.14)');
      moonGrad.addColorStop(1, 'rgba(147, 197, 253, 0)');
      ctx.fillStyle = moonGrad;
      ctx.fillRect(630, 30, 220, 220);
    }
  } else {
    // Atmospheric horizon Mie scattering + solar disc aligned with key light
    const sunX = 680;
    const sunY = 174;
    const sunGrad = ctx.createRadialGradient(sunX, sunY, 5, sunX, sunY, 240);
    sunGrad.addColorStop(0, 'rgba(255, 254, 248, 0.98)');
    sunGrad.addColorStop(0.06, 'rgba(255, 250, 228, 0.82)');
    sunGrad.addColorStop(0.22, 'rgba(255, 236, 190, 0.36)');
    sunGrad.addColorStop(0.55, 'rgba(255, 224, 175, 0.12)');
    sunGrad.addColorStop(1, 'rgba(255, 234, 185, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(sunX - 245, 0, 490, 410);

    // Horizon atmospheric scatter band
    const hazeGrad = ctx.createLinearGradient(0, 210, 0, 290);
    hazeGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    hazeGrad.addColorStop(0.52, 'rgba(255, 248, 238, 0.28)');
    hazeGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = hazeGrad;
    ctx.fillRect(0, 210, 1024, 80);

    // Multi-layered volumetric-style sunlit & shadowed clouds
    for (let c = 0; c < 68; c++) {
      const cx = rand() * 1024;
      const cy = 68 + rand() * 164;
      const rx = 42 + rand() * 115;
      const ry = 9 + rand() * 18;
      // Soft cool underside
      const underGrad = ctx.createRadialGradient(cx, cy + ry * 0.35, 3, cx, cy + ry * 0.2, rx);
      underGrad.addColorStop(0, 'rgba(182, 202, 228, 0.22)');
      underGrad.addColorStop(1, 'rgba(182, 202, 228, 0)');
      ctx.save();
      ctx.translate(cx, cy + ry * 0.25);
      ctx.scale(1, ry / rx);
      ctx.translate(-cx, -(cy + ry * 0.25));
      ctx.fillStyle = underGrad;
      ctx.beginPath();
      ctx.arc(cx, cy + ry * 0.25, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Bright sunlit top rim
      const cGrad = ctx.createRadialGradient(cx, cy - ry * 0.25, 3, cx, cy, rx);
      cGrad.addColorStop(0, 'rgba(255, 252, 246, 0.38)');
      cGrad.addColorStop(0.6, 'rgba(244, 248, 255, 0.16)');
      cGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      ctx.translate(-cx, -cy);
      ctx.fillStyle = cGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
}

export function createRiderTagTexture(
  shortCode: string,
  primaryColor: string,
  secondaryColor: string,
  raceNumber: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 144;
  const ctx = canvas.getContext('2d')!;
  ctx.save();
  ctx.scale(2, 2);

  ctx.clearRect(0, 0, 256, 72);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.fillRect(8, 8, 240, 56);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(8, 8, 240, 56);

  ctx.fillStyle = primaryColor;
  ctx.fillRect(10, 10, 14, 26);
  ctx.fillStyle = secondaryColor;
  ctx.fillRect(10, 36, 14, 26);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(shortCode.slice(0, 4), 36, 37);

  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 26px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`#${raceNumber}`, 236, 37);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createCaseOhTagTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 168;
  const ctx = canvas.getContext('2d')!;
  ctx.save();
  ctx.scale(2, 2);

  ctx.clearRect(0, 0, 320, 84);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
  ctx.fillRect(6, 6, 308, 72);
  ctx.strokeStyle = '#3b82f6';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 308, 72);

  ctx.fillStyle = '#ea580c';
  ctx.fillRect(10, 10, 14, 64);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CASEOH', 170, 30);

  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('SUPERFAN', 170, 58);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createCaseOhSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;
  ctx.save();
  ctx.scale(2, 2);

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 160);
  ctx.strokeStyle = '#1d4ed8';
  ctx.lineWidth = 10;
  ctx.strokeRect(6, 6, 244, 148);

  ctx.fillStyle = '#1d4ed8';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CASEOH', 128, 48);

  ctx.fillStyle = '#ea580c';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('#1 FAN!!', 128, 92);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('SEND IT!!', 128, 128);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

