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

  // ---- About ID badge: tilts toward the pointer while hovered ----
  function initAboutBadgeTilt(){
    const host = document.querySelector('.about-panel__main');
    const card = host && host.querySelector('.about-id');
    if(!host || !card || card.dataset.tilt) return;
    card.dataset.tilt = 'true';

    const fine = window.matchMedia('(hover:hover) and (pointer:fine)');
    const reduce = window.matchMedia('(prefers-reduced-motion:reduce)');
    const MAX = 13;
    const clamp = v => Math.max(-1, Math.min(1, v));

    function tilt(e){
      if(!fine.matches || reduce.matches) return;
      const r = card.getBoundingClientRect();
      const x = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2));
      const y = clamp((e.clientY - (r.top + r.height / 2)) / (r.height / 2));
      card.style.setProperty('--ry', (-x * MAX).toFixed(2) + 'deg');
      card.style.setProperty('--rx', (y * MAX).toFixed(2) + 'deg');
      card.classList.add('is-tilting');
    }

    function reset(){
      card.classList.remove('is-tilting');
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    }

    host.addEventListener('mousemove', tilt);
    host.addEventListener('mouseleave', reset);
    window.addEventListener('blur', reset);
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
