import type { CustomBox, DetectionState, ExportFormat } from '../types';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function exportTextFile(content: string, filename = 'cloak-sanitized.txt'): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportPhotoCanvas(options: {
  img: HTMLImageElement;
  customBoxes: CustomBox[];
  blurPx: number;
  roundedBars: boolean;
  format: ExportFormat;
}): boolean {
  const { img, customBoxes, blurPx, roundedBars, format } = options;
  if (!img.complete || img.naturalWidth === 0) return false;

  try {
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    // Re-encoding through canvas naturally strips EXIF / GPS metadata.
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const radius = roundedBars ? Math.max(4, Math.round(canvas.width * 0.008)) : 0;

    for (const box of customBoxes) {
      const rx = (box.x / 100) * canvas.width;
      const ry = (box.y / 100) * canvas.height;
      const rw = (box.w / 100) * canvas.width;
      const rh = (box.h / 100) * canvas.height;

      if (box.kind === 'blur') {
        ctx.save();
        drawRoundedRect(ctx, rx, ry, rw, rh, radius);
        ctx.clip();
        ctx.filter = `blur(${blurPx}px)`;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        ctx.restore();
      } else if (box.kind === 'highlighter') {
        ctx.save();
        drawRoundedRect(ctx, rx, ry, rw, rh, radius);
        ctx.fillStyle = 'rgba(245, 158, 11, 0.35)';
        ctx.fill();
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = Math.max(1, Math.round(canvas.width * 0.002));
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.save();
        drawRoundedRect(ctx, rx, ry, rw, rh, radius);
        ctx.fillStyle = '#000000';
        ctx.fill();
        ctx.restore();
      }
    }

    const mime =
      format === 'JPG'
        ? 'image/jpeg'
        : format === 'WebP'
          ? 'image/webp'
          : 'image/png';
    const dataUrl = canvas.toDataURL(mime, 0.92);
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `cloak-redacted.${format.toLowerCase()}`;
    link.click();
    return true;
  } catch {
    return false;
  }
}

export function exportBillingSampleCanvas(options: {
  detections: DetectionState;
  customBoxes: CustomBox[];
  roundedBars: boolean;
  hideAllText: boolean;
  customWords: string[];
  format: ExportFormat;
}): boolean {
  const { detections, customBoxes, roundedBars, hideAllText, customWords, format } = options;
  try {
    const width = 960;
    const height = 560;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    const r = roundedBars ? 6 : 0;

    // Background
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, width, height);

    // Header bar
    ctx.fillStyle = '#1c1c26';
    ctx.fillRect(0, 0, width, 54);
    ctx.fillStyle = '#3f3f54';
    [28, 46, 64].forEach((cx) => {
      ctx.beginPath();
      ctx.arc(cx, 27, 5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '500 13px "JetBrains Mono", monospace';
    ctx.fillText('account_billing_prod.png · 1440×900', 90, 32);

    const redactText = (text: string): string => {
      if (hideAllText) return '██████████';
      let out = text;
      for (const word of customWords) {
        if (!word.trim()) continue;
        const safe = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        out = out.replace(new RegExp(safe, 'gi'), (m) => '█'.repeat(m.length));
      }
      return out;
    };

    // Profile row
    ctx.fillStyle = '#1c1c26';
    drawRoundedRect(ctx, 48, 96, 84, 84, 8);
    ctx.fill();
    if (detections.face) {
      ctx.fillStyle = '#27273a';
      drawRoundedRect(ctx, 48, 96, 84, 84, r);
      ctx.fill();
      ctx.strokeStyle = '#7c3aed';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#fafafa';
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.fillText('FACE', 73, 143);
    }

    ctx.fillStyle = '#fafafa';
    ctx.font = '600 22px "Outfit", sans-serif';
    ctx.fillText(redactText('Rohan Deshmukh'), 156, 130);
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '400 15px "DM Sans", sans-serif';
    ctx.fillText(redactText('Workspace Owner · Production Org'), 156, 158);

    // Email card
    ctx.fillStyle = '#13131a';
    drawRoundedRect(ctx, 48, 224, 412, 112, 8);
    ctx.fill();
    ctx.strokeStyle = '#2e2e3e';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '500 13px "DM Sans", sans-serif';
    ctx.fillText(redactText('Primary Email'), 72, 256);
    if (detections.email) {
      ctx.fillStyle = '#2e2e3e';
      drawRoundedRect(ctx, 72, 274, 240, 36, r);
      ctx.fill();
      ctx.strokeStyle = '#7c3aed';
      ctx.stroke();
    } else {
      ctx.fillStyle = '#f4f4f5';
      ctx.font = '500 15px "JetBrains Mono", monospace';
      ctx.fillText(redactText('user@gmail.com'), 72, 298);
    }

    // Phone card
    ctx.fillStyle = '#13131a';
    drawRoundedRect(ctx, 500, 224, 412, 112, 8);
    ctx.fill();
    ctx.strokeStyle = '#2e2e3e';
    ctx.stroke();
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '500 13px "DM Sans", sans-serif';
    ctx.fillText(redactText('Recovery Phone'), 524, 256);
    if (detections.phone) {
      ctx.fillStyle = '#000000';
      drawRoundedRect(ctx, 524, 274, 240, 36, r);
      ctx.fill();
      ctx.strokeStyle = '#7c3aed';
      ctx.stroke();
    } else {
      ctx.fillStyle = '#f4f4f5';
      ctx.font = '500 15px "JetBrains Mono", monospace';
      ctx.fillText(redactText('+91 98204 51920'), 524, 298);
    }

    // API Key card
    ctx.fillStyle = '#13131a';
    drawRoundedRect(ctx, 48, 368, 864, 118, 8);
    ctx.fill();
    ctx.strokeStyle = '#2e2e3e';
    ctx.stroke();
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '500 13px "DM Sans", sans-serif';
    ctx.fillText(redactText('Live Secret Key'), 72, 404);
    ctx.fillStyle = '#f59e0b';
    ctx.font = '600 12px "JetBrains Mono", monospace';
    ctx.fillText('HIGH RISK', 816, 404);
    if (detections.apikey) {
      ctx.fillStyle = '#2e2e3e';
      drawRoundedRect(ctx, 72, 422, 480, 38, r);
      ctx.fill();
      ctx.strokeStyle = '#7c3aed';
      ctx.stroke();
    } else {
      ctx.fillStyle = '#f4f4f5';
      ctx.font = '500 15px "JetBrains Mono", monospace';
      ctx.fillText(redactText('sk-proj-8f92a7c4e1b09d32a11f89c0'), 72, 446);
    }

    // Custom drawn boxes
    for (const box of customBoxes) {
      const rx = (box.x / 100) * width;
      const ry = 54 + (box.y / 100) * (height - 54);
      const rw = (box.w / 100) * width;
      const rh = (box.h / 100) * (height - 54);
      drawRoundedRect(ctx, rx, ry, rw, rh, r);
      ctx.fillStyle =
        box.kind === 'highlighter'
          ? 'rgba(245, 158, 11, 0.32)'
          : box.kind === 'blur'
            ? 'rgba(46, 46, 62, 0.9)'
            : '#000000';
      ctx.fill();
    }

    const mime =
      format === 'JPG'
        ? 'image/jpeg'
        : format === 'WebP'
          ? 'image/webp'
          : 'image/png';
    const dataUrl = canvas.toDataURL(mime, 0.92);
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `cloak-redacted.${format.toLowerCase()}`;
    link.click();
    return true;
  } catch {
    return false;
  }
}
