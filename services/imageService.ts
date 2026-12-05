import { CUSTOM_ANIMATION_STATES } from '../animation/animationRegistry.ts';
import { computeRigFrameMetrics } from '../animation/spritePlayer.ts';
import type { CustomPetRigColors } from '../types/pawmate';

export const ALLOWED_PET_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
]);

export const ALLOWED_PET_IMAGE_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
]);

export const MAX_PET_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

export function validatePetImageFile(file: {
  name: string;
  type: string;
  size: number;
}): FileValidationResult {
  const lowerName = (file.name || '').toLowerCase();
  const dotIdx = lowerName.lastIndexOf('.');
  const ext = dotIdx >= 0 ? lowerName.slice(dotIdx) : '';

  if (!ALLOWED_PET_IMAGE_TYPES.has(file.type) && !ALLOWED_PET_IMAGE_EXTENSIONS.has(ext)) {
    return {
      valid: false,
      error: 'Unsupported file format. Please upload PNG, JPG, JPEG, or WEBP.',
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error: 'The selected image file is empty.',
    };
  }

  if (file.size > MAX_PET_IMAGE_BYTES) {
    return {
      valid: false,
      error: 'Image exceeds the 8 MB safety limit. Please choose a smaller file.',
    };
  }

  return { valid: true };
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Unable to read image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read uploaded image.'));
    reader.readAsDataURL(file);
  });
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0'))
      .join('')
  );
}

function darkenHex(hex: string, factor: number = 0.65): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) || 160;
  const g = parseInt(clean.slice(2, 4), 16) || 140;
  const b = parseInt(clean.slice(4, 6), 16) || 120;
  return rgbToHex(r * factor, g * factor, b * factor);
}

export interface CutoutCropOptions {
  zoom: number; // 1..2.5
  offsetX: number; // -0.5..0.5
  offsetY: number; // -0.5..0.5
  removeBackground: boolean;
  tolerance: number; // 18..90
}

/**
 * Crops the uploaded pet photo on an HTML5 Canvas, strips uniform/checkerboard
 * border backgrounds into clean alpha transparency, and extracts coat colors
 * for the articulated animation rig.
 */
export async function processPetPhotoCutout(
  imageSrc: string,
  options: CutoutCropOptions
): Promise<{
  cutoutDataUrl: string;
  extractedColors: CustomPetRigColors;
}> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Could not decode pet image.'));
    el.src = imageSrc;
  });

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable.');
  }

  const minSide = Math.min(img.naturalWidth, img.naturalHeight);
  const cropSide = minSide / Math.max(1, options.zoom);
  const centerX = img.naturalWidth / 2 + options.offsetX * minSide;
  const centerY = img.naturalHeight / 2 + options.offsetY * minSide;
  const sx = Math.max(0, Math.min(img.naturalWidth - cropSide, centerX - cropSide / 2));
  const sy = Math.max(0, Math.min(img.naturalHeight - cropSide, centerY - cropSide / 2));

  ctx.clearRect(0, 0, size, size);
  ctx.drawImage(img, sx, sy, cropSide, cropSide, 0, 0, size, size);

  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;

  // Sample border pixels to estimate background color(s)
  const sampleCoords = [
    [4, 4],
    [size - 5, 4],
    [4, size - 5],
    [size - 5, size - 5],
    [Math.floor(size / 2), 4],
    [4, Math.floor(size / 2)],
  ];
  const bgSamples = sampleCoords.map(([x, y]) => {
    const idx = (y * size + x) * 4;
    return [data[idx], data[idx + 1], data[idx + 2], data[idx + 3]];
  });

  if (options.removeBackground) {
    // Flood-fill from corners & edges when pixel is close to edge sample OR dark/light checkerboard neutral
    const visited = new Uint8Array(size * size);
    const queue = new Int32Array(size * size);
    let head = 0;
    let tail = 0;

    const pushIfEdgeBg = (x: number, y: number) => {
      const pos = y * size + x;
      if (visited[pos]) return;
      visited[pos] = 1;
      queue[tail++] = pos;
    };

    for (let x = 0; x < size; x++) {
      pushIfEdgeBg(x, 0);
      pushIfEdgeBg(x, size - 1);
    }
    for (let y = 0; y < size; y++) {
      pushIfEdgeBg(0, y);
      pushIfEdgeBg(size - 1, y);
    }

    const tol = options.tolerance;
    const isBgLike = (r: number, g: number, b: number, a: number): boolean => {
      if (a < 20) return true;
      for (const [sr, sg, sb] of bgSamples) {
        const dist = Math.hypot(r - sr, g - sg, b - sb);
        if (dist <= tol) return true;
      }
      // Handle dark/light checkerboard backgrounds (common on transparent preview exports)
      const isNeutralGray = Math.abs(r - g) < 10 && Math.abs(g - b) < 10;
      if (isNeutralGray && ((r >= 24 && r <= 78) || r >= 232)) {
        return true;
      }
      return false;
    };

    while (head < tail) {
      const pos = queue[head++];
      const idx = pos * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];

      if (!isBgLike(r, g, b, a)) continue;
      data[idx + 3] = 0;

      const x = pos % size;
      const y = (pos - x) / size;
      if (x > 0 && !visited[pos - 1]) {
        visited[pos - 1] = 1;
        queue[tail++] = pos - 1;
      }
      if (x < size - 1 && !visited[pos + 1]) {
        visited[pos + 1] = 1;
        queue[tail++] = pos + 1;
      }
      if (y > 0 && !visited[pos - size]) {
        visited[pos - size] = 1;
        queue[tail++] = pos - size;
      }
      if (y < size - 1 && !visited[pos + size]) {
        visited[pos + size] = 1;
        queue[tail++] = pos + size;
      }
    }

    // Soft circular edge cleanup so any stray outer rim stays clean
    const cx = size / 2;
    const cy = size / 2;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const pos = y * size + x;
        const idx = pos * 4;
        const dist = Math.hypot(x - cx, y - cy);
        if (dist > size * 0.48) {
          data[idx + 3] = 0;
        } else if (dist > size * 0.43 && data[idx + 3] > 0) {
          const fade = 1 - (dist - size * 0.43) / (size * 0.05);
          data[idx + 3] = Math.round(data[idx + 3] * Math.max(0, fade));
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
  }

  // Extract representative coat color from center foreground pixels
  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let count = 0;
  for (let y = 64; y < 192; y += 4) {
    for (let x = 64; x < 192; x += 4) {
      const idx = (y * size + x) * 4;
      if (data[idx + 3] > 180) {
        rSum += data[idx];
        gSum += data[idx + 1];
        bSum += data[idx + 2];
        count++;
      }
    }
  }

  const primary =
    count > 0
      ? rgbToHex(rSum / count, gSum / count, bSum / count)
      : '#D6A87C';

  const extractedColors: CustomPetRigColors = {
    coatPrimary: primary,
    coatSecondary: darkenHex(primary, 0.62),
    belly: '#FFF9F3',
    earInner: '#F5C4C4',
    nose: '#1E293B',
    cheek: '#FCA5A5',
  };

  return {
    cutoutDataUrl: canvas.toDataURL('image/png'),
    extractedColors,
  };
}

/**
 * Generates an articulated 14-state transparent sprite sheet PNG combining
 * the pet's cropped head cutout with animated body, paws, and tail poses.
 */
export async function buildArticulatedSpriteSheet(
  cutoutDataUrl: string,
  rigColors: CustomPetRigColors
): Promise<string> {
  const headImg = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Failed to load pet cutout.'));
    el.src = cutoutDataUrl;
  });

  const cols = 7;
  const rows = 2;
  const cellSize = 96;
  const sheet = document.createElement('canvas');
  sheet.width = cols * cellSize;
  sheet.height = rows * cellSize;
  const ctx = sheet.getContext('2d');
  if (!ctx) return cutoutDataUrl;

  CUSTOM_ANIMATION_STATES.slice(0, 14).forEach((state, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const ox = col * cellSize;
    const oy = row * cellSize;
    const metrics = computeRigFrameMetrics(state, 350, 1);

    ctx.save();
    ctx.translate(ox + cellSize / 2, oy + cellSize / 2 + metrics.bobY * 0.45);
    ctx.rotate((metrics.tiltDeg * Math.PI) / 180);
    ctx.scale(metrics.scaleX, metrics.scaleY);

    // Shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
    ctx.beginPath();
    ctx.ellipse(0, 34, 20, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Articulated tail
    ctx.strokeStyle = rigColors.coatSecondary;
    ctx.fillStyle = rigColors.coatPrimary;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(22, 18, 8, 5, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Articulated body
    ctx.beginPath();
    ctx.ellipse(0, 18, 19, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Belly patch
    ctx.fillStyle = rigColors.belly;
    ctx.beginPath();
    ctx.ellipse(0, 20, 11, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Paws
    const pawRaise = state === 'begging' || state === 'dancing' ? -8 : 0;
    ctx.fillStyle = rigColors.belly;
    ctx.beginPath();
    ctx.ellipse(-10, 30 + pawRaise, 5.5, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(10, 30 - pawRaise * 0.4, 5.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Circular clipped head cutout
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, -10, 23, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(headImg, -23, -33, 46, 46);
    ctx.restore();

    ctx.strokeStyle = rigColors.coatSecondary;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -10, 23, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  });

  return sheet.toDataURL('image/png');
}
