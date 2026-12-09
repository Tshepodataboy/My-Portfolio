import createLanyard from './lanyard.js?v=12';

const PORTRAIT_URL = new URL('../assets/images/tshepo-databoy-corporate-portrait.png', import.meta.url).href;
const INK = '#111111';
const ACCENT = '#E8432F';
const PAD = 64;
// playing-card proportions, 2.5in x 3.5in
const CARD_W = 920;
const CARD_H = 1288;
const PANEL_TOP = 1150;
const PANEL_SLANT = 48;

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
  ctx.fillStyle = '#EDEDEA';
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  if (portrait) {
    // the card is cut to the photo's width, so only the ceiling and the floor below his shoes are trimmed
    const scale = Math.max(CARD_W / portrait.width, PANEL_TOP / portrait.height);
    const width = portrait.width * scale;
    const height = portrait.height * scale;
    const top = -(height - PANEL_TOP) * 0.68;
    ctx.drawImage(portrait, (CARD_W - width) / 2, top, width, height);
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
  roundedRect(ctx, PAD, 54, 80, 80, 18);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 34px Archivo, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('TM', PAD + 40, 96);

  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = ACCENT;
  ctx.font = '800 52px Archivo, Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('PORTFOLIO', CARD_W - PAD, 90);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 19px Archivo, Arial, sans-serif';
  spacedLine(ctx, 'BUSINESS INTELLIGENCE', CARD_W - PAD, 126, 3.4, 'right');
}

function drawPanel(ctx) {
  panelPath(ctx);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.save();
  panelPath(ctx);
  ctx.clip();
  const glow = ctx.createRadialGradient(CARD_W * 0.9, CARD_H - 20, 10, CARD_W * 0.9, CARD_H - 20, 460);
  glow.addColorStop(0, 'rgba(232,67,47,0.26)');
  glow.addColorStop(1, 'rgba(232,67,47,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, PANEL_TOP - PANEL_SLANT, CARD_W, CARD_H);
  ctx.restore();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 66px Archivo, Arial, sans-serif';
  ctx.textBaseline = 'alphabetic';
  spacedLine(ctx, 'TSHEPO MOROKE', PAD, PANEL_TOP + 68, 0.5);

  ctx.fillStyle = 'rgba(255,255,255,0.24)';
  ctx.fillRect(PAD, PANEL_TOP + 88, CARD_W - PAD * 2, 2);

  ctx.fillStyle = 'rgba(255,255,255,0.76)';
  ctx.font = '600 16px Archivo, Arial, sans-serif';
  spacedLine(ctx, 'BUSINESS INTELLIGENCE', PAD, PANEL_TOP + 120, 2.2);
  ctx.fillStyle = 'rgba(255,255,255,0.52)';
  spacedLine(ctx, 'PRETORIA, SOUTH AFRICA', CARD_W - PAD, PANEL_TOP + 120, 2.2, 'right');
}

function fitFont(ctx, text, maxWidth, weight, size) {
  let px = size;
  ctx.font = `${weight} ${px}px Archivo, Arial, sans-serif`;
  while (px > 20 && ctx.measureText(text).width > maxWidth) {
    px -= 2;
    ctx.font = `${weight} ${px}px Archivo, Arial, sans-serif`;
  }
  return px;
}

function drawBackHeader(ctx) {
  ctx.fillStyle = ACCENT;
  roundedRect(ctx, PAD, 54, 80, 80, 18);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 34px Archivo, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('TM', PAD + 40, 96);

  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = ACCENT;
  ctx.font = '800 52px Archivo, Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('CONTACT', CARD_W - PAD, 90);
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.font = '700 19px Archivo, Arial, sans-serif';
  spacedLine(ctx, 'TSHEPO DATABOY', CARD_W - PAD, 126, 3.4, 'right');
}

const BACK_ROWS = [
  ['EMAIL', 'tshepodataboy@gmail.com'],
  ['LINKEDIN', 'linkedin.com/in/tshepodataboy'],
  ['BASED IN', 'Pretoria, South Africa'],
  ['FOCUS', 'Business Intelligence']
];

function drawBackDetails(ctx) {
  const top = 210;
  const step = 232;
  BACK_ROWS.forEach(([label, value], index) => {
    const labelY = top + index * step;
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.fillStyle = ACCENT;
    ctx.font = '700 22px Archivo, Arial, sans-serif';
    spacedLine(ctx, label, PAD, labelY, 4);

    const px = fitFont(ctx, value, CARD_W - PAD * 2, 700, 58);
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 ${px}px Archivo, Arial, sans-serif`;
    ctx.fillText(value, PAD, labelY + 78);

    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(PAD, labelY + 126, CARD_W - PAD * 2, 2);
  });
}

function drawBackPanel(ctx) {
  panelPath(ctx);
  ctx.fillStyle = ACCENT;
  ctx.fill();

  ctx.fillStyle = INK;
  ctx.font = '800 66px Archivo, Arial, sans-serif';
  ctx.textBaseline = 'alphabetic';
  spacedLine(ctx, 'GET IN TOUCH', PAD, PANEL_TOP + 68, 0.5);

  ctx.fillStyle = 'rgba(17,17,17,0.24)';
  ctx.fillRect(PAD, PANEL_TOP + 88, CARD_W - PAD * 2, 2);

  ctx.fillStyle = 'rgba(17,17,17,0.74)';
  ctx.font = '600 16px Archivo, Arial, sans-serif';
  spacedLine(ctx, 'TSHEPO MOROKE', PAD, PANEL_TOP + 120, 2.2);
  spacedLine(ctx, 'PRETORIA, SOUTH AFRICA', CARD_W - PAD, PANEL_TOP + 120, 2.2, 'right');
}

function buildBack() {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  const glow = ctx.createRadialGradient(CARD_W * 0.18, CARD_H * 0.42, 10, CARD_W * 0.18, CARD_H * 0.42, 640);
  glow.addColorStop(0, 'rgba(232,67,47,0.22)');
  glow.addColorStop(1, 'rgba(232,67,47,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  roundedRect(ctx, 26, 26, CARD_W - 52, CARD_H - 52, 24);
  ctx.stroke();

  drawBackHeader(ctx);
  drawBackDetails(ctx);
  drawBackPanel(ctx);
  return canvas.toDataURL('image/jpeg', 0.94);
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
  spacedLine(ctx, 'TSHEPO MOROKE', 512, 100, 10, 'center');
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
    const backImage = buildBack() || undefined;
    const strapImage = buildStrap() || undefined;
    const narrow = window.matchMedia('(max-width: 640px)');
    const wide = window.matchMedia('(min-width: 981px)');
    const surface = document.getElementById('view-home') || host.closest('section') || host;
    const lanyard = createLanyard(host, {
      frontImage,
      backImage,
      strapImage,
      orientation: 'portrait',
      finish: 'glossy',
      cardColor: '#ffffff',
      cornerRadius: 0.22,
      // desktop layer is 1100px tall, so a smaller size keeps the card at its 475px height
      size: narrow.matches ? 0.58 : (wide.matches ? 0.432 : 0.72),
      anchor: wide.matches ? 'right' : 'center',
      strapLength: wide.matches ? 0.1 : 0.42,
      strapColor: INK,
      strapWidth: 0.9,
      metal: 'silver',
      gravity: 1,
      damping: 0.95,
      elasticity: 0.6,
      breeze: wide.matches ? 0.04 : 0.06,
      interactive: true,
      pointerSurface: surface,
      intro: true
    });
    // Always land on the contact (back) side. A second press must not
    // flip the card back to the photo side.
    window.flipAboutCard = () => {
      if (typeof lanyard.showBack === 'function') {
        lanyard.showBack();
        host.dataset.cardFace = 'back';
        return true;
      }
      const back = lanyard.flipCard?.();
      host.dataset.cardFace = back ? 'back' : 'front';
      return back;
    };
    const syncFraming = () => lanyard.update({
      size: narrow.matches ? 0.58 : (wide.matches ? 0.432 : 0.72),
      anchor: wide.matches ? 'right' : 'center',
      breeze: wide.matches ? 0.04 : 0.06,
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
