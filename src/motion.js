// Shared motion values for the portfolio.
// One set of timing and easing for all scroll entrances.
export const MOTION = {
  duration: 480,        // ms, within 300-600
  ease: 'cubic-bezier(0.22, 1, 0.36, 1)',
  stagger: 80,          // ms between siblings
  travel: 16,           // px max travel
};

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function initReveals() {
  if (prefersReducedMotion()) return; // CSS already shows everything at rest
  const els = document.querySelectorAll('[data-reveal]');
  if (!els.length || !('IntersectionObserver' in window)) {
    // No observer support: show everything.
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  els.forEach((el) => io.observe(el));
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initReveals);
} else {
  initReveals();
}