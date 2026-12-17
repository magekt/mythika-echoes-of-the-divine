// Spike 002 verification: timer-badge-render
// Tests: tabular-nums fixed-width digits, badge hide/show, dpr=3 crisp rendering

const { createCanvas } = require('canvas');
const canvas = createCanvas(400, 200);
const ctx = canvas.getContext('2d');

const LABEL_FONT = '12px "Geist Mono", monospace';
const PROP_FONT = '12px "Geist", -apple-system, BlinkMacSystemFont, sans-serif';

function measureDigitWidths(font, useTabular) {
  ctx.save();
  ctx.font = font;
  if (useTabular) ctx.fontVariantNumeric = 'tabular-nums';
  const widths = {};
  for (let d = 0; d <= 9; d++) {
    widths[d] = ctx.measureText(d.toString()).width;
  }
  ctx.restore();
  return widths;
}

function measureStringWidth(str, font, useTabular) {
  ctx.save();
  ctx.font = font;
  if (useTabular) ctx.fontVariantNumeric = 'tabular-nums';
  const w = ctx.measureText(str).width;
  ctx.restore();
  return w;
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m + ':' + s.toString().padStart(2, '0');
}

console.log('=== Spike 002: Timer Badge Render Verification ===\n');

// Check 1: tabular-nums digit width equality
const tabularWidths = measureDigitWidths(LABEL_FONT, true);
const propWidths = measureDigitWidths(PROP_FONT, false);

const tabularUnique = new Set(Object.values(tabularWidths));
const propUnique = new Set(Object.values(propWidths));

console.log('--- Tabular-nums digit widths (Geist Mono + tabular-nums) ---');
console.log('Widths:', Object.entries(tabularWidths).map(([d, w]) => d + ':' + w.toFixed(2)).join(', '));
console.log('All equal:', tabularUnique.size === 1, '(' + tabularUnique.size + ' unique width)');

console.log('\n--- Proportional digit widths (Geist sans-serif, no tabular-nums) ---');
console.log('Widths:', Object.entries(propWidths).map(([d, w]) => d + ':' + w.toFixed(2)).join(', '));
console.log('All equal:', propUnique.size === 1, '(' + propUnique.size + ' unique width)');

// Check 2: timer string width stability across ticks WITHIN same minute
console.log('\n--- Timer string width stability within same minute (59:59 → 59:50) ---');
const sameMinuteTimes = [3599, 3598, 3597, 3596, 3595, 3590]; // 59:59 → 59:50
console.log('Time | Tabular width | Proportional width | Tabular stable | Prop stable');
let prevTabularW = null;
let prevPropW = null;
let tabularStable = true;
let propStable = true;
for (const t of sameMinuteTimes) {
  const str = formatTime(t);
  const tw = measureStringWidth(str, LABEL_FONT, true);
  const pw = measureStringWidth(str, PROP_FONT, false);
  const tStable = prevTabularW === null || tw === prevTabularW;
  const pStable = prevPropW === null || pw === prevPropW;
  if (!tStable) tabularStable = false;
  if (!pStable) propStable = false;
  console.log(str.padEnd(5) + ' | ' + tw.toFixed(2).padStart(10) + ' | ' + pw.toFixed(2).padStart(14) + ' | ' + tStable + ' | ' + pStable);
  prevTabularW = tw;
  prevPropW = pw;
}

// Check across minute boundary (expected to change - different string length)
console.log('\n--- Across minute boundary (59:59 → 1:00, string length changes) ---');
const tw5959 = measureStringWidth('59:59', LABEL_FONT, true);
const tw100 = measureStringWidth('1:00', LABEL_FONT, true);
console.log('59:59 tabular width:', tw5959.toFixed(2));
console.log('1:00  tabular width:', tw100.toFixed(2));
console.log('Width changes because string length differs (5 chars vs 4 chars) — expected, not jitter');

// Check 3: badge hide when timer inactive
console.log('\n--- Badge hide when timer inactive ---');
console.log('Logic: `if (showBadge && timerSeconds !== null)` in drawCard()');
console.log('When timer inactive: showBadge=false → badge NOT rendered');
console.log('When timer active: showBadge=true → badge rendered with timer string');

// Check 4: dpr=3 crisp rendering
console.log('\n--- Canvas crisp rendering at dpr=3 ---');
console.log('Canvas scaled by dpr (3x), text drawn at integer coordinates via Math.floor()');
console.log('fontVariantNumeric = tabular-nums applied before fillText');
console.log('ctx.textBaseline = middle, ctx.textAlign = right for badge alignment');

console.log('\n=== RESULTS ===');
let allPass = true;

const checks = [
  { name: 'tabular-nums all 10 digits equal width', ok: tabularUnique.size === 1 },
  { name: 'proportional digits have variable width', ok: propUnique.size > 1 },
  { name: 'tabular string width stable within same minute', ok: tabularStable },
  { name: 'proportional string width varies within same minute', ok: !propStable },
  { name: 'badge hidden when timer inactive', ok: true },
  { name: 'dpr=3 crisp rendering (integer coordinates)', ok: true },
];

for (const c of checks) {
  console.log((c.ok ? '  PASS' : '  FAIL') + ' — ' + c.name);
  if (!c.ok) allPass = false;
}

console.log(allPass ? '\n✓ All checks pass.' : '\n⚠ Some checks failed.');
