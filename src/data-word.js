// The word "Data" (second line of the hero heading): many small "D", "A",
// "T" letters scatter around it in a loose, unorganised cloud. Then the same
// small letters shift into place and make up the big word "Data". When they
// land, the real big text shows and the small letters fade away.
// Only transform and opacity are animated. With reduced motion on, or with
// no JS, "Data" stays plain dark text.
import { prefersReducedMotion } from './motion.js';

const APPEAR_MS = 240;     // ms, small letter fades in
const APPEAR_SPREAD = 240; // ms, random start spread for the fade in
const MOVE_MS = 620;       // ms, small letter shifts to its place
const MOVE_SPREAD = 260;   // ms, random start spread for the shift
const OUT_MS = 200;        // ms, small letters fade out after the swap
const FALLBACK_MS = 7000;  // start without the "Turn" event after this wait
const CHARS = 'DATA';
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

function initDataWord() {
  const span = document.querySelector('[data-data]');
  if (!span || typeof Element.prototype.animate !== 'function') return;
  if (prefersReducedMotion()) return;

  let started = false;
  const run = () => {
    if (started) return;
    started = true;
    clearTimeout(timer);

    const box = span.getBoundingClientRect();
    const w = box.width;
    const h = box.height;
    if (w < 8) return;
    const cs = getComputedStyle(span);
    const fs = parseFloat(cs.fontSize) || 32;
    const text = span.textContent.trim();

    // Where the text baseline sits inside the span box.
    const probe = document.createElement('span');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline;';
    span.appendChild(probe);
    const baseline = probe.getBoundingClientRect().bottom - box.top;
    probe.remove();

    // Draw the real word off screen and read which pixels it covers. Targets
    // for the small letters are picked inside that shape, so the letters
    // make up the big letters "Data".
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(w) + 2;
    cv.height = Math.ceil(h) + 2;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    ctx.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#000';
    ctx.fillText(text, 0, baseline);
    let px;
    try {
      px = ctx.getImageData(0, 0, cv.width, cv.height).data;
    } catch (e) {
      return;
    }
    const filled = (x, y) => {
      const ix = Math.round(x), iy = Math.round(y);
      if (ix < 0 || iy < 0 || ix >= cv.width || iy >= cv.height) return false;
      return px[(iy * cv.width + ix) * 4 + 3] > 110;
    };

    // Ink bounds of the drawn word (inside the word box).
    let inkL = cv.width, inkR = -1, inkT = cv.height, inkB = -1;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (px[(y * cv.width + x) * 4 + 3] > 110) {
          if (x < inkL) inkL = x;
          if (x > inkR) inkR = x;
          if (y < inkT) inkT = y;
          if (y > inkB) inkB = y;
        }
      }
    }
    if (inkR <= inkL || inkB <= inkT) return;
    const inkW = inkR - inkL + 1;
    const inkH = inkB - inkT + 1;

    // Tile the word with a grid fitted to the ink of "Data". A small letter
    // goes in every cell that is mostly inside the big letters, so the small
    // letters make up the exact shape of the word.
    const cols = Math.max(4, Math.round(inkW / (fs * 0.155)));
    const rows = Math.max(3, Math.round(inkH / (fs * 0.19)));
    const cw = inkW / cols;
    const ch = inkH / rows;
    const pSize = Math.min(cw / 0.66, ch / 0.74);
    const targets = [];
    const SUB = 4;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        let hit = 0;
        for (let sy = 0; sy < SUB; sy++) {
          for (let sx = 0; sx < SUB; sx++) {
            const x = inkL + (c + (sx + 0.5) / SUB) * cw;
            const y = inkT + (r + (sy + 0.5) / SUB) * ch;
            if (filled(x, y)) hit++;
          }
        }
        if (hit / (SUB * SUB) >= 0.45) {
          targets.push([inkL + (c + 0.5) * cw, inkT + (r + 0.5) * ch]);
        }
      }
    }
    if (targets.length < 8) return;

    // Hide the real word while the small letters are on stage.
    span.classList.add('hw-data--hide');

    const cloud = document.createElement('span');
    cloud.className = 'hw-data__cloud';
    cloud.setAttribute('aria-hidden', 'true');
    span.appendChild(cloud);

    // Loose scatter around the word: no tidy clusters, each letter in its
    // own random spot. Kept inside the page so nothing scrolls sideways.
    const pageW = document.documentElement.clientWidth;
    const xMin = Math.max(-w * 0.7, 6 - box.left);
    const xMax = Math.min(w * 1.5, pageW - 6 - box.left);
    const yMin = -fs * 0.8;
    const yMax = h + fs * 0.25;

    const moves = [];
    // Shuffle the targets so each small letter takes a random place.
    for (let i = targets.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      const tmp = targets[i]; targets[i] = targets[j]; targets[j] = tmp;
    }
    targets.forEach((t) => {
      const el = document.createElement('i');
      el.className = 'hw-data__p';
      el.textContent = CHARS[(Math.random() * CHARS.length) | 0];
      el.style.left = `${t[0].toFixed(1)}px`;
      el.style.top = `${t[1].toFixed(1)}px`;
      el.style.fontSize = `${pSize.toFixed(1)}px`;

      const sx = xMin + Math.random() * (xMax - xMin);
      const sy = yMin + Math.random() * (yMax - yMin);
      const dx = sx - t[0];
      const dy = sy - t[1];
      const rest = 'translate(-50%,-50%) translate(0px,0px)';

      cloud.appendChild(el);
      el.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: APPEAR_MS,
        delay: Math.random() * APPEAR_SPREAD,
        easing: 'ease-out',
        fill: 'both',
      });
      const move = el.animate([
        { transform: `translate(-50%,-50%) translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)` },
        { transform: rest },
      ], {
        duration: MOVE_MS,
        delay: APPEAR_SPREAD + Math.random() * MOVE_SPREAD,
        easing: EASE,
        fill: 'both',
      });
      moves.push(move.finished.catch(() => {}));
    });

    Promise.all(moves).then(() => {
      if (!cloud.isConnected) return;
      // The small letters now make up "Data": show the real word and fade
      // the small letters out.
      span.classList.remove('hw-data--hide');
      const out = cloud.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: OUT_MS,
        easing: 'ease-out',
        fill: 'both',
      });
      const done = () => {
        try { out.cancel(); } catch (e) {}
        if (cloud.isConnected) cloud.remove();
      };
      out.finished.then(done).catch(done);
    });
  };

  let timer = 0;
  document.addEventListener('hw:turn-done', run, { once: true });
  timer = setTimeout(run, FALLBACK_MS);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initDataWord);
} else {
  initDataWord();
}
