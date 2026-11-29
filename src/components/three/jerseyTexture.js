import * as THREE from 'three';

const imageCache = new Map();

function getCachedImage(url, onReady) {
  if (!url) return null;
  const existing = imageCache.get(url);
  if (existing) {
    if (existing.loaded) return existing.img;
    return null;
  }

  const img = new Image();
  img.crossOrigin = 'anonymous';
  const entry = { img, loaded: false };
  imageCache.set(url, entry);

  img.onload = () => {
    entry.loaded = true;
    if (onReady) onReady();
  };
  img.onerror = () => {
    imageCache.delete(url);
  };
  img.src = url;
  return null;
}

function getContrastTextColor(hex) {
  const clean = (hex || '#111827').replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16) || 0;
  const g = parseInt(clean.substring(2, 4), 16) || 0;
  const b = parseInt(clean.substring(4, 6), 16) || 0;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? '#0A0C10' : '#FFFFFF';
}

function drawPattern(ctx, width, height, patternId, patternColor, baseColor) {
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, width, height);

  if (!patternId || patternId === 'solid') {
    return;
  }

  ctx.fillStyle = patternColor;

  if (patternId === 'vertical-stripes') {
    const stripeCount = 5;
    const stripeWidth = width / (stripeCount * 2);
    for (let i = 0; i < stripeCount; i += 1) {
      const x = i * stripeWidth * 2 + stripeWidth * 0.5;
      ctx.fillRect(x, 0, stripeWidth, height);
    }
    return;
  }

  if (patternId === 'diagonal-sash') {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(width * 0.65, 0);
    ctx.lineTo(width * 0.92, 0);
    ctx.lineTo(width * 0.25, height);
    ctx.lineTo(-width * 0.02, height);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  if (patternId === 'chevron-band') {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, height * 0.22);
    ctx.lineTo(width * 0.5, height * 0.42);
    ctx.lineTo(width, height * 0.22);
    ctx.lineTo(width, height * 0.36);
    ctx.lineTo(width * 0.5, height * 0.56);
    ctx.lineTo(0, height * 0.36);
    ctx.closePath();
    ctx.fill();
  }
}

function drawLogosForPanel(ctx, width, height, logos, side, onAsyncImageLoad) {
  if (!Array.isArray(logos)) return;
  const panelLogos = logos.filter((logo) => logo.panel === side && logo.assetUrl);

  for (const logo of panelLogos) {
    const img = getCachedImage(logo.assetUrl, onAsyncImageLoad);
    if (!img) continue;

    const targetWidth = width * (Number(logo.scale) || 0.14);
    const aspect = img.naturalHeight && img.naturalWidth ? img.naturalHeight / img.naturalWidth : 1;
    const targetHeight = targetWidth * aspect;
    const cx = width * (Number.isFinite(Number(logo.x)) ? Number(logo.x) : 0.5);
    const cy = height * (Number.isFinite(Number(logo.y)) ? Number(logo.y) : 0.28);
    const rad = ((Number(logo.rotation) || 0) * Math.PI) / 180;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rad);
    ctx.drawImage(img, -targetWidth / 2, -targetHeight / 2, targetWidth, targetHeight);
    ctx.restore();
  }
}

/**
 * Generates front or back UV panel CanvasTexture for the 3D jersey.
 * Re-draws automatically when external logo images finish loading.
 */
export function createPanelTexture({
  side = 'front',
  bodyColor = '#F4F4F0',
  patternId = 'solid',
  patternColor = '#0F5246',
  accentColor = '#0F5246',
  playerName = 'JERSEYON',
  playerNumber = '10',
  sponsorText = '',
  textFont = 'Barlow Condensed',
  textColor = 'auto',
  logos = [],
}) {
  const width = 512;
  const height = 640;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  const paint = () => {
    const ctx = canvas.getContext('2d');
    drawPattern(ctx, width, height, patternId, patternColor, bodyColor);

    // Subtle flat knit grain lines (no gradients)
    ctx.fillStyle = 'rgba(10, 12, 16, 0.035)';
    for (let y = 0; y < height; y += 8) {
      ctx.fillRect(0, y, width, 2);
    }

    const inkColor =
      textColor && textColor !== 'auto' ? textColor : getContrastTextColor(bodyColor);
    const fontFamily = `"${textFont || 'Barlow Condensed'}", sans-serif`;

    if (side === 'front') {
      const hasFrontLogo = Array.isArray(logos) && logos.some((l) => l.panel === 'front' && l.assetUrl);

      if (!hasFrontLogo) {
        // Default geometric Jerseyon chest mark when no custom logo uploaded
        const crestX = width * 0.65;
        const crestY = height * 0.24;
        ctx.fillStyle = '#111827';
        ctx.fillRect(crestX - 24, crestY - 24, 48, 48);
        ctx.fillStyle = accentColor === '#111827' ? '#0F5246' : accentColor;
        ctx.fillRect(crestX - 14, crestY - 14, 28, 10);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(crestX - 14, crestY + 2, 16, 12);
      }

      ctx.fillStyle = inkColor;
      ctx.font = `700 18px ${fontFamily}`;
      ctx.textAlign = 'center';
      ctx.fillText('JERSEYON', width * 0.34, height * 0.255);

      if (sponsorText && sponsorText.trim()) {
        ctx.fillStyle = inkColor;
        ctx.font = `700 32px ${fontFamily}`;
        ctx.textAlign = 'center';
        ctx.fillText(sponsorText.trim().toUpperCase().slice(0, 18), width * 0.5, height * 0.44);
      } else if (playerNumber) {
        ctx.fillStyle = inkColor;
        ctx.font = `700 84px ${fontFamily}`;
        ctx.textAlign = 'center';
        ctx.fillText(String(playerNumber).slice(0, 3), width * 0.5, height * 0.56);
      }

      drawLogosForPanel(ctx, width, height, logos, 'front', paint);
    } else {
      const safeName = (playerName || '').toUpperCase().slice(0, 14);
      const safeNum = (playerNumber || '').toUpperCase().slice(0, 3);

      if (patternId === 'vertical-stripes') {
        ctx.fillStyle = bodyColor;
        ctx.fillRect(width * 0.14, height * 0.18, width * 0.72, height * 0.54);
      }

      ctx.fillStyle = inkColor;
      ctx.textAlign = 'center';
      if (safeName) {
        ctx.font = `700 54px ${fontFamily}`;
        ctx.fillText(safeName, width * 0.5, height * 0.28);
      }
      if (safeNum) {
        ctx.font = `700 220px ${fontFamily}`;
        ctx.fillText(safeNum, width * 0.5, height * 0.64);
      }

      drawLogosForPanel(ctx, width, height, logos, 'back', paint);
    }

    texture.needsUpdate = true;
  };

  paint();
  return texture;
}
