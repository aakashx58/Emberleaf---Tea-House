export interface CropBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = url;
  });
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

export function applyWhiteKey(
  img: HTMLImageElement,
  canvas: HTMLCanvasElement,
  crop?: CropBox
): void {
  const sx = crop ? crop.x : 0;
  const sy = crop ? crop.y : 0;
  const sw = crop ? crop.w : img.naturalWidth;
  const sh = crop ? crop.h : img.naturalHeight;

  canvas.width = sw;
  canvas.height = sh;

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;

  ctx.clearRect(0, 0, sw, sh);
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

  const imageData = ctx.getImageData(0, 0, sw, sh);
  const d = imageData.data;

  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];

    const m = Math.max(255 - r, 255 - g, 255 - b);
    const alpha = Math.max(0, Math.min(1, (m - 14) / 46));

    if (alpha <= 0) {
      d[i + 3] = 0;
    } else if (alpha < 1) {
      d[i] = clampByte(255 - (255 - r) / alpha);
      d[i + 1] = clampByte(255 - (255 - g) / alpha);
      d[i + 2] = clampByte(255 - (255 - b) / alpha);
      d[i + 3] = clampByte(alpha * 255);
    } else {
      d[i + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

export function applyFunnelKey(
  img: HTMLImageElement,
  canvas: HTMLCanvasElement
): void {
  const natW = img.naturalWidth;
  const natH = img.naturalHeight;
  const scale = natW / 2880;

  // Sample 24x24 patch at (4, 4) for flat apricot backdrop color B
  const sampleCanvas = document.createElement('canvas');
  sampleCanvas.width = 28;
  sampleCanvas.height = 28;
  const sCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });
  if (!sCtx) return;

  sCtx.drawImage(img, 0, 0, Math.min(28, natW), Math.min(28, natH), 0, 0, 28, 28);
  const patch = sCtx.getImageData(4, 4, 24, 24).data;
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  const count = 24 * 24;
  for (let i = 0; i < patch.length; i += 4) {
    sumR += patch[i];
    sumG += patch[i + 1];
    sumB += patch[i + 2];
  }
  const br = sumR / count;
  const bg = sumG / count;
  const bb = sumB / count;

  const sx = Math.round(622 * scale);
  const sy = Math.round(184 * scale);
  const sw = Math.round(1636 * scale);
  const sh = Math.round(2578 * scale);

  canvas.width = sw;
  canvas.height = sh;

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;

  ctx.clearRect(0, 0, sw, sh);
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

  const imageData = ctx.getImageData(0, 0, sw, sh);
  const d = imageData.data;

  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];

    const dr = r - br;
    const dg = g - bg;
    const db = b - bb;
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);

    let a = Math.max(0, Math.min(1, (dist - 5) / 70));
    if (a === 0) {
      d[i + 3] = 0;
    } else {
      a = Math.min(1, a * 1.05 + 0.04);
      d[i] = clampByte(br + (r - br) / a);
      d[i + 1] = clampByte(bg + (g - bg) / a);
      d[i + 2] = clampByte(bb + (b - bb) / a);
      d[i + 3] = clampByte(a * 255);
    }
  }

  ctx.putImageData(imageData, 0, 0);
}
