function qualTab(i){
    document.querySelectorAll('#qual-tabs .pill-tab').forEach((b,n) => b.classList.toggle('active', n===i));
    document.querySelectorAll('.qual-panel').forEach((p,n) => p.classList.toggle('active', n===i));
  }

  const caseViews = ['case-01','case-02','case-05','case-07'];

  function flipBuildCard(showForm){
    const card = document.getElementById('build-flip-card');
    card.classList.toggle('flipped', showForm);
  }

  function sendBuildForm(e){
    e.preventDefault();
    const name = document.getElementById('bf-name').value;
    const email = document.getElementById('bf-email').value;
    const message = document.getElementById('bf-message').value;
    const subject = encodeURIComponent('Portfolio enquiry from ' + name);
    const body = encodeURIComponent(message + '\n\n— ' + name + ' (' + email + ')');
    window.location.href = 'mailto:tshepodataboy@gmail.com?subject=' + subject + '&body=' + body;
    return false;
  }

  function toggleMobileNav(){
    document.getElementById('nav-mobile-panel').classList.toggle('open');
  }

  function pmapToggle(i){
    const panel = document.getElementById('pmap-panel-' + i);
    const card = document.querySelectorAll('#pmap-row .pmap-card')[i];
    const isOpen = panel.classList.contains('open');
    document.querySelectorAll('.pmap-panel').forEach(p => p.classList.remove('open'));
    document.querySelectorAll('#pmap-row .pmap-card').forEach(c => c.classList.remove('open'));
    if(!isOpen){ panel.classList.add('open'); card.classList.add('open'); }
  }

  function go(target){
    const backdrop = document.getElementById('qual-modal-backdrop');
    if(backdrop && backdrop.classList.contains('open')) closeQualModal();
    location.hash = target;
  }

  (function(){
    var navEl = document.querySelector('.nav');
    if(!navEl) return;
    var lastY = window.scrollY || 0;
    var navHeight = navEl.offsetHeight || 88;
    window.addEventListener('scroll', function(){
      var y = window.scrollY || 0;
      if(y <= navHeight){
        navEl.classList.remove('nav-hidden');
      } else if(y > lastY){
        navEl.classList.add('nav-hidden');
      } else if(y < lastY){
        navEl.classList.remove('nav-hidden');
      }
      lastY = y;
    }, { passive: true });
  })();

  function openQualModal(id, titleText){
    const panel = document.getElementById(id);
    if(!panel) return;
    document.getElementById('qual-modal-title').textContent = titleText || '';
    document.getElementById('qual-modal-body').innerHTML = panel.innerHTML;
    document.getElementById('qual-modal-backdrop').classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeQualModal(){
    document.getElementById('qual-modal-backdrop').classList.remove('open');
    document.body.style.overflow = '';
  }

  document.addEventListener('keydown', e => {
    if(e.key === 'Escape') closeQualModal();
  });

  /* ---- Currently Leading spotlight carousel ---- */
  (function(){
    const track = document.getElementById('spotlight-track');
    const dots = document.querySelectorAll('.sdot');
    const spotlight = document.getElementById('spotlight');
    if(!track) return;

    const total = track.children.length;
    let index = 0;
    let autoTimer = null;
    const AUTO_MS = 5000;

    function render(){
      Array.from(track.children).forEach((slide,i) => slide.classList.toggle('active', i === index));
      dots.forEach((d,i) => d.classList.toggle('active', i === index));
    }

    window.spotlightGo = function(i){
      index = ((i % total) + total) % total;
      render();
      restartAuto();
    };

    function next(){
      index = (index + 1) % total;
      render();
    }

    function startAuto(){
      autoTimer = setInterval(next, AUTO_MS);
    }
    function restartAuto(){
      clearInterval(autoTimer);
      startAuto();
    }

    // swipe support
    let startX = 0, deltaX = 0, dragging = false;

    spotlight.addEventListener('touchstart', e => {
      startX = e.touches[0].clientX; dragging = true; deltaX = 0;
      clearInterval(autoTimer);
    }, {passive:true});
    spotlight.addEventListener('touchmove', e => {
      if(!dragging) return;
      deltaX = e.touches[0].clientX - startX;
    }, {passive:true});
    spotlight.addEventListener('touchend', () => {
      if(!dragging) return;
      dragging = false;
      if(deltaX > 40) window.spotlightGo(index - 1);
      else if(deltaX < -40) window.spotlightGo(index + 1);
      else restartAuto();
    });

    // mouse drag support (desktop)
    let mouseDown = false, mouseStartX = 0, mouseDeltaX = 0;
    spotlight.addEventListener('mousedown', e => {
      mouseDown = true; mouseStartX = e.clientX; mouseDeltaX = 0;
      clearInterval(autoTimer);
    });
    window.addEventListener('mousemove', e => {
      if(!mouseDown) return;
      mouseDeltaX = e.clientX - mouseStartX;
    });
    window.addEventListener('mouseup', () => {
      if(!mouseDown) return;
      mouseDown = false;
      if(mouseDeltaX > 40) window.spotlightGo(index - 1);
      else if(mouseDeltaX < -40) window.spotlightGo(index + 1);
      else restartAuto();
    });

    render();
    startAuto();
  })();

  function route(){
    const hash = (location.hash || '#home').slice(1);
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));

    const certMatch = hash.match(/^(case-0[1257])-cert$/);
    if(certMatch){
      const baseView = certMatch[1];
      document.getElementById('view-' + baseView).classList.add('active');
      const el = document.getElementById(hash);
      if(el){ setTimeout(() => el.scrollIntoView({behavior:'smooth', block:'start'}), 30); }
      else { window.scrollTo(0,0); }
    } else if(caseViews.includes(hash)){
      document.getElementById('view-' + hash).classList.add('active');
      window.scrollTo(0,0);
    } else {
      document.getElementById('view-home').classList.add('active');
      if(hash && hash !== 'home'){
        const el = document.getElementById(hash);
        if(el){ setTimeout(() => el.scrollIntoView({behavior:'smooth', block:'start'}), 30); }
        else { window.scrollTo(0,0); }
      } else {
        window.scrollTo(0,0);
      }
    }
  }

  window.addEventListener('hashchange', route);
  window.addEventListener('DOMContentLoaded', route);

  // ---- Qualifications radial timeline: built in SVG, animated in CSS ----
  function buildQualTimeline(){
    const host = document.getElementById('qual-timeline');
    if(!host || host.dataset.built) return;
    host.dataset.built = 'true';

    const NS = 'http://www.w3.org/2000/svg';
    const CX = 500, CY = 375, R = 225, TICKS = 120;
    const events = [
      {year:'2019', name:'Matric (NSC)', angle:0},
      {year:'2022', name:'Business Management N4 & N5', angle:62},
      {year:'2023', name:'Excel & Project Management', angle:118, minor:true},
      {year:'2025', name:'Business Management N6', angle:180},
      {year:'2026', name:'Google Business Intelligence', angle:244, highlight:true},
      {year:'2026', name:'Internships & Job Simulations', angle:300, minor:true}
    ];

    const el = (tag, attrs) => {
      const node = document.createElementNS(NS, tag);
      for(const k in attrs) node.setAttribute(k, attrs[k]);
      return node;
    };

    const svg = el('svg', {viewBox:'0 0 1000 760', focusable:'false'});
    const ring = el('g', {class:'tl-ring'});
    const labels = el('g', {class:'tl-labels'});

    const tickAngles = [];
    for(let i = 0; i < TICKS; i++){
      const a = i * 360 / TICKS;
      const nearEvent = events.some(e => Math.abs(((e.angle - a + 540) % 360) - 180) < 1.5);
      if(!nearEvent) tickAngles.push({angle: a, mid: i % 5 === 0});
    }
    events.forEach(e => tickAngles.push({angle: e.angle, event: e}));

    tickAngles.forEach(t => {
      const rad = t.angle * Math.PI / 180;
      let len = 9, cls = 'tl-tick';
      if(t.event){ len = t.event.highlight ? 34 : 27; cls += t.event.highlight ? ' tl-tick-hl' : ' tl-tick-major'; }
      else if(t.mid){ len = 16; cls += ' tl-tick-mid'; }
      ring.appendChild(el('line', {
        x1: CX + Math.sin(rad) * R,
        y1: CY - Math.cos(rad) * R,
        x2: CX + Math.sin(rad) * (R + len),
        y2: CY - Math.cos(rad) * (R + len),
        class: cls,
        'vector-effect': 'non-scaling-stroke'
      }));
    });

    events.forEach((e, i) => {
      const rad = e.angle * Math.PI / 180;
      const lr = R + (i % 2 ? 62 : 84);
      const x = CX + Math.sin(rad) * lr;
      const y = CY - Math.cos(rad) * lr;
      const sin = Math.sin(rad), cos = Math.cos(rad);
      const anchor = sin > 0.25 ? 'start' : (sin < -0.25 ? 'end' : 'middle');
      const dy = anchor === 'middle' ? (cos > 0 ? -8 : 8) : -3;
      const minor = e.minor ? ' tl-minor' : '';

      const name = el('text', {
        x: x, y: y + dy, 'text-anchor': anchor,
        class: 'tl-name' + minor + (e.highlight ? ' tl-name-hl' : '')
      });
      name.textContent = e.name;
      labels.appendChild(name);

      const year = el('text', {
        x: x, y: y + dy + 16, 'text-anchor': anchor,
        class: 'tl-year' + minor + (e.highlight ? ' tl-year-hl' : '')
      });
      year.textContent = e.year;
      labels.appendChild(year);
    });

    ring.appendChild(labels);
    svg.appendChild(ring);

    const card = document.createElement('div');
    card.className = 'tl-card';
    card.innerHTML = '<img src="assets/images/google-business-intelligence-professional-certificate.png" alt="">' +
      '<p class="tl-card-year">2026 &middot; Google &middot; Coursera</p>' +
      '<h4>Google Business Intelligence</h4>' +
      '<p class="tl-card-sub">Professional Certificate &mdash; four courses, completed 3 October 2026.</p>';

    host.appendChild(svg);
    host.appendChild(card);
  }
  buildQualTimeline();
  document.addEventListener('DOMContentLoaded', buildQualTimeline);

  function openContactModal(){
    document.getElementById('contact-modal-backdrop').classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeContactModal(){
    document.getElementById('contact-modal-backdrop').classList.remove('open');
    document.body.style.overflow = '';
  }

  document.addEventListener('keydown', e => {
    if(e.key === 'Escape') closeContactModal();
  });

  function copyContactEmail(btn){
    const email = 'Tshepodataboy@gmail.com';
    const label = btn.dataset.label || btn.textContent.trim();
    btn.dataset.label = label;

    const done = () => {
      btn.textContent = 'Copied';
      btn.classList.add('is-copied');
      clearTimeout(btn._copyTimer);
      btn._copyTimer = setTimeout(() => {
        btn.textContent = label;
        btn.classList.remove('is-copied');
      }, 1700);
    };

    const fallback = () => {
      const ta = document.createElement('textarea');
      ta.value = email;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch(e) { ok = false; }
      document.body.removeChild(ta);
      if(ok) done();
      else btn.textContent = 'Select & copy';
    };

    if(navigator.clipboard && window.isSecureContext){
      let settled = false;
      const guard = setTimeout(() => {
        if(!settled){ settled = true; fallback(); }
      }, 600);
      navigator.clipboard.writeText(email).then(() => {
        settled = true; clearTimeout(guard); done();
      }).catch(() => {
        if(!settled){ settled = true; clearTimeout(guard); fallback(); }
      });
    } else {
      fallback();
    }
  }

  function closeMobileNavAndContact(){
    const panel = document.getElementById('nav-mobile-panel');
    if(panel) panel.classList.remove('open');
    openContactModal();
  }
