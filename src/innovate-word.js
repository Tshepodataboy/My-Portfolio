// Hero word "Innovate." is white, like the page, so it is unseen at rest.
// A small black spotlight next to the word swings its black beam at a few
// angles, then lands on the word. Where the beam lands, the white letters
// show. The beam is clipped at an invisible underline under the word, so it
// never runs under the word or touches the words around it. Only transform
// and opacity are animated. With reduced motion on, or no JS, the word is
// plain dark text.
import { prefersReducedMotion } from './motion.js';

const SWING_MS = 1400;     // ms for the beam to swing and land on the word
const LAMP_MS = 320;       // ms for the bulb to come on
const FALLBACK_MS = 2600;  // start without the Analyse event after this wait

function initInnovateWord() {
  const span = document.querySelector('[data-innovate]');
  if (!span || typeof Element.prototype.animate !== 'function') return;
  if (prefersReducedMotion()) return;

  // Hide the white word. It shows only when the beam lands on it.
  span.classList.add('hw-innovate--on');

  const measure = () => {
    const box = span.getBoundingClientRect();
    const w = box.width;
    if (w < 8) return;
    const fs = parseFloat(getComputedStyle(span).fontSize) || 40;

    // Where the text baseline sits inside the span box.
    const probe = document.createElement('span');
    probe.className = 'hw-innovate__probe';
    probe.setAttribute('aria-hidden', 'true');
    span.appendChild(probe);
    const baseline = probe.getBoundingClientRect().bottom - box.top;
    probe.remove();

    const gap = Math.max(2, fs * 0.05);  // small gap below the baseline
    const topExt = fs * 0.18;            // beam room above the box
    const padX = fs * 0.1;               // small side padding for the beam
    const cw = w + padX * 2;

    // Clip box: the invisible underline is its bottom edge. The beam stays
    // inside the word box, so it never touches the words around it.
    const clip = document.createElement('span');
    clip.className = 'hw-innovate__clip';
    clip.setAttribute('aria-hidden', 'true');
    clip.style.left = `${-padX}px`;
    clip.style.right = `${-padX}px`;
    const bottomOff = Math.max(0, box.height - baseline - gap);
    clip.style.bottom = `${bottomOff.toFixed(2)}px`;
    span.appendChild(clip);
    const clipH = box.height - bottomOff + topExt;

    // Mouth of the spotlight: at the right side of the word, mid cap height.
    const ay = Math.max(clipH * 0.2, Math.min(clipH * 0.8, baseline - fs * 0.36 + topExt));

    // Beam: a wide black cone. Its point sits just right of the clip, at the
    // lamp mouth, so the cone covers the whole word when it lands.
    const ax = cw + 1;
    const bw = cw * 2 + fs * 6;
    const bh = bw * 0.62;
    const beam = document.createElement('i');
    beam.className = 'hw-innovate__beam';
    beam.style.width = `${bw.toFixed(1)}px`;
    beam.style.height = `${bh.toFixed(1)}px`;
    beam.style.left = `${(ax - bw / 2).toFixed(1)}px`;
    beam.style.top = `${ay.toFixed(1)}px`;
    clip.appendChild(beam);

    // Point the cone at the middle of the word (straight left, plus a little
    // if the lamp is not centred on the clip box).
    const axis = Math.atan2(clipH / 2 - ay, -ax) * 180 / Math.PI;
    const rot = axis - 90;

    // Small black spotlight just right of the word, pointing left at it.
    const lampH = fs * 0.62;
    const lampW = lampH * 1.55;
    const lamp = document.createElement('span');
    lamp.className = 'hw-innovate__lamp';
    lamp.setAttribute('aria-hidden', 'true');
    lamp.style.width = `${lampW.toFixed(1)}px`;
    lamp.style.height = `${lampH.toFixed(1)}px`;
    lamp.style.left = `${(w + padX - 1).toFixed(1)}px`;
    lamp.style.top = `${(ay - topExt - lampH / 2).toFixed(1)}px`;
    lamp.innerHTML = '<svg viewBox="0 0 32 20" focusable="false">'
      + '<path d="M19.5 0h2.4v5h-2.4z"/>'
      + '<g transform="rotate(-4 16 10)">'
      + '<path d="M2 2 8 5v10L2 18Z"/>'
      + '<rect x="8" y="5" width="17" height="10" rx="3"/>'
      + '<path d="M25 7h4v6h-4z"/>'
      + '</g></svg>';
    span.appendChild(lamp);

    let started = false;
    const run = () => {
      if (started) return;
      started = true;
      clearTimeout(timer);
      requestAnimationFrame(() => {
        // The beam shows at a low angle, swings high, swings low again, then
        // turns onto the word.
        const swing = beam.animate([
          { transform: `rotate(${rot - 48}deg)`, opacity: 0, easing: 'ease-out' },
          { transform: `rotate(${rot - 48}deg)`, opacity: 1, offset: 0.1, easing: 'cubic-bezier(.45,0,.3,1)' },
          { transform: `rotate(${rot + 44}deg)`, opacity: 1, offset: 0.4, easing: 'cubic-bezier(.45,0,.3,1)' },
          { transform: `rotate(${rot - 30}deg)`, opacity: 1, offset: 0.66, easing: 'cubic-bezier(.45,0,.3,1)' },
          { transform: `rotate(${rot + 12}deg)`, opacity: 1, offset: 0.84, easing: 'cubic-bezier(.45,0,.3,1)' },
          { transform: `rotate(${rot}deg)`, opacity: 1 },
        ], { duration: SWING_MS, fill: 'both' });
        const pop = lamp.animate([
          { opacity: 0, transform: 'translateX(5px) scale(.85)' },
          { opacity: 1, transform: 'none' },
        ], { duration: LAMP_MS, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' });
        const done = () => {
          // Hold the beam on the word: the white letters stay visible.
          span.style.setProperty('--rot', `${rot.toFixed(2)}deg`);
          span.classList.add('hw-innovate--lit');
          try { swing.cancel(); pop.cancel(); } catch (e) {}
          beam.style.willChange = 'auto';
          lamp.style.willChange = 'auto';
        };
        Promise.all([swing.finished, pop.finished]).then(done).catch(done);
      });
    };

    let timer = 0;
    document.addEventListener('hw:analyse-done', run, { once: true });
    timer = setTimeout(run, FALLBACK_MS); // if the Analyse effect does not run
  };

  if (document.readyState === 'complete') measure();
  else window.addEventListener('load', measure, { once: true });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initInnovateWord);
} else {
  initInnovateWord();
}
