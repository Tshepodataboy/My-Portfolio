import createLanyard from './lanyard.js?v=4';

const PORTRAIT_URL = new URL('../assets/images/tshepo-moroke-about.jpg', import.meta.url).href;
const INK = '#111111';
const ACCENT = '#E8432F';
const CARD_W = 1024;
const CARD_H = 1440;

function loadPortrait() {
  return new Promise(resolve => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = PORTRAIT_URL;
  });
}

function spacedText(ctx, text, centerX, baselineY, spacing) {
  const chars = Array.from(text);
  const widths = chars.map(char => ctx.measureText(char).width);
  const total = widths.reduce((sum, width) => sum + width, 0) + spacing * (chars.length - 1);
  let x = centerX - total / 2;
  ctx.textAlign = 'left';
  chars.forEach((char, i) => {
    ctx.fillText(char, x, baselineY);
    x += widths[i] + spacing;
  });
}

function drawTags(ctx) {
  const y = 40;
  const height = 54;
  ctx.font = '800 25px Archivo, Arial, sans-serif';
  const drawTag = (label, x, background) => {
    const width = ctx.measureText(label).width + 40;
    ctx.fillStyle = background;
    ctx.fillRect(x, y, width, height);
    ctx.fillStyle = '#ffffff';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + 20, y + height / 2 + 1);
    return width;
  };
  const first = drawTag('PORTFOLIO', 44, ACCENT);
  drawTag('2026', 44 + first + 10, INK);
}

function drawRole(ctx) {
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = INK;
  ctx.font = '800 52px Archivo, Arial, sans-serif';
  ctx.fillText('BUSINESS INTELLIGENCE', 44, 172);
  ctx.font = 'italic 700 58px "Playfair Display", Georgia, serif';
  ctx.fillText('Professional', 44, 230);
}

function drawNameplate(ctx) {
  const x = 94;
  const y = 1136;
  const width = CARD_W - x * 2;
  const height = 106;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x, y, width, height);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 1.5, y + 1.5, width - 3, height - 3);
  ctx.fillStyle = INK;
  ctx.font = '800 38px Archivo, Arial, sans-serif';
  spacedText(ctx, 'TSHEPO MOROKE', CARD_W / 2, y + height / 2 + 14, 6);
}

function drawFooter(ctx) {
  const y = 1256;
  ctx.fillStyle = INK;
  ctx.fillRect(0, y, CARD_W, CARD_H - y);
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 32px Archivo, Arial, sans-serif';
  spacedText(ctx, 'PORTFOLIO', 218, y + 92, 5);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.font = '600 22px Archivo, Arial, sans-serif';
  ctx.fillText('PRETORIA, SOUTH AFRICA', CARD_W - 44, y + 74);
  ctx.fillText('BUSINESS INTELLIGENCE', CARD_W - 44, y + 108);
}

function buildFace(portrait) {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  drawTags(ctx);
  drawRole(ctx);

  const photo = { x: 44, y: 240, width: CARD_W - 88, height: 880 };
  ctx.fillStyle = '#F0F0EE';
  ctx.fillRect(photo.x, photo.y, photo.width, photo.height);
  if (portrait) {
    const scale = Math.max(photo.width / portrait.width, photo.height / portrait.height);
    const width = portrait.width * scale;
    const height = portrait.height * scale;
    const left = photo.x + (photo.width - width) / 2;
    const top = photo.y + (photo.height - height) * 0.12;
    ctx.save();
    ctx.beginPath();
    ctx.rect(photo.x, photo.y, photo.width, photo.height);
    ctx.clip();
    ctx.drawImage(portrait, left, top, width, height);
    ctx.restore();
  }
  ctx.strokeStyle = '#D8D8D4';
  ctx.lineWidth = 2;
  ctx.strokeRect(photo.x + 1, photo.y + 1, photo.width - 2, photo.height - 2);

  drawNameplate(ctx);
  drawFooter(ctx);
  return canvas.toDataURL('image/jpeg', 0.92);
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
  spacedText(ctx, 'TSHEPO MOROKE', 512, 100, 10);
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
