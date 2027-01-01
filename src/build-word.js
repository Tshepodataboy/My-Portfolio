// Hero word "Build." builds up from small blocks, from empty to full.
// The real text stays in the page: with no JS, or with reduced motion on,
// it shows as plain text. Blocks match the text shape (sampled on a canvas)
// and only transform and opacity are animated.
import { MOTION, prefersReducedMotion } from './motion.js';

const WORD = 'Build.';
const BRICK_MS = 190;   // time for one block to land
const ROW_STEP = 60;    // ms between rows, bottom row first
const COL_STEP = 12;    // ms between blocks in one row
const FADE_MS = 220;    // cross fade from blocks to real text
const INK = 0.10;       // min share of ink in a block for it to show

function makeBricks(w, h, dpr, fs, cs) {
  const cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.round(w * dpr));
  cv.height = Math.max(1, Math.round(h * dpr));
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.scale(dpr, dpr);
  ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
  ctx.textBaseline = 'alphabetic';
  if ('letterSpacing' in ctx) ctx.letterSpacing = cs.letterSpacing;
  ctx.fillStyle = '#000';
  const m = ctx.measureText(WORD);
  const asc = m.fontBoundingBoxAscent || fs * 0.9;
  const desc = m.fontBoundingBoxDescent || fs * 0.2;
  const baseY = (h - (asc + desc)) / 2 + asc;
  ctx.fillText(WORD, 0, baseY);
  const data = ctx.getImageData(0, 0, cv.width, cv.height).data;

  const brickH = Math.max(5, Math.min(9, Math.round(fs * 0.14)));
  const brickW = Math.round(brickH * 1.75);
  const rows = [];
  const rowCount = Math.ceil(h / brickH);
  for (let r = 0; r < rowCount; r++) {
    const yTop = h - (r + 1) * brickH; // bottom row first
    const y0 = Math.max(0, yTop);
    const y1 = Math.min(h, yTop + brickH);
    if (y1 - y0 < 2) continue;
    const offset = r % 2 ? Math.round(brickW / 2) : 0;
    const row = [];
    for (let x = -offset; x < w; x += brickW) {
      const x0 = Math.max(0, x);
      const x1 = Math.min(w, x + brickW);
      if (x1 - x0 < brickW * 0.45) continue;
      const px0 = Math.round(x0 * dpr);
      const px1 = Math.min(cv.width, Math.round(x1 * dpr));
      const py0 = Math.round(y0 * dpr);
      const py1 = Math.min(cv.height, Math.round(y1 * dpr));
      let ink = 0, total = 0;
      for (let py = py0; py < py1; py += 2) {
        for (let px = px0; px < px1; px += 2) {
          total++;
          if (data[(py * cv.width + px) * 4 + 3] > 48) ink++;
        }
      }
      if (total && ink / total > INK) row.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
    }
    if (row.length) rows.push(row);
  }
  return rows;
}

function buildWord(span) {
  const rect = span.getBoundingClientRect();
  const w = Math.round(rect.width);
  const h = Math.round(rect.height);
  if (w < 8 || h < 8) return;
  const cs = getComputedStyle(span);
  const fs = parseFloat(cs.fontSize) || 40;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  let rows;
  try {
    rows = makeBricks(w, h, dpr, fs, cs);
  } catch (e) {
    return; // Canvas blocked: leave the plain text visible.
  }
  if (!rows || !rows.length) return;

  // Wrap the real text so it can fade in at the end.
  const txt = document.createElement('span');
  txt.className = 'hw-build__txt';
  while (span.firstChild) txt.appendChild(span.firstChild);
  span.appendChild(txt);

  const layer = document.createElement('span');
  layer.className = 'hw-build__bricks';
  layer.setAttribute('aria-hidden', 'true');
  const bricks = [];
  let lastEnd = 0;
  rows.forEach((row, r) => {
    row.forEach((b, c) => {
      const el = document.createElement('i');
      el.className = 'hw-build__brick';
      el.style.left = `${b.x}px`;
      el.style.top = `${b.y}px`;
      el.style.width = `${Math.max(1, b.w - 1)}px`;
      el.style.height = `${Math.max(1, b.h - 1)}px`;
      const delay = r * ROW_STEP + c * COL_STEP;
      lastEnd = Math.max(lastEnd, delay + BRICK_MS);
      bricks.push({ el, delay });
      layer.appendChild(el);
    });
  });
  span.appendChild(layer);

  // Empty at first: the text waits until the blocks have built the word.
  txt.style.opacity = '0';

  bricks.forEach(({ el, delay }) => {
    el.animate(
      [
        { opacity: 0, transform: 'translateY(5px) scale(0.72)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: BRICK_MS, delay, easing: MOTION.ease, fill: 'both' }
    );
  });

  const fadeAt = Math.max(0, lastEnd - 60);
  const textIn = txt.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration: FADE_MS, delay: fadeAt, easing: MOTION.ease, fill: 'both',
  });
  const blocksOut = layer.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: FADE_MS, delay: fadeAt, easing: MOTION.ease, fill: 'forwards',
  });

  const done = () => {
    txt.style.opacity = '';
    if (textIn) textIn.cancel();
    if (layer.parentNode) layer.remove();
  };
  if (blocksOut && blocksOut.finished) blocksOut.finished.then(done).catch(done);
  else setTimeout(done, fadeAt + FADE_MS + 50);
}

function initBuildWord() {
  if (prefersReducedMotion()) return;
  const span = document.querySelector('[data-build]');
  if (!span || typeof Element.prototype.animate !== 'function') return;

  // Wait for the display font so the blocks match the real letters.
  const fonts = document.fonts;
  let wait = Promise.resolve();
  if (fonts && fonts.load) {
    wait = fonts.load('900 50px Archivo', WORD).catch(() => {});
  }
  const timeout = new Promise((r) => setTimeout(r, 600));
  Promise.race([wait, timeout])
    .then(() => requestAnimationFrame(() => buildWord(span)))
    .catch(() => {});
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initBuildWord);
} else {
  initBuildWord();
}
