import createTechText from './tech-text.js?v=2';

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
  align: 'left',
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
  sweep: true,
  speed: 0.9,
  intro: 'none',
  introDuration: 2,
  guides: false,
  ariaHidden: true
};

const nodes = Array.from(document.querySelectorAll('[data-tech-line]'));

nodes.forEach((node, i) => {
  if (!node.textContent.trim()) return;
  node.textContent = '';
  const entry = LINES[i] ?? { text: `LINE ${i + 1}`, highlight: '' };
  createTechText(node, { ...PROPS, text: entry.text, highlight: entry.highlight });
});
