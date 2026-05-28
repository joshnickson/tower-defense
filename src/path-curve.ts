import config from "./config";
import { gridOffset, cellCenter } from "./grid";

const SAMPLES_PER_SEGMENT = 20;

function quadBezier(
  t: number,
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  p2: { x: number; y: number }
): { x: number; y: number } {
  const mt = 1 - t;
  return {
    x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
    y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
  };
}

export interface PathPolyline {
  points: { x: number; y: number }[];
  cumDist: number[];
  totalLength: number;
}

// Builds a dense polyline that mirrors exactly what tracePath draws:
//   moveTo wps[0]
//   for i=1..n-2: quadraticCurveTo(wps[i], mid(wps[i], wps[i+1]))
//   lineTo wps[n-1]
export function buildPathPolyline(canvasWidth: number, canvasHeight: number): PathPolyline {
  const { x: ox, y: oy } = gridOffset(canvasWidth, canvasHeight);
  const wps = config.path.waypoints.map(([col, row]) => cellCenter(col, row, ox, oy));
  const n = wps.length;

  const points: { x: number; y: number }[] = [wps[0]!];

  if (n >= 3) {
    for (let i = 1; i < n - 1; i++) {
      // Start of this bezier: pts[0] on first segment, midpoint otherwise
      const p0 = i === 1
        ? wps[0]!
        : { x: (wps[i - 1]!.x + wps[i]!.x) / 2, y: (wps[i - 1]!.y + wps[i]!.y) / 2 };
      const p1 = wps[i]!;
      const p2 = { x: (wps[i]!.x + wps[i + 1]!.x) / 2, y: (wps[i]!.y + wps[i + 1]!.y) / 2 };

      for (let s = 1; s <= SAMPLES_PER_SEGMENT; s++) {
        points.push(quadBezier(s / SAMPLES_PER_SEGMENT, p0, p1, p2));
      }
    }
    // Final lineTo: mid(wps[n-2], wps[n-1]) → wps[n-1]
    const lastMid = { x: (wps[n - 2]!.x + wps[n - 1]!.x) / 2, y: (wps[n - 2]!.y + wps[n - 1]!.y) / 2 };
    for (let s = 1; s <= SAMPLES_PER_SEGMENT; s++) {
      const t = s / SAMPLES_PER_SEGMENT;
      points.push({
        x: lastMid.x + (wps[n - 1]!.x - lastMid.x) * t,
        y: lastMid.y + (wps[n - 1]!.y - lastMid.y) * t,
      });
    }
  } else if (n === 2) {
    for (let s = 1; s <= SAMPLES_PER_SEGMENT; s++) {
      const t = s / SAMPLES_PER_SEGMENT;
      points.push({
        x: wps[0]!.x + (wps[1]!.x - wps[0]!.x) * t,
        y: wps[0]!.y + (wps[1]!.y - wps[0]!.y) * t,
      });
    }
  }

  const cumDist: number[] = [0];
  for (let i = 1; i < points.length; i++) {
    const dx = points[i]!.x - points[i - 1]!.x;
    const dy = points[i]!.y - points[i - 1]!.y;
    cumDist.push(cumDist[i - 1]! + Math.hypot(dx, dy));
  }

  return { points, cumDist, totalLength: cumDist[cumDist.length - 1]! };
}

export function positionAtDistance(poly: PathPolyline, dist: number): { x: number; y: number } {
  const d = Math.max(0, Math.min(dist, poly.totalLength));
  let lo = 0, hi = poly.cumDist.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (poly.cumDist[mid]! <= d) lo = mid; else hi = mid;
  }
  const segLen = poly.cumDist[hi]! - poly.cumDist[lo]!;
  if (segLen === 0) return poly.points[lo]!;
  const t = (d - poly.cumDist[lo]!) / segLen;
  return {
    x: poly.points[lo]!.x + (poly.points[hi]!.x - poly.points[lo]!.x) * t,
    y: poly.points[lo]!.y + (poly.points[hi]!.y - poly.points[lo]!.y) * t,
  };
}
