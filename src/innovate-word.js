// Hero word "Innovate." is white, like the page, so it is unseen at rest.
// A small black spotlight sits right of the word. It turns on and swings a
// rich yellow beam at a few angles, then lands on the word. The beam is a
// triangle from the lamp to the word: where it lands, the white letters show.
// The beam is clipped at an invisible underline under the word, so it never
// runs under the word or touches the words around it. Only transform and
// opacity are animated. With reduced motion on, or no JS, the word is plain
// dark text.
import { prefersReducedMotion } from './motion.js';

const SWING_MS = 1400;     // ms for the beam to swing and land on the word
const LAMP_MS = 320;       // ms for the bulb to come on
const FADE_DELAY = 880;    // ms, when the left side starts to fade in
const FADE_MS = 950;       // ms, slow fade in of the left side over "Inno"
const TURN_MS = 760;       // ms for one letter to flip to its correct side
const TURN_STAGGER = 110;  // ms between the letters, left to right
const FALLBACK_MS = 2600;  // start without the Analyse event after this wait

function initInnovateWord() {
  const span = document.querySelector('[data-innovate]');
  if (!span || typeof Element.prototype.animate !== 'function') return;
  if (prefersReducedMotion()) return;

  // Hide the white word. It shows only when the beam lands on it.
  span.classList.add('hw-innovate--on');

  // The word "Turn" (start of the second line): each letter stays in its
  // place and is hidden until its own flip starts, then it flips from the
  // opposite side to the correct side, one letter after the other.
  const turnWord = document.querySelector('[data-turn]');
  let turnLetters = [];
  if (turnWord) {
    const chars = Array.from(turnWord.textContent);
    turnWord.textContent = '';
    chars.forEach((ch) => {
      const el = document.createElement('span');
      el.className = 'hw-turn__l';
      el.textContent = ch;
      el.style.visibility = 'hidden';
      el.style.willChange = 'transform';
      turnWord.appendChild(el);
    });
    turnLetters = Array.from(turnWord.children);
  }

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

    const gap = Math.max(2, fs * 0.05);   // gap below the baseline (underline)
    const topExt = fs * 0.18;             // clip room above the box
    const padX = fs * 0.1;                // small side padding
    const lampH = fs * 0.62;
    const lampW = lampH * 1.35;
    const gapL = fs * 0.34;               // gap between the word and the lamp
    const extraR = gapL + 6;              // clip reaches the lamp mouth

    // Room left of the word for the fade. On the same line it stops at the
    // word before, so the beam never touches "Analyse.". On its own line it
    // can fade out over a small margin.
    const prev = span.previousElementSibling;
    let leftRoom = fs * 0.25;
    if (prev) {
      const pr = prev.getBoundingClientRect();
      const sameLine = pr.bottom > box.top + 2 && pr.right <= box.left;
      if (sameLine) leftRoom = Math.max(padX, box.left - pr.right + 1);
    }

    // Clip box: its bottom edge is the invisible underline. Its left edge is
    // the start of the fade, left of the word and off the words before it.
    const clip = document.createElement('span');
    clip.className = 'hw-innovate__clip';
    clip.setAttribute('aria-hidden', 'true');
    clip.style.left = `${-leftRoom}px`;
    clip.style.right = `${-(padX + extraR)}px`;
    const bottomOff = Math.max(0, box.height - baseline - gap);
    clip.style.bottom = `${bottomOff.toFixed(2)}px`;
    span.appendChild(clip);

    const clipW = w + leftRoom + padX + extraR;
    const clipH = box.height - bottomOff + topExt;
    // Real fade on the left side: clear at the clip edge, 0.45 at the word
    // start (--a), full yellow at --c (about the end of "o").
    clip.style.setProperty('--a', `${leftRoom.toFixed(1)}px`);
    clip.style.setProperty('--c', `${(leftRoom + w * 0.45).toFixed(1)}px`);

    // Beam point (the lamp mouth): right of the word, a little below the cap
    // top. The beam is a triangle that fans down-left from here to the word.
    const ax = clipW - 6;
    const capTop = baseline - fs * 0.72 + topExt;
    const ay = Math.min(clipH - 4, capTop + fs * 0.15);

    // Angles from the beam point to the corners of the word. The cone spans
    // all of them (plus a margin), so every letter is inside the light when
    // it lands and no letter is cut out.
    const norm = (y, x) => {
      const d = Math.atan2(y, x) * 180 / Math.PI;
      return d < 0 ? d + 360 : d;
    };
    const xL = 0;                  // clip left edge (start of the fade)
    const xR = w + leftRoom;       // word right edge in clip coordinates
    const dirs = [
      norm(capTop - ay, xL - ax),
      norm(clipH - ay, xL - ax),
      norm(capTop - ay, xR - ax),
      norm(clipH - ay, xR - ax),
    ];
    const minD = Math.min(...dirs);
    const maxD = Math.max(...dirs);
    const axis = (minD + maxD) / 2;
    const half = (maxD - minD) / 2 + 5;
    const bw = (clipW + fs * 4) * 1.8;
    const bh = (0.5 * bw) / Math.tan(half * Math.PI / 180);

    const beam = document.createElement('i');
    beam.className = 'hw-innovate__beam';
    beam.style.width = `${bw.toFixed(1)}px`;
    beam.style.height = `${bh.toFixed(1)}px`;
    beam.style.left = `${(ax - bw / 2).toFixed(1)}px`;
    beam.style.top = `${ay.toFixed(1)}px`;
    clip.appendChild(beam);
    // White cover on the left side (over the first letters). It fades out
    // slowly when the beam lands, so the left letters fade in.
    const fade = document.createElement('i');
    fade.className = 'hw-innovate__fade';
    fade.style.width = `${(leftRoom + w * 0.42).toFixed(1)}px`;
    clip.appendChild(fade);
    const rot = axis - 90;

    // Small black spotlight right of the word, pointing down-left at it.
    const lamp = document.createElement('span');
    lamp.className = 'hw-innovate__lamp';
    lamp.setAttribute('aria-hidden', 'true');
    lamp.style.width = `${lampW.toFixed(1)}px`;
    lamp.style.height = `${lampH.toFixed(1)}px`;
    lamp.style.left = `${(w + padX + gapL).toFixed(1)}px`;
    lamp.style.top = `${(ay - topExt - lampH * 0.577).toFixed(1)}px`;
    lamp.innerHTML = '<svg viewBox="0 0 34 26" focusable="false">'
      + '<path d="M19 0h2.6v7h-2.6z"/>'
      + '<g transform="translate(0 5) rotate(-20 3 10)">'
      + '<path d="M2 2 8 5v10L2 18Z"/>'
      + '<rect x="8" y="5" width="17" height="10" rx="3"/>'
      + '<path d="M25 7h6v6h-6z"/>'
      + '</g></svg>';
    span.appendChild(lamp);

    let started = false;
    const run = () => {
      if (started) return;
      started = true;
      clearTimeout(timer);
      requestAnimationFrame(() => {
        // The beam shows at one angle, swings up and down, then turns to the
        // opposite side (pointing away), and after that turns back to the
        // correct position and lands on the word.
        const swing = beam.animate([
          { transform: `rotate(${rot + 44}deg)`, opacity: 0, easing: 'ease-out' },
          { transform: `rotate(${rot + 44}deg)`, opacity: 1, offset: 0.08, easing: 'cubic-bezier(.45,0,.3,1)' },
          { transform: `rotate(${rot - 48}deg)`, opacity: 1, offset: 0.26, easing: 'cubic-bezier(.45,0,.3,1)' },
          { transform: `rotate(${rot + 28}deg)`, opacity: 1, offset: 0.42, easing: 'cubic-bezier(.45,0,.3,1)' },
          { transform: `rotate(${rot + 195}deg)`, opacity: 1, offset: 0.6, easing: 'cubic-bezier(.45,0,.3,1)' },
          { transform: `rotate(${rot + 180}deg)`, opacity: 1, offset: 0.74, easing: 'cubic-bezier(.45,0,.3,1)' },
          { transform: `rotate(${rot - 12}deg)`, opacity: 1, offset: 0.9, easing: 'cubic-bezier(.45,0,.3,1)' },
          { transform: `rotate(${rot}deg)`, opacity: 1 },
        ], { duration: SWING_MS, fill: 'both' });
        const pop = lamp.animate([
          { opacity: 0, transform: 'translateX(5px) scale(.85)' },
          { opacity: 1, transform: 'none' },
        ], { duration: LAMP_MS, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' });
        const leftFade = fade.animate([
          { opacity: 1 },
          { opacity: 0 },
        ], { duration: FADE_MS, delay: FADE_DELAY, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both' });
        const done = () => {
          // Hold the beam on the word: the white letters stay visible.
          span.style.setProperty('--rot', `${rot.toFixed(2)}deg`);
          span.classList.add('hw-innovate--lit');
          try { swing.cancel(); pop.cancel(); leftFade.cancel(); } catch (e) {}
          beam.style.willChange = 'auto';
          fade.style.willChange = 'auto';
          lamp.style.willChange = 'auto';
          // Flip the letters of "Turn" one by one, left to right. Each
          // letter shows only when its flip is about to start.
          turnLetters.forEach((el, i) => {
            setTimeout(() => {
              el.style.visibility = 'visible';
              const turn = el.animate([
                { transform: 'perspective(700px) rotateY(180deg)' },
                { transform: 'perspective(700px) rotateY(0deg)' },
              ], { duration: TURN_MS, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both' });
              const endTurn = () => {
                try { turn.cancel(); } catch (e) {}
                el.style.transform = 'none';
                el.style.willChange = 'auto';
                // The last letter is done: the next word can start.
                if (i === turnLetters.length - 1) {
                  document.dispatchEvent(new CustomEvent('hw:turn-done'));
                }
              };
              turn.finished.then(endTurn).catch(endTurn);
            }, i * TURN_STAGGER);
          });
          if (!turnLetters.length) document.dispatchEvent(new CustomEvent('hw:turn-done'));
        };
        Promise.all([swing.finished, pop.finished, leftFade.finished]).then(done).catch(done);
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
