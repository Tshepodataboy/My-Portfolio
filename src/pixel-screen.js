/* Green pixel-screen icon that morphs logos.
   A self-contained canvas component (no React, no build step).
   Sequence: Arc -> Apple -> pretzel -> Mobbin -> OPEN FOR WORK.
   Timing from the clip: ~400ms blur dissolve, ~500ms hold, and a short
   empty-screen flash between the text passes. One shared clock drives every
   icon, so a row of them stays in step and a new input retargets smoothly. */

const INK = '#0e2a15';
const SCREEN_STEPS = ['arc', 'apple', 'pretzel', 'mobbin', 'text'];

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- glyph drawing, in a 100 x 100 box ---------- */

const GLYPHS = {
  arc(g) {
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.lineWidth = 15;
    g.beginPath();
    g.moveTo(29, 74);
    g.lineTo(46, 27);
    g.moveTo(72, 74);
    g.lineTo(55, 27);
    g.stroke();
    g.lineWidth = 13;
    g.beginPath();
    g.moveTo(35, 61);
    g.lineTo(65, 61);
    g.stroke();
    /* chunky feet, like the hand-drawn mark */
    g.lineWidth = 14;
    g.beginPath();
    g.moveTo(25, 72);
    g.lineTo(35, 72);
    g.moveTo(65, 72);
    g.lineTo(75, 72);
    g.stroke();
  },

  apple(g) {
    g.beginPath();
    g.moveTo(50, 33);
    g.bezierCurveTo(44, 26, 31, 29, 29, 43);
    g.bezierCurveTo(27, 59, 37, 78, 46, 82);
    g.bezierCurveTo(49, 84, 51, 82, 54, 81);
    g.bezierCurveTo(63, 77, 73, 58, 70, 43);
    g.bezierCurveTo(68, 31, 57, 27, 50, 33);
    g.closePath();
    g.fill();
    /* bite */
    g.save();
    g.globalCompositeOperation = 'destination-out';
    g.beginPath();
    g.arc(71, 57, 7.5, 0, Math.PI * 2);
    g.fill();
    g.restore();
    /* stem + leaf */
    g.lineCap = 'round';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(51, 31);
    g.bezierCurveTo(52, 23, 57, 18, 63, 16);
    g.stroke();
    g.beginPath();
    g.ellipse(64, 22, 7, 4, -0.5, 0, Math.PI * 2);
    g.fill();
  },

  pretzel(g) {
    /* fat knot, three punched holes and a notch at the top twist */
    g.beginPath();
    g.moveTo(50, 27);
    g.bezierCurveTo(32, 27, 23, 39, 26, 53);
    g.bezierCurveTo(29, 69, 39, 81, 50, 81);
    g.bezierCurveTo(61, 81, 71, 69, 74, 53);
    g.bezierCurveTo(77, 39, 68, 27, 50, 27);
    g.closePath();
    g.fill();
    g.save();
    g.globalCompositeOperation = 'destination-out';
    g.beginPath();
    g.arc(50, 22, 6.5, 0, Math.PI * 2);
    g.fill();
    /* three holes, placed a little off-centre so the knot reads as dough */
    g.beginPath();
    g.ellipse(33, 43, 7.6, 7.1, -0.25, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(66, 46, 7.2, 6.8, 0.3, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(48, 69, 9.4, 6.6, 0.1, 0, Math.PI * 2);
    g.fill();
    g.restore();
  },

  mobbin(g) {
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.lineWidth = 16;
    g.beginPath();
    g.moveTo(30, 78);
    g.lineTo(30, 42);
    g.lineTo(50, 62);
    g.lineTo(70, 42);
    g.lineTo(70, 78);
    g.stroke();
  },

  text(g) {
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    try {
      g.letterSpacing = '-1px';
    } catch (e) { /* older engines */ }
    const lines = ['OPEN', 'FOR', 'WORK'];
    let size = 30;
    const measure = () => {
      g.font = '800 ' + size + 'px Archivo, ui-sans-serif, system-ui, sans-serif';
      return Math.max.apply(null, lines.map((t) => g.measureText(t).width));
    };
    let w = measure();
    while (w > 82 && size > 12) {
      size -= 1;
      w = measure();
    }
    const gap = size * 0.92;
    const top = 54 - gap;
    g.fillText(lines[0], 50, top);
    g.fillText(lines[1], 50, top + gap);
    g.fillText(lines[2], 50, top + gap * 2);
  },
};

function glyphCanvas(kind) {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  if (!g) return c;
  g.setTransform(S / 100, 0, 0, S / 100, 0, 0);
  g.fillStyle = INK;
  g.strokeStyle = INK;

  function paint() {
    GLYPHS[kind](g);
  }

  /* faint glow under the glyph */
  g.save();
  g.shadowColor = 'rgba(12, 84, 34, 0.55)';
  g.shadowBlur = 14;
  paint();
  g.restore();
  /* solid pass */
  paint();
  return c;
}

/* ---------- timeline ---------- */

const SEQ = [
  { i: 0, hold: 500 },
  { i: 1, hold: 500 },
  { i: 2, hold: 500 },
  { i: 3, hold: 500 },
  { i: 4, hold: 600 },
  { i: -1, dur: 260, hold: 220 },
  { i: 4, dur: 320, hold: 600 },
];
const TRANSITION = 400;
const EPOCH = performance.now();

/* one clock for every icon on the page */
const instances = new Set();
let raf = 0;

function loop(now) {
  raf = requestAnimationFrame(loop);
  instances.forEach((s) => s.update(now));
}

function startLoop() {
  if (!raf) raf = requestAnimationFrame(loop);
}

function stopLoop() {
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
}

class PixelScreen {
  constructor(host) {
    this.host = host;
    this.reduced = REDUCED.matches;
    this.active = 0;
    this.seq = 0;
    this.mode = 'hold';
    this.holdUntil = EPOCH + SEQ[0].hold;
    this.tStart = 0;
    this.tDur = 0;
    this.from = null;
    this.to = null;

    host.classList.add('pxs');
    host.setAttribute('aria-hidden', 'true');
    host.innerHTML =
      '<span class="pxs__screen">' +
      '<canvas class="pxs__canvas"></canvas>' +
      '<span class="pxs__tex"></span>' +
      '<span class="pxs__noise"></span>' +
      '<span class="pxs__vig"></span>' +
      '</span>';

    this.screen = host.querySelector('.pxs__screen');
    this.canvas = host.querySelector('.pxs__canvas');
    this.ctx = this.canvas.getContext('2d');
    this.noise = host.querySelector('.pxs__noise');
    this.vig = host.querySelector('.pxs__vig');

    this.glyphs = SCREEN_STEPS.map((key) => ({
      key,
      img: null,
      a: 0,
      blur: 14,
      scale: 1.06,
    }));

    this.size = 0;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.visible = true;

    this.buildNoise();
    this.resize();
    this.buildGlyphs();

    this.glyphs[0].a = 1;
    this.glyphs[0].blur = 0;
    this.glyphs[0].scale = 1;
    this.paint();

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(host);

    this.io = new IntersectionObserver((entries) => {
      this.visible = entries.some((e) => e.isIntersecting);
      if (this.visible) this.paint();
    }, { rootMargin: '100px' });
    this.io.observe(host);

    this.onReduced = (e) => {
      this.reduced = e.matches;
      this.from = this.snapshot();
      this.to = this.targetProps(this.active);
      this.tStart = performance.now();
      this.tDur = 1;
      this.paint();
    };
    if (REDUCED.addEventListener) REDUCED.addEventListener('change', this.onReduced);
    else if (REDUCED.addListener) REDUCED.addListener(this.onReduced);
  }

  buildNoise() {
    const n = document.createElement('canvas');
    n.width = n.height = 96;
    const g = n.getContext('2d');
    if (!g) return;
    const img = g.createImageData(96, 96);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() < 0.5 ? 0 : 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = Math.random() < 0.55 ? 0 : 70;
    }
    g.putImageData(img, 0, 0);
    this.noise.style.backgroundImage = 'url(' + n.toDataURL() + ')';
  }

  buildGlyphs() {
    const make = () => {
      SCREEN_STEPS.forEach((key, i) => {
        this.glyphs[i].img = glyphCanvas(key);
      });
      this.paint();
    };
    make();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(make).catch(() => {});
    }
  }

  resize() {
    /* the canvas fills the green screen, which is inset inside the frame */
    const size = Math.round(this.screen.clientWidth || this.host.clientWidth || 200) || 200;
    if (size === this.size) return;
    this.size = size;
    this.canvas.width = Math.round(size * this.dpr);
    this.canvas.height = Math.round(size * this.dpr);
    this.paint();
  }

  /* draw every glyph at its current opacity, blur and scale */
  paint() {
    const g = this.ctx;
    const size = this.size;
    if (!g || !size) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, this.canvas.width, this.canvas.height);
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    let top = 0;
    for (const gl of this.glyphs) {
      top = Math.max(top, gl.a);
      if (!gl.img || gl.a < 0.01) continue;
      const s = size * 0.84 * (this.reduced ? 1 : gl.scale);
      g.save();
      g.globalAlpha = Math.min(1, gl.a);
      if (!this.reduced && gl.blur > 0.4) {
        g.filter = 'blur(' + (gl.blur * size / 200).toFixed(2) + 'px)';
      }
      g.drawImage(gl.img, (size - s) / 2, (size - s) / 2, s, s);
      g.restore();
    }

    const quiet = 1 - top; /* 0 = glyph sharp, 1 = empty screen */
    this.noise.style.opacity = (0.06 + quiet * 0.5).toFixed(3);
    this.vig.style.opacity = (0.7 + quiet * 0.3).toFixed(3);
  }

  snapshot() {
    return this.glyphs.map((g) => ({ a: g.a, blur: g.blur, scale: g.scale }));
  }

  targetProps(target) {
    return this.glyphs.map((g, i) => {
      if (i === target) return { a: 1, blur: 0, scale: 1 };
      return { a: 0, blur: this.reduced ? 0 : 14, scale: this.reduced ? 1 : 1.06 };
    });
  }

  /* begin a dissolve from the pixels that are on screen right now */
  dissolveTo(target, dur, now) {
    this.from = this.snapshot();
    this.to = this.targetProps(target);
    this.active = target;
    this.tStart = now;
    this.tDur = Math.max(1, dur);
    this.mode = 'transition';
    startLoop();
  }

  playSeq(index, now) {
    this.seq = ((index % SEQ.length) + SEQ.length) % SEQ.length;
    const step = SEQ[this.seq];
    const dur = this.reduced ? 240 : (step.dur || TRANSITION);
    this.dissolveTo(step.i, dur, now);
  }

  update(now) {
    if (this.mode === 'transition') {
      const p = Math.min(1, (now - this.tStart) / this.tDur);
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      for (let i = 0; i < this.glyphs.length; i++) {
        const g = this.glyphs[i];
        g.a = this.from[i].a + (this.to[i].a - this.from[i].a) * e;
        g.blur = this.from[i].blur + (this.to[i].blur - this.from[i].blur) * e;
        g.scale = this.from[i].scale + (this.to[i].scale - this.from[i].scale) * e;
      }
      if (this.visible) this.paint();
      if (p >= 1) {
        const step = SEQ[this.seq];
        this.mode = 'hold';
        this.holdUntil = now + (this.reduced ? step.hold * 1.4 : step.hold);
      }
      return;
    }
    if (now >= this.holdUntil) this.playSeq(this.seq + 1, now);
  }

  /* public: next glyph now, interrupting the current move without a jump */
  advance() {
    const next = this.active >= 4 || this.active < 0 ? 0 : this.active + 1;
    let at = SEQ.findIndex((s) => s.i === next);
    if (at < 0) at = 0;
    this.playSeq(at, performance.now());
  }

  replay() {
    for (const g of this.glyphs) {
      g.a = 0;
      g.blur = this.reduced ? 0 : 14;
      g.scale = this.reduced ? 1 : 1.06;
    }
    this.glyphs[0].a = 1;
    this.glyphs[0].blur = 0;
    this.glyphs[0].scale = 1;
    this.active = 0;
    this.seq = 0;
    this.mode = 'hold';
    this.holdUntil = performance.now() + SEQ[0].hold;
    this.paint();
  }

  destroy() {
    instances.delete(this);
    if (!instances.size) stopLoop();
    this.ro.disconnect();
    this.io.disconnect();
    if (REDUCED.removeEventListener) REDUCED.removeEventListener('change', this.onReduced);
    else if (REDUCED.removeListener) REDUCED.removeListener(this.onReduced);
    this.host.innerHTML = '';
    this.host.classList.remove('pxs');
  }
}

export function mount(host) {
  if (!host || host.dataset.pxsMounted) return null;
  host.dataset.pxsMounted = '1';
  const screen = new PixelScreen(host);
  host.__pixelScreen = screen;
  instances.add(screen);
  startLoop();
  return screen;
}

export function mountAll(root) {
  return Array.from((root || document).querySelectorAll('[data-pixel-screen]'))
    .map((el) => mount(el))
    .filter(Boolean);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => mountAll(), { once: true });
} else {
  mountAll();
}
