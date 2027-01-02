// "Turn Data into Impact." headline animation.
// Animation logic, font and colours are from the supplied headline HTML.
// Adapted only for this site: the canvas is selected by its unique id and is
// sized from its own responsive container. Everything lives inside this
// module, so no other script or element is touched.
const box = document.getElementById('headline-impact');
const c = document.getElementById('headline-impact-canvas');

if (box && c) {
  const x = c.getContext('2d'), R = Math.random;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const F = '500px "Archivo Black","Arial Black",sans-serif', L = [...'Impact.'], whole = R() * 6 | 0;

  const line = (px, py, ang, len, w) => {
    const p = [[px, py]], home = ang;
    for (let d = 0; d < len;) {
      const s = 10 + R() * 24;
      d += s;
      ang = home + (R() - .5) * 1.3;
      px += Math.cos(ang) * s;
      py += Math.sin(ang) * s;
      p.push([px, py]);
    }
    return { p, w, ang: home };
  };

  const cracks = L.map((_, i) => {
    if (i === whole || i === 6) return [];
    const oy = (R() - .5) * 180, out = [], rays = [], a0 = R() * 6.28;
    for (let j = 0; j < 7; j++) {
      const m = line(0, oy, a0 + j * .9 + (R() - .5) * .4, 190 + R() * 220, 8 + R() * 6);
      rays.push(m);
      out.push(m);
      for (let b = 0; b < 2; b++) {
        const n = 1 + (R() * (m.p.length - 2) | 0), s = m.p[n];
        out.push(line(s[0], s[1], m.ang + (R() < .5 ? -1 : 1) * (.6 + R() * .6), 40 + R() * 90, 4));
      }
    }
    for (const r of [3, 6]) rays.forEach((m, j) => {
      const a = m.p[r], b = rays[(j + 1) % 7].p[r];
      if (a && b && R() < .75) out.push({ p: [a, [(a[0] + b[0]) / 2 + (R() - .5) * 22, (a[1] + b[1]) / 2 + (R() - .5) * 22], b], w: 4 });
    });
    out.oy = oy;
    return out;
  });

  const OX = [0, -.35, -.3, .2, -.3, -.1, 0];
  const clamp = u => Math.max(0, Math.min(1, u));
  const ease = u => { u = clamp(u); return u < .5 ? 4 * u * u * u : 1 - Math.pow(2 - 2 * u, 3) / 2; };

  let W, H, A, P = [], start;

  function size() {
    const d = devicePixelRatio || 1;
    W = c.clientWidth;
    H = c.clientHeight;
    c.width = W * d;
    c.height = H * d;
    x.setTransform(d, 0, 0, d, 0, 0);
  }

  function setup() {
    x.font = F;
    const m = s => x.measureText(s).width, wid = L.map(m), sp = 140;
    A = { turn: m('Turn'), data: m('Data'), into: m('into'), wid, imp: wid.reduce((a, b) => a + b, 0) + 6 * 20 };
    A.total = A.turn + A.data + A.into + A.imp + 3 * sp;
    A.d = A.turn + sp;
    A.i = A.d + A.data + sp;
    A.p = A.i + A.into + sp;

    const o = document.createElement('canvas'), w = Math.ceil(A.data) + 40, h = 600;
    o.width = w;
    o.height = h;
    const q = o.getContext('2d');
    q.font = F;
    q.textBaseline = 'middle';
    q.fillText('Data', 20, h / 2);
    const a = q.getImageData(0, 0, w, h).data;
    for (let y = 15; y < h; y += 30) for (let px = 15; px < w; px += 30) if (a[(y * w + px) * 4 + 3] > 127) {
      const r = Math.sqrt(R()), t = R() * 6.28;
      P.push({
        c: 'Dat'[R() * 3 | 0],
        x: A.d + px - 20,
        y: y - h / 2,
        mx: A.d + A.data / 2 + Math.cos(t) * r * 700,
        my: Math.sin(t) * r * 300,
        r: (R() - .5) * 6.28,
        d: R() * 400,
      });
    }
  }

  function draw(now) {
    const t = still ? 9000 : now - start, k = W * .95 / A.total;
    x.clearRect(0, 0, W, H);
    x.save();
    x.translate((W - A.total * k) / 2, H / 2);
    x.scale(k, k);
    const after = t - 3600;
    if (after > 0 && after < 450) {
      const s = 30 * (1 - after / 450);
      x.translate((R() - .5) * s, (R() - .5) * s);
    }
    x.textBaseline = 'middle';
    x.textAlign = 'left';
    x.font = F;
    x.fillStyle = '#111';
    [...'Turn'].forEach((l, i) => {
      const u = ease((t - i * 200) / 600);
      if (!u) return;
      const w = x.measureText(l).width;
      x.save();
      x.translate(x.measureText('Turn'.slice(0, i)).width + w / 2, 0);
      x.scale(Math.sin(u * Math.PI / 2), 1);
      x.fillText(l, -w / 2, 0);
      x.restore();
    });
    {
      x.save();
      x.textAlign = 'center';
      x.font = '34px "Archivo Black","Arial Black",sans-serif';
      for (const p of P) {
        const u = ease((t - 600 - p.d) / 1300);
        x.save();
        x.translate(p.mx + (p.x - p.mx) * u, p.my + (p.y - p.my) * u);
        x.rotate(p.r * (1 - u));
        x.fillText(p.c, 0, 0);
        x.restore();
      }
      x.restore();
    }
    const v = ease((t - 2500) / 600);
    x.globalAlpha = v;
    x.font = F;
    x.textAlign = 'left';
    x.fillText('into', A.i - (1 - v) * 250, 0);

    const u = clamp((t - 3150) / 450);
    if (u) {
      const mid = A.p + A.imp / 2, z = 1 + 2.5 * (1 - u * u * u * u), g = clamp(after / 220), wid = A.wid;
      x.translate(mid, 0);
      x.scale(z, z);
      x.globalAlpha = clamp(u * 2);
      x.textAlign = 'center';
      let left = -A.imp / 2;
      L.forEach((l, i) => {
        const w = wid[i];
        x.save();
        x.translate(left + w / 2, 0);
        left += w + 20;
        x.fillStyle = '#dc2626';
        const C = cracks[i];
        if (!g || !C.length) x.fillText(l, 0, 0);
        else {
          const ox = OX[i] * w, rays = C.filter(m => m.w >= 8), far = (a, r) => [Math.cos(a) * r, C.oy + Math.sin(a) * r];
          x.translate(ox, 0);
          x.lineCap = 'round';
          x.strokeStyle = '#fff';
          rays.forEach((m, j) => {
            const n = rays[(j + 1) % 7], gap = (n.ang - m.ang + 12.5664) % 6.2832, mid = m.ang + gap / 2, d = (11 + (j * 5 % 7) * 2.2) * g;
            x.save();
            x.translate(Math.cos(mid) * d, Math.sin(mid) * d);
            x.translate(0, C.oy);
            x.rotate((j % 2 ? .025 : -.025) * g);
            x.translate(0, -C.oy);
            x.beginPath();
            for (const p of m.p) x.lineTo(...p);
            x.lineTo(...far(m.ang, 700));
            x.lineTo(...far(mid, 1000));
            x.lineTo(...far(n.ang, 700));
            for (let q = n.p.length - 1; q >= 0; q--) x.lineTo(...n.p[q]);
            x.clip();
            x.fillStyle = '#dc2626';
            x.fillText(l, -ox, 0);
            for (const f of C) {
              if (f.w >= 8) continue;
              for (let q = 0; q < f.p.length - 1; q++) {
                x.lineWidth = f.w * (1 - q / f.p.length);
                x.beginPath();
                x.moveTo(...f.p[q]);
                x.lineTo(...f.p[q + 1]);
                x.stroke();
              }
            }
            x.restore();
          });
        }
        x.restore();
      });
    }
    x.restore();
    requestAnimationFrame(draw);
  }

  const replay = () => start = performance.now();
  c.onclick = replay;
  c.onkeydown = e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      replay();
    }
  };

  addEventListener('resize', size);
  size();
  document.fonts.load(F).catch(() => {}).then(() => {
    setup();
    replay();
    box.classList.add('is-ready');
    requestAnimationFrame(draw);
  });
}
