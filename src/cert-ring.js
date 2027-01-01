/* Qualifications & Certifications — 3D ring carousel of certificate images.
   Vanilla JS (no bundler): 24 cards on a horizontal ring, CSS 3D transforms only.
   Auto-spin: one card every ~1.2s with ease-in-out. Drag + momentum, wheel,
   click-a-side-card, keyboard arrows, and a prefers-reduced-motion fallback. */

const CERTS = [
  {
    title: 'Master Microsoft Excel',
    sub: 'LinkedIn Learning · 2023 · Learning Path, 12 h 38 min',
    img: 'assets/images/master-microsoft-excel-certificate.jpg'
  },
  {
    title: 'Getting Started as a Project Manager',
    sub: 'LinkedIn Learning · 2023 · Learning Path, 9 h 43 min',
    img: 'assets/images/getting-started-as-a-project-manager-certificate.jpg'
  },
  {
    title: 'Google Business Intelligence',
    sub: 'Google, via Coursera · 2026 · Professional Certificate',
    img: 'assets/images/google-business-intelligence-professional-certificate.png',
    caseId: 'case-07-cert'
  },
  {
    title: 'AI Powered Data Analysis — Star Performer',
    sub: 'Excelerate, sponsored by RIT · 2026 · Remote Internship',
    img: 'assets/images/ai-powered-data-analysis-internship-certificate.jpg',
    caseId: 'case-02-cert'
  },
  {
    title: 'Project Management Trainee — Star Performer',
    sub: 'Excelerate, sponsored by Saint Louis University · 2026 · Remote Internship',
    img: 'assets/images/star-performer-certificate-of-achievement-project-management.jpg',
    caseId: 'case-01-cert'
  },
  {
    title: 'Deloitte Data Analytics Job Simulation',
    sub: 'Deloitte, via Forage · 2026 · Certificate of Completion',
    img: 'assets/images/deloitte-data-analytics-job-simulation-certificate.jpg',
    caseId: 'case-05-cert'
  }
];

const STEP_MS = 1200;        // time for one card to arrive at the front
const IDLE_RESUME = 1800;    // pause after user input before auto-spin resumes
const SHRINK = 0.7;          // scale per card step away from the front
const XMAX = 1.42;           // furthest x offset, in card widths
const XFREQ = 0.53;          // radians of arc per card step
const XKNEE = (Math.PI / 2) / XFREQ;
const ROT1 = 64;             // peak Y rotation (deg) at one card from the front
const CARD_RATIO = 3 / 4;    // height / width (4:3 cards)
const DEPTH = 46;            // px of depth per card step
const STEP_FRACTION = 0.7;   // drag travel for one card, in card widths
const VISIBLE_MAX = 8.05;    // cards further back are hidden

const stage = document.getElementById('cert-ring-stage');
const track = document.getElementById('cert-ring-track');
if (stage && track) init();

function init(){
  const ring = stage.closest('.cert-ring');
  const countEl = document.getElementById('cert-ring-count');
  const titleEl = document.getElementById('cert-ring-title');
  const subEl = document.getElementById('cert-ring-sub');
  const caseEl = document.getElementById('cert-ring-case');
  const navBtns = ring.querySelectorAll('.cert-ring__nav');

  const easeInOutCubic = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = mq.matches;
  mq.addEventListener('change', e => {
    reduced = e.matches;
    if (reduced) { tween = null; cancelAuto(); pos = Math.round(pos); render(pos); updateCaption(); }
    else scheduleAuto(IDLE_RESUME);
  });

  /* ---------- build 24 cards (6 certificates x 4) ---------- */
  const total = Math.ceil(24 / CERTS.length) * CERTS.length; // 24
  const cards = [];
  for (let i = 0; i < total; i++){
    const cert = CERTS[i % CERTS.length];
    const li = document.createElement('li');
    li.className = 'cert-ring__card';
    li.dataset.hidden = 'true';
    const img = document.createElement('img');
    img.src = cert.img;
    img.alt = cert.title + ' certificate';
    img.draggable = false;
    img.decoding = 'async';
    if (i > 5) img.loading = 'lazy';
    li.appendChild(img);
    li._i = i;
    li._k = 0;
    li._state = {};
    track.appendChild(li);
    cards.push(li);
  }

  let cardW = cards[0].offsetWidth || 300;
  let stepPx = cardW * STEP_FRACTION;
  const measure = () => { cardW = cards[0].offsetWidth || cardW; stepPx = cardW * STEP_FRACTION; };
  if (window.ResizeObserver) new ResizeObserver(measure).observe(stage);
  window.addEventListener('resize', measure);

  /* ---------- motion state ---------- */
  let pos = 0;                 // fractional card position (front card = round(pos))
  let tween = null;            // { from, to, start, dur, ease, onDone }
  let rafId = 0;
  let dragging = false;
  let pointer = null;
  let autoTimer = 0;
  let inView = false;
  let lastFront = -1;
  let wheelTimer = 0;
  let wheelAccum = 0;

  /* ---------- geometry ---------- */
  function geo(k){
    const ak = Math.abs(k);
    const sgn = k < 0 ? -1 : 1;
    const s = Math.pow(SHRINK, ak);
    const x = sgn * XMAX * Math.sin(Math.min(ak, XKNEE) * XFREQ);
    const ry = sgn * ROT1 * ak * Math.exp(1 - ak);       // peaks at |k| = 1, eases off further back
    const op = clamp(1 - 0.09 * ak - 0.0045 * ak * ak, 0, 1);
    const blur = Math.min(6, 0.9 * Math.pow(ak, 1.6));
    return { ak, x, ry, op, blur, s };
  }

  function render(p){
    for (let i = 0; i < total; i++){
      const el = cards[i];
      let k = ((i - p) % total + total) % total;
      if (k > total / 2) k -= total;
      el._k = k;
      const st = el._state;
      if (Math.abs(k) > VISIBLE_MAX){
        if (st.hidden !== true){
          el.dataset.hidden = 'true';
          el.style.opacity = '0';
          el.style.zIndex = '0';
          st.hidden = true;
        }
        continue;
      }
      const g = geo(k);
      if (st.hidden !== false){
        el.dataset.hidden = 'false';
        st.hidden = false;
      }
      el.style.setProperty('--x', g.x.toFixed(4));
      el.style.setProperty('--s', g.s.toFixed(4));
      el.style.setProperty('--ry', g.ry.toFixed(2) + 'deg');
      el.style.setProperty('--z', (-g.ak * DEPTH).toFixed(1) + 'px');
      const op = g.op.toFixed(3);
      if (st.op !== op){ el.style.opacity = op; st.op = op; }
      const filter = g.ak < 0.3 ? 'none' : 'blur(' + (Math.round(g.blur * 4) / 4).toFixed(2) + 'px)';
      if (st.filter !== filter){ el.style.filter = filter; st.filter = filter; }
      const z = String(1000 - Math.round(g.ak * 50));
      if (st.z !== z){ el.style.zIndex = z; st.z = z; }
      const tier = g.ak < 0.55 ? 'front' : g.ak < 1.65 ? 'mid' : 'none';
      if (st.tier !== tier){
        el.classList.toggle('is-shadow-front', tier === 'front');
        el.classList.toggle('is-shadow-mid', tier === 'mid');
        st.tier = tier;
      }
    }
  }

  /* ---------- caption ---------- */
  function updateCaption(){
    const front = ((Math.round(pos) % total) + total) % total;
    if (front === lastFront) return;
    lastFront = front;
    const cert = CERTS[front % CERTS.length];
    const n = (front % CERTS.length) + 1;
    if (countEl) countEl.textContent = String(n).padStart(2, '0') + ' / ' + String(CERTS.length).padStart(2, '0');
    if (titleEl) titleEl.textContent = cert.title;
    if (subEl) subEl.textContent = cert.sub;
    if (caseEl){
      if (cert.caseId){
        caseEl.hidden = false;
        caseEl.dataset.case = cert.caseId;
      } else {
        caseEl.hidden = true;
        delete caseEl.dataset.case;
      }
    }
  }

  /* ---------- rAF loop (only runs while a tween or a drag is active) ---------- */
  function startLoop(){
    if (!rafId) rafId = requestAnimationFrame(frame);
  }
  function frame(now){
    rafId = 0;
    if (tween){
      const tw = tween;
      const t = tw.dur <= 0 ? 1 : Math.min(1, (now - tw.start) / tw.dur);
      pos = tw.from + (tw.to - tw.from) * tw.ease(t);
      if (t >= 1){
        pos = tw.to;
        tween = null;
        render(pos);
        updateCaption();
        if (tw.onDone) tw.onDone();
        return;
      }
      render(pos);
    } else if (dragging){
      render(pos);
    }
    if (tween || dragging) startLoop();
  }

  function snapTarget(from){
    return Math.round(from);
  }

  function tweenTo(to, dur, ease, onDone){
    to = Math.round(to);
    if (reduced || dur <= 0){
      tween = null;
      pos = to;
      render(pos);
      updateCaption();
      if (onDone) onDone();
      return;
    }
    tween = { from: pos, to, start: performance.now(), dur, ease, onDone };
    startLoop();
  }

  /* ---------- auto-spin ---------- */
  function canAuto(){
    if (reduced || !inView || document.hidden || dragging || pointer) return false;
    const modal = document.getElementById('qual-modal-backdrop');
    if (modal && modal.classList.contains('open')) return false;
    return true;
  }
  function cancelAuto(){
    clearTimeout(autoTimer);
    autoTimer = 0;
  }
  function scheduleAuto(delay){
    cancelAuto();
    if (reduced || !inView) return;
    autoTimer = setTimeout(autoStep, delay == null ? STEP_MS : delay);
  }
  function autoStep(){
    autoTimer = 0;
    if (!canAuto()){
      // Try again shortly (e.g. a pop-up is open), but stop if off-screen.
      if (inView && !document.hidden) autoTimer = setTimeout(autoStep, 600);
      return;
    }
    const base = tween ? tween.to : Math.round(pos);
    tweenTo(base + 1, STEP_MS, easeInOutCubic, () => scheduleAuto(0));
  }

  /* ---------- user-driven moves ---------- */
  function userMove(dir){
    cancelAuto();
    const base = tween ? tween.to : Math.round(pos);
    tweenTo(base + dir, 560, easeInOutCubic, () => scheduleAuto(IDLE_RESUME));
  }

  function openCert(cert){
    const backdrop = document.getElementById('qual-modal-backdrop');
    const title = document.getElementById('qual-modal-title');
    const body = document.getElementById('qual-modal-body');
    if (!backdrop || !title || !body) return;
    cancelAuto();
    title.textContent = cert.title;
    body.textContent = '';
    const sub = document.createElement('p');
    sub.className = 'cert-view__sub';
    sub.textContent = cert.sub;
    const img = document.createElement('img');
    img.className = 'cert-view__img';
    img.src = cert.img;
    img.alt = cert.title + ' certificate';
    body.appendChild(sub);
    body.appendChild(img);
    backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function hitCard(clientX, clientY){
    const rect = stage.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    if (py < 0 || py > rect.height) return null;
    let best = null;
    for (let i = 0; i < total; i++){
      const el = cards[i];
      const k = el._k;
      const ak = Math.abs(k);
      if (ak > 6.2 || el.dataset.hidden === 'true') continue;
      const g = geo(k);
      const cx = rect.width / 2 + g.x * cardW;
      const halfW = cardW * g.s * Math.max(0.2, Math.abs(Math.cos(g.ry * Math.PI / 180))) * 0.5 + 8;
      const halfH = cardW * CARD_RATIO * g.s * 0.5 + 6;
      if (Math.abs(px - cx) <= halfW && Math.abs(py - rect.height / 2) <= halfH){
        if (!best || ak < Math.abs(best.k)) best = { k, i, ak };
      }
    }
    return best;
  }

  /* ---------- click the front card to open it (no swipe, no drag) ---------- */
  stage.addEventListener('click', e => {
    const hit = hitCard(e.clientX, e.clientY);
    if (!hit || hit.ak >= 0.5) return;
    openCert(CERTS[hit.i % CERTS.length]);
  });
  stage.addEventListener('dragstart', e => e.preventDefault());

  /* ---------- buttons + keyboard ---------- */
  navBtns.forEach(btn => {
    btn.addEventListener('click', () => userMove(Number(btn.dataset.dir) || 1));
  });
  if (caseEl){
    caseEl.addEventListener('click', () => {
      const id = caseEl.dataset.case;
      if (id && typeof window.go === 'function') window.go(id);
    });
  }
  stage.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft'){ e.preventDefault(); userMove(-1); }
    else if (e.key === 'ArrowRight'){ e.preventDefault(); userMove(1); }
    else if (e.key === 'Enter' || e.key === ' '){
      e.preventDefault();
      openCert(CERTS[(((Math.round(pos) % total) + total) % total) % CERTS.length]);
    }
  });

  /* ---------- visibility: only spin while the section is on screen ---------- */
  if (window.IntersectionObserver){
    const io = new IntersectionObserver(entries => {
      inView = entries.some(en => en.isIntersecting && en.intersectionRatio >= 0.3);
      if (inView) scheduleAuto(IDLE_RESUME);
      else cancelAuto();
    }, { threshold: [0, 0.3, 0.6] });
    io.observe(stage);
  } else {
    inView = true;
    scheduleAuto(600);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAuto();
    else scheduleAuto(IDLE_RESUME);
  });

  /* ---------- start ---------- */
  measure();
  pos = 0;
  render(pos);
  updateCaption();
}
