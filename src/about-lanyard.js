import createLanyard from './lanyard.js?v=4';

const PORTRAIT_URL = new URL('../assets/images/tshepo-databoy-corporate-portrait.png', import.meta.url).href;
const INK = '#111111';
const ACCENT = '#E8432F';
const CARD_W = 1024;
const CARD_H = 1440;
const PANEL_TOP = 1006;
const PANEL_SLANT = 108;

function loadPortrait() {
  return new Promise(resolve => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = PORTRAIT_URL;
  });
}

function spacedLine(ctx, text, x, baselineY, spacing, align = 'left') {
  const chars = Array.from(text);
  const widths = chars.map(char => ctx.measureText(char).width);
  const total = widths.reduce((sum, width) => sum + width, 0) + spacing * (chars.length - 1);
  let cursor = align === 'right' ? x - total : align === 'center' ? x - total / 2 : x;
  ctx.textAlign = 'left';
  chars.forEach((char, i) => {
    ctx.fillText(char, cursor, baselineY);
    cursor += widths[i] + spacing;
  });
  return total;
}

function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function panelPath(ctx) {
  ctx.beginPath();
  ctx.moveTo(0, PANEL_TOP);
  ctx.lineTo(CARD_W * 0.56, PANEL_TOP);
  ctx.lineTo(CARD_W, PANEL_TOP - PANEL_SLANT);
  ctx.lineTo(CARD_W, CARD_H);
  ctx.lineTo(0, CARD_H);
  ctx.closePath();
}

function drawPhoto(ctx, portrait) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, CARD_W, CARD_H);
  ctx.clip();
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  if (portrait) {
    // the portrait is taller than the photo area, so it is fitted whole over a blurred copy of itself
    const cover = Math.max(CARD_W / portrait.width, CARD_H / portrait.height);
    const bleed = 90;
    const wide = portrait.width * cover + bleed * 2;
    const tall = portrait.height * cover + bleed * 2;
    ctx.save();
    ctx.filter = 'blur(26px)';
    ctx.drawImage(portrait, (CARD_W - wide) / 2, (CARD_H - tall) / 2, wide, tall);
    ctx.restore();

    // sink the blurred backdrop into ink so only the sharp portrait holds the eye
    const shade = ctx.createLinearGradient(0, 0, 0, CARD_H);
    shade.addColorStop(0, 'rgba(17,17,17,0.74)');
    shade.addColorStop(0.6, 'rgba(17,17,17,0.7)');
    shade.addColorStop(1, 'rgba(17,17,17,0.88)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    const scale = Math.min(CARD_W / portrait.width, PANEL_TOP / portrait.height);
    const width = portrait.width * scale;
    const height = portrait.height * scale;
    const left = (CARD_W - width) / 2;
    ctx.drawImage(portrait, left, 0, width, height);

    const fade = 90;
    const leftFade = ctx.createLinearGradient(left, 0, left + fade, 0);
    leftFade.addColorStop(0, 'rgba(17,17,17,0.55)');
    leftFade.addColorStop(1, 'rgba(17,17,17,0)');
    ctx.fillStyle = leftFade;
    ctx.fillRect(left, 0, fade, height);
    const rightFade = ctx.createLinearGradient(left + width, 0, left + width - fade, 0);
    rightFade.addColorStop(0, 'rgba(17,17,17,0.55)');
    rightFade.addColorStop(1, 'rgba(17,17,17,0)');
    ctx.fillStyle = rightFade;
    ctx.fillRect(left + width - fade, 0, fade, height);
  }
  ctx.restore();
}

function drawScrim(ctx) {
  const top = ctx.createLinearGradient(0, 0, 0, 360);
  top.addColorStop(0, 'rgba(17,17,17,0.66)');
  top.addColorStop(0.55, 'rgba(17,17,17,0.28)');
  top.addColorStop(1, 'rgba(17,17,17,0)');
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, CARD_W, 360);
}

function drawHeader(ctx) {
  ctx.fillStyle = ACCENT;
  roundedRect(ctx, 64, 54, 80, 80, 18);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 34px Archivo, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('TM', 104, 96);

  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = ACCENT;
  ctx.font = '800 52px Archivo, Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('PORTFOLIO', 960, 90);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 19px Archivo, Arial, sans-serif';
  spacedLine(ctx, 'BUSINESS INTELLIGENCE', 960, 126, 3.4, 'right');
}

function drawPanel(ctx) {
  panelPath(ctx);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.save();
  panelPath(ctx);
  ctx.clip();
  const glow = ctx.createRadialGradient(CARD_W * 0.9, CARD_H - 40, 10, CARD_W * 0.9, CARD_H - 40, 640);
  glow.addColorStop(0, 'rgba(232,67,47,0.26)');
  glow.addColorStop(1, 'rgba(232,67,47,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, PANEL_TOP - PANEL_SLANT, CARD_W, CARD_H);
  ctx.restore();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 74px Archivo, Arial, sans-serif';
  ctx.textBaseline = 'alphabetic';
  spacedLine(ctx, 'TSHEPO MOROKE', 64, PANEL_TOP + 136, 0.5);

  ctx.fillStyle = 'rgba(255,255,255,0.24)';
  ctx.fillRect(64, PANEL_TOP + 188, CARD_W - 128, 2);

  ctx.fillStyle = 'rgba(255,255,255,0.76)';
  ctx.font = '600 21px Archivo, Arial, sans-serif';
  spacedLine(ctx, 'BUSINESS INTELLIGENCE', 64, PANEL_TOP + 322, 2.6);
  ctx.fillStyle = 'rgba(255,255,255,0.52)';
  spacedLine(ctx, 'PRETORIA, SOUTH AFRICA', 960, PANEL_TOP + 322, 2.6, 'right');
}

function buildFace(portrait) {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  drawPhoto(ctx, portrait);
  drawScrim(ctx);
  drawHeader(ctx);
  drawPanel(ctx);
  return canvas.toDataURL('image/jpeg', 0.94);
}

function buildStrap() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 64px Archivo, Arial, sans-serif';
  spacedLine(ctx, 'TSHEPO MOROKE', CARD_W / 2, 100, 10, 'center');
  ctx.fillStyle = ACCENT;
  ctx.font = '700 54px Archivo, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('\u2731', 54, 98);
  ctx.fillText('\u2731', 970, 98);
  return canvas.toDataURL('image/png');
}

async function mount() {
  const host = document.getElementById('about-lanyard');
  if (!host) return;
  try {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    const portrait = await loadPortrait();
    const frontImage = buildFace(portrait) || undefined;
    const strapImage = buildStrap() || undefined;
    const narrow = window.matchMedia('(max-width: 640px)');
    const wide = window.matchMedia('(min-width: 981px)');
    const surface = document.getElementById('view-home') || host.closest('section') || host;
    const lanyard = createLanyard(host, {
      frontImage,
      strapImage,
      orientation: 'portrait',
      finish: 'glossy',
      cardColor: '#ffffff',
      cornerRadius: 0.22,
      // desktop layer is 1100px tall, so a smaller size keeps the card at its 475px height
      size: narrow.matches ? 0.62 : (wide.matches ? 0.432 : 0.72),
      anchor: wide.matches ? 'right' : 'center',
      strapLength: wide.matches ? 0.1 : 0.42,
      strapColor: INK,
      strapWidth: 0.9,
      metal: 'silver',
      gravity: 1,
      damping: 0.62,
      elasticity: 0.6,
      breeze: wide.matches ? 0.07 : 0.1,
      interactive: true,
      pointerSurface: surface,
      intro: true
    });
    const syncFraming = () => lanyard.update({
      size: narrow.matches ? 0.62 : (wide.matches ? 0.432 : 0.72),
      anchor: wide.matches ? 'right' : 'center',
      breeze: wide.matches ? 0.07 : 0.1,
      strapLength: wide.matches ? 0.1 : 0.42
    });
    narrow.addEventListener?.('change', syncFraming);
    wide.addEventListener?.('change', syncFraming);
  } catch (error) {
    console.warn('Lanyard unavailable', error);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mount, { once: true });
} else {
  mount();
}
