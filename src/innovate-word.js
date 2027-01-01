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

    // Small black spotlight: at the top right of the word, so the beam
    // faces down onto it. Its mouth is near the left side of the lamp.
    const lampH = fs * 0.7;
    const lampW = lampH * 1.35;
    let ay = clipH * 0.32; // mouth height inside the clip box
    const lampTop = Math.max(-fs * 0.04, ay - topExt - lampH * 0.58);
    ay = lampTop + topExt + lampH * 0.58;
    const lamp = document.createElement('span');
    lamp.className = 'hw-innovate__lamp';
    lamp.setAttribute('aria-hidden', 'true');
    lamp.style.width = `${lampW.toFixed(1)}px`;
    lamp.style.height = `${lampH.toFixed(1)}px`;
    lamp.style.left = `${(w + padX - 1).toFixed(1)}px`;
    lamp.style.top = `${lampTop.toFixed(1)}px`;
    lamp.innerHTML = '<svg viewBox="0 0 34 26" focusable="false">'
      + '<path d="M19 0h2.6v7h-2.6z"/>'
      + '<g transform="translate(0 5) rotate(-20 3 10)">'
      + '<path d="M2 2 8 5v10L2 18Z"/>'
      + '<rect x="8" y="5" width="17" height="10" rx="3"/>'
      + '<path d="M25 7h6v6h-6z"/>'
      + '</g></svg>';
    span.appendChild(lamp);

    // Beam: a wide black cone. Its point sits just right of the clip, at the
    // lamp mouth. It aims down-left at the word and is wide enough that
    // every corner of the word is inside it when it lands, so no letter is
    // cut out.
    const ax = cw + 1;
    const bw = cw * 2 + fs * 6;
    let bh = bw * 0.5;
    const norm = (d) => {
      const deg = Math.atan2(d.y, d.x) * 180 / Math.PI;
      return deg < 0 ? deg + 360 : deg;
    };
    const axis = norm({ x: -ax, y: clipH * 0.9 - ay });
    const half = Math.atan2(0.5 * bw, bh) * 180 / Math.PI;
    const need = Math.max(
      Math.abs(norm({ x: -ax, y: -ay }) - axis),
      Math.abs(norm({ x: -ax, y: clipH - ay }) - axis)
    ) + 4;
    if (need > half - 4) {
      bh = (0.5 * bw) / Math.tan(need * Math.PI / 180);
    }
    // Dark fill that comes in when the beam lands, so the whole word is
    // covered and every letter shows, whatever the screen size.
    const fill = document.createElement('i');
    fill.className = 'hw-innovate__fill';
    clip.appendChild(fill);
    const beam = document.createElement('i');
    beam.className = 'hw-innovate__beam';
    beam.style.width = `${bw.toFixed(1)}px`;
    beam.style.height = `${bh.toFixed(1)}px`;
    beam.style.left = `${(ax - bw / 2).toFixed(1)}px`;
    beam.style.top = `${ay.toFixed(1)}px`;
    clip.appendChild(beam);
    const rot = axis - 90;

    let started = false;
    const run = () => {
      if (started) return;
      started = true;
      clearTimeout(timer);
      requestAnimationFrame(() => {
        // The beam shows at a low angle, swings high, swings low again, then
        // turns onto the word.
        const swing = beam.animate([
          { transform: `rotate(${rot + 34}deg)`, opacity: 0, easing: 'ease-out' },
          { transform: `rotate(${rot + 34}deg)`, opacity: 1, offset: 0.1, easing: 'cubic-bezier(.45,0,.3,1)' },
          { transform: `rotate(${rot - 36}deg)`, opacity: 1, offset: 0.4, easing: 'cubic-bezier(.45,0,.3,1)' },
          { transform: `rotate(${rot + 20}deg)`, opacity: 1, offset: 0.66, easing: 'cubic-bezier(.45,0,.3,1)' },
          { transform: `rotate(${rot - 10}deg)`, opacity: 1, offset: 0.84, easing: 'cubic-bezier(.45,0,.3,1)' },
          { transform: `rotate(${rot}deg)`, opacity: 1 },
        ], { duration: SWING_MS, fill: 'both' });
        const pop = lamp.animate([
          { opacity: 0, transform: 'translateX(5px) scale(.85)' },
          { opacity: 1, transform: 'none' },
        ], { duration: LAMP_MS, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' });
        const land = fill.animate([
          { opacity: 0 },
          { opacity: 0, offset: 0.78, easing: 'cubic-bezier(.22,1,.36,1)' },
          { opacity: 1 },
        ], { duration: SWING_MS, fill: 'both' });
        const done = () => {
          // Hold the beam on the word: the white letters stay visible.
          span.style.setProperty('--rot', `${rot.toFixed(2)}deg`);
          span.classList.add('hw-innovate--lit');
          try { swing.cancel(); pop.cancel(); land.cancel(); } catch (e) {}
          beam.style.willChange = 'auto';
          fill.style.willChange = 'auto';
          lamp.style.willChange = 'auto';
        };
        Promise.all([swing.finished, pop.finished, land.finished]).then(done).catch(done);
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
