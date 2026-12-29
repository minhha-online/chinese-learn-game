// Is a drawn line the stroke that was asked for? Points are in stroke space (1024 wide, y up).
import { clamp } from './math';
import type { Pt } from './types';

/** n points spread evenly along a line, and the line's length. */
export function resample(pts: readonly Pt[], n: number): { pts: Pt[]; len: number } {
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = L[L.length - 1], out: Pt[] = [];
  let j = 1;
  for (let i = 0; i < n; i++) {
    const d = tot * i / (n - 1);
    while (j < pts.length - 1 && L[j] < d) j++;
    const a = pts[j - 1] || pts[0], b = pts[j] || pts[0], s = (L[j] || 0) - (L[j - 1] || 0), k = s ? clamp((d - L[j - 1]) / s, 0, 1) : 0;
    out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
  }
  return { pts: out, len: tot };
}

const gap = (p: Pt, q: Pt): number => Math.hypot(p[0] - q[0], p[1] - q[1]);

/** How far apart two lines run, on average. */
export function strokeGap(pts: readonly Pt[], median: readonly Pt[]): number {
  const a = resample(pts, 20).pts, b = resample(median, 20).pts;
  return a.reduce((n, p, i) => n + gap(p, b[i]) / 20, 0);
}

/** True when the drawn points follow the median: close, about as long, and heading the same way.
 *  Direction and length are read from a few points, so a shaky hand or finger is forgiven. */
export function strokeMatches(pts: readonly Pt[], median: readonly Pt[], ease = 1): boolean {
  if (resample(pts, 4).len < 30) return false;
  const a = resample(pts, 6).pts, b = resample(median, 6).pts, la = resample(a, 2).len, lb = resample(b, 2).len, short = lb < 260;
  let dir = 0;
  for (let i = 1; i < 6; i++) {
    const u = [a[i][0] - a[i - 1][0], a[i][1] - a[i - 1][1]], v = [b[i][0] - b[i - 1][0], b[i][1] - b[i - 1][1]];
    dir += (u[0] * v[0] + u[1] * v[1]) / ((Math.hypot(...u) * Math.hypot(...v)) || 1) / 5;
  }
  const ratio = la / lb;
  return strokeGap(pts, median) < 145 * ease && dir > (short ? .3 : .45) && gap(a[0], b[0]) < 210 * ease && gap(a[5], b[5]) < 230 * ease
    && ratio > (short ? .3 : .5) / ease && ratio < (short ? 3.2 : 1.8) * ease;
}

/** The current stroke, unless the drawing plainly sits on a later one. */
export function fitsCurrent(pts: readonly Pt[], medians: readonly Pt[][], cur: number, n: number, leniency: number): boolean {
  if (!strokeMatches(pts, medians[cur], leniency)) return false;
  const own = strokeGap(pts, medians[cur]);
  for (let i = cur + 1; i < n; i++) if (strokeMatches(pts, medians[i], leniency) && strokeGap(pts, medians[i]) < own * .5) return false;
  return true;
}
