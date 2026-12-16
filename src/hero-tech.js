import createTechText from './tech-text.js?v=8';

// Each line renders through its own TechText canvas so the three-line
// headline keeps its shape while every letter stays interactive.
const LINES = [
  { text: 'TURNING BUSINESS DATA', highlight: '' },
  { text: 'INTO \u2735 ACTIONABLE', highlight: '\u2735 Actionable' },
  { text: 'SOLUTIONS', highlight: '' }
];

const PROPS = {
  fontFamily: 'Archivo, sans-serif',
  fontWeight: 800,
  fontSize: 150,
  letterSpacing: -0.02,
  align: window.matchMedia?.('(max-width: 820px)').matches ? 'center' : 'left',
  color: '#111111',
  accentColor: '#E8432F',
  reach: 170,
  softness: 0.65,
  dashLength: 4,
  dashGap: 2,
  strokeWidth: 1.3,
  lineStyle: 'dashed',
  reveal: 'letter',
  specks: 12,
  selection: true,
  labels: true,
  draggable: true,
  bounce: 0.35,
  clickKick: true,
  sweep: false,
  speed: 1,
  intro: 'none',
  introDuration: 2,
  guides: false,
  ariaHidden: true
};

const nodes = Array.from(document.querySelectorAll('[data-tech-line]'));

// Keep a reference to every mounted instance so a single sweep can travel
// across the lines in reading order instead of sweeping each line at once.
const instances = nodes.map((node, i) => {
  if (!node.textContent.trim()) return null;
  const entry = LINES[i] ?? { text: `LINE ${i + 1}`, highlight: '' };
  const api = createTechText(node, { ...PROPS, text: entry.text, highlight: entry.highlight });
  return { node, api };
}).filter(Boolean);

// Center the headline on small screens so it lines up with the portrait.
const narrowQuery = window.matchMedia?.('(max-width: 820px)');
narrowQuery?.addEventListener?.('change', () => {
  const next = { align: narrowQuery.matches ? 'center' : 'left' };
  instances.forEach(inst => inst.api.update(next));
});

// One continuous sweep: line 1 left->right, then line 2, then line 3, then
// back to line 1. Each instance only animates while it is the active line.
const SWEEP_LINES_PER_SECOND = 0.15;
let clock = 0;
let last = performance.now();
let activeIndex = -1;

function step(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
  last = now;
  clock += dt * SWEEP_LINES_PER_SECOND;

  const total = instances.length;
  const pos = ((clock % total) + total) % total;
  const lineIndex = Math.floor(pos);
  const frac = pos - lineIndex;

  instances.forEach((inst, i) => {
    if (i !== lineIndex) {
      // deactivate the others so their frames fade out
      if (i === activeIndex) {
        const leave = new PointerEvent('pointerleave', { bubbles: false, pointerType: 'mouse' });
        inst.node.dispatchEvent(leave);
      }
      return;
    }
    const rect = inst.node.getBoundingClientRect();
    if (rect.width < 4 || rect.height < 4) return;
    const x = rect.left + rect.width * (0.05 + 0.90 * frac);
    const y = rect.top + rect.height * 0.5;
    const move = new PointerEvent('pointermove', {
      clientX: x,
      clientY: y,
      bubbles: false,
      pointerType: 'mouse'
    });
    inst.node.dispatchEvent(move);
  });

  activeIndex = lineIndex;
  requestAnimationFrame(step);
}

if (instances.length) {
  last = performance.now();
  requestAnimationFrame(step);
}
