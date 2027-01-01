// Hero word "Analyse." gets a scanner effect: a red beam sweeps across the
// word and each letter turns red as the beam passes over it, then back to
// black. It starts when "Build." has finished its build. Only transform and
// opacity are animated. With reduced motion on, or no JS, the word is plain
// text.
import { prefersReducedMotion } from './motion.js';

const SWEEP_MS = 620;      // ms for the beam to cross the word
const FLASH_MS = 240;      // ms for one letter to flash red
const BEAM_W = 46;         // px, width of the glowing beam
const FALLBACK_MS = 1500;  // start without the build event after this wait

function scan(span) {
  const text = span.textContent;
  const box = span.getBoundingClientRect();
  const w = box.width;
  if (w < 8 || !text) return;

  // Split the word into letters. Each letter gets a red copy on top, hidden
  // until the beam reaches it.
  const chars = [];
  span.textContent = '';
  for (const ch of text) {
    const el = document.createElement('span');
    el.className = 'hw-analyse__ch';
    el.textContent = ch;
    const red = document.createElement('span');
    red.className = 'hw-analyse__red';
    red.textContent = ch;
    red.setAttribute('aria-hidden', 'true');
    el.appendChild(red);
    span.appendChild(el);
    chars.push({ el, red });
  }

  // Red scan beam.
  const beam = document.createElement('i');
  beam.className = 'hw-analyse__scan';
  beam.setAttribute('aria-hidden', 'true');
  span.appendChild(beam);

  const travel = w + BEAM_W;
  const anims = [];
  chars.forEach(({ red }) => {
    const r = red.parentNode.getBoundingClientRect();
    const center = r.left + r.width / 2 - box.left;
    const pass = (center / travel) * SWEEP_MS;
    const delay = Math.max(0, pass - FLASH_MS / 2);
    anims.push(red.animate(
      [
        { opacity: 0 },
        { opacity: 1, offset: 0.5 },
        { opacity: 0 },
      ],
      { duration: FLASH_MS, delay, easing: 'linear', fill: 'both' }
    ));
  });

  anims.push(beam.animate(
    [
      { opacity: 0, transform: 'translateX(0)' },
      { opacity: 1, transform: `translateX(${travel * 0.12}px)`, offset: 0.12 },
      { opacity: 1, transform: `translateX(${travel * 0.88}px)`, offset: 0.88 },
      { opacity: 0, transform: `translateX(${travel}px)` },
    ],
    { duration: SWEEP_MS, easing: 'linear', fill: 'both' }
  ));

  const cleanup = () => {
    anims.forEach((a) => { try { a.cancel(); } catch (e) {} });
    span.textContent = text; // back to plain text, exact layout
  };
  Promise.all(anims.map((a) => a.finished)).then(cleanup).catch(cleanup);
}

function initAnalyseWord() {
  const span = document.querySelector('[data-analyse]');
  if (!span || typeof Element.prototype.animate !== 'function') return;
  if (prefersReducedMotion()) return;

  let started = false;
  let timer = 0;
  const go = () => {
    if (started) return;
    started = true;
    clearTimeout(timer);
    requestAnimationFrame(() => scan(span));
  };
  document.addEventListener('hw:build-done', go, { once: true });
  timer = setTimeout(go, FALLBACK_MS); // if the build effect does not run
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAnalyseWord);
} else {
  initAnalyseWord();
}
