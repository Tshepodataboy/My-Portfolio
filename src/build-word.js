// Hero word "Build." builds up from Lego bricks, row by row, from empty to
// full. The bricks follow a small block letter map (so the word reads as
// Lego bricks, like a brick set) and are joined into 1 or 2 stud bricks.
// The real text stays in the page: with no JS, or with reduced motion on,
// it shows as plain text. Only transform and opacity are animated.
import { MOTION, prefersReducedMotion } from './motion.js';

const WORD = 'Build.';
const BRICK_MS = 190;   // time for one brick to drop in
const ROW_STEP = 65;    // ms between rows, bottom row first
const COL_STEP = 14;    // ms between bricks in one row
const FADE_MS = 220;    // cross fade from bricks to real text

// Block letters on a 7 row grid. 1 = brick, 0 = empty.
const GLYPHS = {
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  u: ['00000', '00000', '10001', '10001', '10001', '10001', '01110'],
  i: ['11', '00', '11', '11', '11', '11', '11'],
  l: ['11', '11', '11', '11', '11', '11', '11'],
  d: ['00001', '00001', '01111', '10001', '10001', '10001', '01111'],
  '.': ['00', '00', '00', '00', '00', '11', '11'],
};
const ROWS = 7;

// Lego colours: [brick body, stud top].
const PALETTE = [
  ['#E1181F', '#F4575C'], // red
  ['#FFC400', '#FFDD55'], // yellow
  ['#0E76C9', '#4FA3E6'], // blue
  ['#149644', '#4FC27A'], // green
  ['#FB7A12', '#FFA656'], // orange
];

function colorFor(r, c, leftColor) {
  let h = Math.imul(r + 1, 2654435761) ^ Math.imul(c + 1, 2246822519);
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  h = ((h ^ (h >>> 13)) >>> 0) % PALETTE.length;
  if (leftColor === h) h = (h + 1) % PALETTE.length;
  return h;
}

// Word map: one row per line, one entry per cell, top row first.
function wordMap() {
  const map = Array.from({ length: ROWS }, () => []);
  for (let g = 0; g < WORD.length; g++) {
    const gl = GLYPHS[WORD[g]];
    if (!gl) continue;
    for (let r = 0; r < ROWS; r++) {
      for (const ch of gl[r]) map[r].push(ch === '1');
      if (g < WORD.length - 1) map[r].push(false);
    }
  }
  return map;
}

function makeBricks(w, h) {
  const map = wordMap();
  const cols = map[0].length;
  const cell = Math.min(w / cols, h / ROWS);
  if (cell < 2) return null;
  const gap = Math.max(0.35, cell * 0.1);
  const offX = (w - cols * cell) / 2;
  const offY = (h - ROWS * cell) / 2;

  const rows = [];
  for (let r = ROWS - 1; r >= 0; r--) { // bottom row first
    const line = map[r];
    const row = [];
    let leftColor = -1;
    let c = 0;
    while (c < cols) {
      if (!line[c]) { c++; continue; }
      const len = c + 1 < cols && line[c + 1] ? 2 : 1;
      const ci = colorFor(r, c, leftColor);
      leftColor = ci;
      row.push({
        x: offX + c * cell,
        y: offY + r * cell,
        w: len * cell - gap,
        h: cell - gap,
        c: ci,
      });
      c += len;
    }
    if (row.length) rows.push(row);
  }
  return { rows, cell };
}

function buildWord(span) {
  const rect = span.getBoundingClientRect();
  const w = Math.round(rect.width);
  const h = Math.round(rect.height);
  if (w < 8 || h < 8) return;

  const made = makeBricks(w, h);
  if (!made || !made.rows.length) return;
  const rows = made.rows;
  const { cell } = made;

  // Wrap the real text so it can fade in at the end.
  const txt = document.createElement('span');
  txt.className = 'hw-build__txt';
  while (span.firstChild) txt.appendChild(span.firstChild);
  span.appendChild(txt);

  const layer = document.createElement('span');
  layer.className = 'hw-build__bricks';
  layer.setAttribute('aria-hidden', 'true');
  layer.style.setProperty('--sw', `${cell}px`);
  layer.style.setProperty('--sr', `${Math.max(1.3, cell * 0.3).toFixed(2)}px`);
  layer.style.setProperty('--sh', `${Math.max(1.8, cell * 0.4).toFixed(2)}px`);

  const bricks = [];
  let lastEnd = 0;
  rows.forEach((row, r) => {
    row.forEach((b, i) => {
      const el = document.createElement('i');
      el.className = 'hw-build__brick';
      const col = PALETTE[b.c];
      el.style.left = `${b.x}px`;
      el.style.top = `${b.y}px`;
      el.style.width = `${Math.max(1, b.w)}px`;
      el.style.height = `${Math.max(1, b.h)}px`;
      el.style.setProperty('--c', col[0]);
      el.style.setProperty('--cs', col[1]);
      const delay = r * ROW_STEP + i * COL_STEP;
      lastEnd = Math.max(lastEnd, delay + BRICK_MS);
      bricks.push({ el, delay });
      layer.appendChild(el);
    });
  });
  span.appendChild(layer);

  // Empty at first: the text waits until the bricks have built the word.
  txt.style.opacity = '0';

  bricks.forEach(({ el, delay }) => {
    el.animate(
      [
        { opacity: 0, transform: 'translateY(-9px) scale(1.08)' },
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
  const run = () => requestAnimationFrame(() => buildWord(span));
  if (document.readyState === 'complete') run();
  else window.addEventListener('load', run, { once: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initBuildWord);
} else {
  initBuildWord();
}
