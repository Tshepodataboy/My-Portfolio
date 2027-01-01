// Hero word "Analyse." is read by a red scan line: the line sweeps across the
// word and each letter shows as the line passes it. After the scan the word
// is plain text again. It starts when "Build." has finished its build.
// Only transform and opacity are animated. With reduced motion on, or no JS,
// the word is plain text.
import { MOTION, prefersReducedMotion } from './motion.js';

const SWEEP_MS = 520;   // ms for the scan line to cross the word
const CHAR_MS = 180;    // ms for one letter to show
const FALLBACK_MS = 1500; // start without the build event after this wait

function scan(span) {
  const text = span.textContent;
  const box = span.getBoundingClientRect();
  const w = box.width;
  if (w < 8 || !text) return;

  // Split the word into letters.
  const chars = [];
  span.textContent = '';
  for (const ch of text) {
    const el = document.createElement('span');
    el.className = 'hw-analyse__ch';
    el.textContent = ch;
    span.appendChild(el);
    chars.push(el);
  }

  // Red scan line.
  const bar = document.createElement('i');
  bar.className = 'hw-analyse__scan';
  bar.setAttribute('aria-hidden', 'true');
  span.appendChild(bar);

  const anims = [];
  chars.forEach((el) => {
    const r = el.getBoundingClientRect();
    const center = Math.min(1, Math.max(0, (r.left + r.width / 2 - box.left) / w));
    const delay = center * SWEEP_MS;
    anims.push(el.animate(
      [
        { opacity: 0, transform: 'translateY(4px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: CHAR_MS, delay, easing: MOTION.ease, fill: 'both' }
    ));
  });

  anims.push(bar.animate(
    [
      { opacity: 0, transform: 'translateX(0)' },
      { opacity: 1, transform: `translateX(${w * 0.1}px)`, offset: 0.12 },
      { opacity: 1, transform: `translateX(${w}px)`, offset: 0.94 },
      { opacity: 0, transform: `translateX(${w}px)` },
    ],
    { duration: SWEEP_MS, easing: MOTION.ease, fill: 'both' }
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
