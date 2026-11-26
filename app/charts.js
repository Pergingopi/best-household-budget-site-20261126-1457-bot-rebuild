// HearthLedger charts: pure SVG string builders, no DOM, no network.
// The donut is drawn with stroked circles: each segment is a dash of the
// circumference, so the math stays simple and exact.

import { formatUSD } from './budget.js';

// Clamp a percentage into the 0–100 range a bar width can use.
function clampPercent(value) {
  return Math.min(100, Math.max(0, value));
}

// The stroked-circle dashes of the donut, one per segment. `offset` tracks
// how far around the ring the segments drawn so far already reach.
function donutRings(segments, radius, circumference, centre) {
  let offset = 0;
  return segments
    .map((s) => {
      const length = (s.percent / 100) * circumference;
      const dash = `${length.toFixed(2)} ${(circumference - length).toFixed(2)}`;
      const shift = (-offset).toFixed(2);
      offset += length;
      return `<circle cx="${centre}" cy="${centre}" r="${radius}" fill="none" stroke="${s.color}" stroke-width="34" stroke-dasharray="${dash}" stroke-dashoffset="${shift}" />`;
    })
    .join('\n    ');
}

// The legend under the donut: one line per segment with its dollar amount.
function donutLegend(segments) {
  return segments
    .map(
      (s) => `<li><span class="swatch" style="background:${s.color}"></span>${s.label} — ${formatUSD(s.value)} (${s.percent.toFixed(1)}%)</li>`,
    )
    .join('\n      ');
}

// The total in the middle of the donut.
function donutCentre(total, centre) {
  return `<text x="${centre}" y="${centre - 6}" text-anchor="middle" class="donut-total">${formatUSD(total)}</text>
    <text x="${centre}" y="${centre + 18}" text-anchor="middle" class="donut-label">planned / month</text>`;
}

// A donut chart for the needs / wants / savings split.
// segments: [{ key, label, color, value, percent, start, end }]
export function donutSVG(segments, size = 220) {
  const radius = 80;
  const centre = size / 2;
  const circumference = 2 * Math.PI * radius;
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  return `<div class="donut-wrap">
  <svg class="donut" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Budget split donut chart">
    <circle cx="${centre}" cy="${centre}" r="${radius}" fill="none" stroke="#eee" stroke-width="34" />
    ${donutRings(segments, radius, circumference, centre)}
    ${donutCentre(total, centre)}
  </svg>
  <ul class="legend">${donutLegend(segments)}</ul>
</div>`;
}

// A horizontal bar comparing one bucket's actual share with its 50/30/20 target.
export function ruleBarHTML(key, label, actualPct, targetPct, actualUSD, targetUSD, status) {
  const width = clampPercent(actualPct);
  const marker = clampPercent(targetPct);
  return `<div class="rule-bar" data-group="${key}">
  <div class="rule-head"><span>${label}</span><span class="rule-numbers"><strong>${actualPct.toFixed(1)}%</strong> of income · target ${targetPct}% (${formatUSD(targetUSD)})</span></div>
  <div class="bar-track"><div class="bar-fill" style="width:${width.toFixed(1)}%"></div><div class="bar-target" style="left:${marker}%"></div></div>
  <p class="rule-status">${formatUSD(actualUSD)} planned — <span data-status="${status}">${status}</span> (target line at ${targetPct}%)</p>
</div>`;
}
