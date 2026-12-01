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

  // ---- About ID badge: the card swings and the lace bends behind it ----
  // The card is a spring-damper pinned to the top of the lace; the lace is a
  // ribbon whose own angle lags the card, so it bows and whips instead of
  // moving like a stiff stick.
  function initAboutBadgeTilt(){
    const host = document.querySelector('.about-panel__main');
    const wrap = host && host.querySelector('.about-id');
    const card = wrap && wrap.querySelector('.about-id__card');
    const lace = wrap && wrap.querySelector('.about-id__lace-band');
    if(!host || !wrap || !card || wrap.dataset.tilt) return;
    wrap.dataset.tilt = 'true';

    const fine = window.matchMedia('(hover:hover) and (pointer:fine)');
    const reduce = window.matchMedia('(prefers-reduced-motion:reduce)');
    if(reduce.matches) return;

    const REST = -4;        // resting swing, degrees
    const STIFF = 24;       // spring pull on the card
    const DAMP = 5.4;       // card damping
    const LACE_STIFF = 9;   // soft spring: the lace trails well behind the card
    const LACE_DAMP = 2.4;  // light damping: it keeps bowing after the card stops
    const LIMIT = 12;       // hard stop so it never flies past the panel edge
    let swing = REST, swingV = 0, swingTarget = REST;
    let laceAngle = REST, laceV = 0;
    let depth = 0, depthV = 0, depthTarget = 0;
    let hovering = false, raf = null, lastT = 0, lastX = null;
    let laceLen = 110;
    const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

    function readLaceLen(){
      const v = parseFloat(getComputedStyle(wrap).getPropertyValue('--lace'));
      laceLen = isFinite(v) && v > 0 ? v : 110;
    }

    // The ribbon runs from the fixed anchor at (60,0) into the clip. It leaves
    // the anchor straight down and arrives square to the card's top edge, then
    // continues a little further so the end is hidden behind the card — no seam
    // where the lace meets the badge. The lag only bulges the middle of the
    // curve, which is what gives it the soft, trailing feel.
    function drawLace(angle, lag){
      if(!lace) return;
      const L = laceLen;
      const tuck = 16;                        // hidden under the card
      const total = L + tuck;
      const ra = angle * Math.PI / 180, rl = lag * Math.PI / 180;
      // CSS rotate(θ) sends a point below the pivot to x = -sin(θ), so the
      // ribbon must travel the same way the card does.
      const ex = 60 - total * Math.sin(ra), ey = total * Math.cos(ra);
      const t2 = total * 0.42;                // tangent length at the clip
      const bow = clamp((rl - ra) * 0.12, -0.2, 0.2) * L;
      const c1x = 60 - bow * 0.6, c1y = L * 0.42;
      const c2x = ex + t2 * Math.sin(ra) - bow * 0.4, c2y = ey - t2 * Math.cos(ra);
      lace.setAttribute('d', 'M60 0 C' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ', ' +
        c2x.toFixed(1) + ' ' + c2y.toFixed(1) + ', ' + ex.toFixed(1) + ' ' + ey.toFixed(1));
    }

    function frame(now){
      const dt = lastT ? Math.min(0.034, (now - lastT) / 1000) : 1 / 60;
      lastT = now;
      if(!hovering){ swingTarget = REST; depthTarget = 0; }

      swingV += (STIFF * (swingTarget - swing) - DAMP * swingV) * dt;
      swing = clamp(swing + swingV * dt, -LIMIT, LIMIT);
      laceV += (LACE_STIFF * (swing - laceAngle) - LACE_DAMP * laceV) * dt;
      laceAngle += laceV * dt;
      depthV += (STIFF * (depthTarget - depth) - DAMP * depthV) * dt;
      depth = clamp(depth + depthV * dt, -LIMIT, LIMIT);

      card.style.setProperty('--swing', swing.toFixed(2) + 'deg');
      wrap.style.setProperty('--depth', depth.toFixed(2) + 'deg');
      drawLace(swing, laceAngle);

      const calm = Math.abs(swingV) < 0.06 && Math.abs(swing - swingTarget) < 0.06 &&
                   Math.abs(laceV) < 0.06 && Math.abs(laceAngle - swing) < 0.06 &&
                   Math.abs(depthV) < 0.06 && Math.abs(depth - depthTarget) < 0.06;
      if(calm){ raf = null; lastT = 0; return; }
      raf = requestAnimationFrame(frame);
    }

    function run(){ if(raf === null){ lastT = 0; raf = requestAnimationFrame(frame); } }

    function move(e){
      if(!fine.matches) return;
      hovering = true;
      const r = card.getBoundingClientRect();
      const nx = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -1, 1);
      swingTarget = REST + nx * 9;
      depthTarget = -nx * 9;
      if(lastX !== null){
        // pointer travel gives the card a push, so sweeping sets it swinging
        swingV += clamp((e.clientX - lastX) * 0.5, -9, 9);
      }
      lastX = e.clientX;
      run();
    }

    function leave(){ hovering = false; lastX = null; run(); }

    readLaceLen();
    drawLace(REST, REST);
    requestAnimationFrame(() => drawLace(REST, REST));
    window.addEventListener('resize', readLaceLen);
    host.addEventListener('mousemove', move);
    host.addEventListener('mouseleave', leave);
    window.addEventListener('blur', leave);
  }
  initAboutBadgeTilt();
  document.addEventListener('DOMContentLoaded', initAboutBadgeTilt);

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
