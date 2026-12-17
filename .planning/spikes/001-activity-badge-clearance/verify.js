// Spike 001 verification: measure badge clearance at 360px and 393px widths
// Mirrors the canvas rendering logic in ashram.js buildMenu()

const G_W = 400;
const MX = 14;
const GRID_GAP = 8;
const GRID_COLS = 3;
const CARD_H = 86;

// Fonts matching ashram.js
const ICON_FONT = '20px "Geist", -apple-system, BlinkMacSystemFont, sans-serif';
const NAME_FONT = '14px "Geist", -apple-system, BlinkMacSystemFont, sans-serif';
const LABEL_FONT = '12px "Geist", -apple-system, BlinkMacSystemFont, sans-serif';

// Use Canvas for text measurement
const { createCanvas } = require('canvas');
const canvas = createCanvas(400, 340);
const ctx = canvas.getContext('2d');

function measureText(str, font) {
  ctx.font = font;
  return ctx.measureText(str).width;
}

function truncate(label, font, maxW) {
  let draw = label;
  if (measureText(label, font) > maxW) {
    draw = label.slice(0, -1) + '\u2026';
    while (measureText(draw, font) > maxW && draw.length > 1) {
      draw = draw.slice(0, -2) + '\u2026';
    }
  }
  return draw;
}

function checkClearance(viewportW, badgeText, label) {
  const cw = (viewportW - MX * 2 - GRID_GAP * (GRID_COLS - 1)) / GRID_COLS;
  const ch = CARD_H;

  // Badge: right-aligned at x+cw-8, y+14
  const badgeX = cw - 8;
  const badgeY = 14;
  const badgeW = badgeText ? measureText(badgeText, LABEL_FONT) : 0;
  const badgeH = 12; // xs font height approx

  // Icon: centered at x+cw/2, y+30
  const iconW = measureText('\u2726', ICON_FONT);
  const iconX = cw / 2 - iconW / 2;
  const iconY = 30 - 11; // xl font approx 22px tall, baseline at y+30
  const iconBottom = iconY + 22;

  // Name: centered at x+cw/2, y+h-26
  const nameDraw = truncate(label, NAME_FONT, cw - 12);
  const nameW = measureText(nameDraw, NAME_FONT);
  const nameX = cw / 2 - nameW / 2;
  const nameY = ch - 26 - 7; // baseline at y+h-26, sm font ~14px tall
  const nameBottom = nameY + 14;

  // Progress label: centered at y+h-16 (barY-6)
  const plabelW = measureText('100%', LABEL_FONT);
  const plabelX = cw / 2 - plabelW / 2;

  const results = [];

  if (badgeText) {
    // Badge extends left from right edge (right-aligned text)
    const badgeLeft = badgeX - badgeW;
    const badgeRight = badgeX;
    const badgeTop = badgeY;
    const badgeBottom = badgeY + badgeH;

    // Badge vs Icon
    const hOverlapIcon = badgeLeft < iconX + iconW && badgeRight > iconX;
    const vOverlapIcon = badgeBottom > iconY - 2 && badgeTop < iconBottom + 2;
    results.push({
      check: 'Badge vs Icon',
      ok: !(hOverlapIcon && vOverlapIcon),
      detail: hOverlapIcon && vOverlapIcon ? 'OVERLAP' : 'Clear'
    });

    // Badge vs Name
    const hOverlapName = badgeLeft < nameX + nameW && badgeRight > nameX;
    const vOverlapName = badgeBottom > nameY - 2 && badgeTop < nameBottom + 2;
    results.push({
      check: 'Badge vs Name',
      ok: !(hOverlapName && vOverlapName),
      detail: hOverlapName && vOverlapName ? 'OVERLAP' : 'Clear'
    });

    // Badge vs Progress Label
    const hOverlapPlabel = badgeLeft < cw / 2 + plabelW / 2 && badgeRight > cw / 2 - plabelW / 2;
    const vOverlapPlabel = badgeBottom > ch - 16 - 6 && badgeTop < ch - 16 + 6;
    results.push({
      check: 'Badge vs Progress Label',
      ok: !(hOverlapPlabel && vOverlapPlabel),
      detail: hOverlapPlabel && vOverlapPlabel ? 'OVERLAP' : 'Clear'
    });

    // Badge vs Progress Bar (vertical)
    const vOverlapBar = badgeBottom > ch - 10 && badgeTop < ch - 10 + 4;
    const hOverlapBar = badgeLeft < 10 + (cw - 20) && badgeRight > 10;
    results.push({
      check: 'Badge vs Progress Bar',
      ok: !(hOverlapBar && vOverlapBar),
      detail: hOverlapBar && vOverlapBar ? 'OVERLAP' : 'Clear'
    });
  }

  return { cw, results };
}

console.log('=== Spike 001: Activity Badge Clearance ===\n');

const testCases = [
  { w: 360, badge: 'Lv.99', label: 'Journeys' },
  { w: 360, badge: '99:59', label: 'Journeys' },
  { w: 360, badge: '✓', label: 'Journeys' },
  { w: 360, badge: 'Lv.99', label: 'Alchemy' },
  { w: 393, badge: 'Lv.99', label: 'Journeys' },
  { w: 393, badge: '99:59', label: 'Journeys' },
  { w: 393, badge: '✓', label: 'Journeys' },
];

let anyFail = false;

for (const tc of testCases) {
  const result = checkClearance(tc.w, tc.badge, tc.label);
  console.log(`Viewport ${tc.w}px (card width: ${result.cw.toFixed(1)}px), Badge: "${tc.badge}", Label: "${tc.label}"`);
  for (const r of result.results) {
    const status = r.ok ? '  OK ' : '  FAIL';
    console.log(`    ${status} ${r.check} — ${r.detail}`);
    if (!r.ok) anyFail = true;
  }
  console.log('');
}

console.log(anyFail ? '\n⚠ Some clearances FAIL at narrow widths — badge redesign needed.' : '\n✓ All clearances pass.');
