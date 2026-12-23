// A bike seen from above. It is painted once for every colour and then copied, because there are many of them.
import { css } from "./light.js";

export const LEAN = 0.38; // in a rack the bikes stand at an angle, so that they roll in from the street
const FINE = 2; // painted at twice the size, so that a turned copy stays sharp

/** The front wheel is at the top. With a rider when somebody sits on it. L is the length of the bike. */
function paint(g, L, w, rider) {
  const line = (x, y, u, v) => { g.beginPath(); g.moveTo(x * L, y * L); g.lineTo(u * L, v * L); g.stroke(); };
  g.lineCap = "round"; g.lineJoin = "round";
  g.strokeStyle = w.frame; g.lineWidth = L * 0.07; line(0, 0.04, 0, 0.96);
  g.fillStyle = w.frame; g.beginPath(); g.roundRect(-0.095 * L, 0.1 * L, 0.19 * L, 0.13 * L, 0.03 * L); g.fill(); // basket
  g.strokeStyle = w.dark; g.lineWidth = L * 0.07; line(0, 0.04, 0, 0.055); line(0, 0.945, 0, 0.96); // tyres
  g.lineWidth = L * 0.045; g.beginPath(); g.moveTo(-0.185 * L, 0.46 * L); g.quadraticCurveTo(-0.185 * L, 0.31 * L, -0.083 * L, 0.31 * L); g.lineTo(0.083 * L, 0.31 * L); g.quadraticCurveTo(0.185 * L, 0.31 * L, 0.185 * L, 0.46 * L); g.stroke(); // handlebar
  g.fillStyle = w.dark;
  if (!rider) { // saddle
    g.beginPath(); g.moveTo(-0.025 * L, 0.58 * L); g.bezierCurveTo(-0.04 * L, 0.66 * L, -0.09 * L, 0.68 * L, -0.085 * L, 0.74 * L); g.bezierCurveTo(-0.08 * L, 0.79 * L, 0.08 * L, 0.79 * L, 0.085 * L, 0.74 * L); g.bezierCurveTo(0.09 * L, 0.68 * L, 0.04 * L, 0.66 * L, 0.025 * L, 0.58 * L); g.quadraticCurveTo(0, 0.55 * L, -0.025 * L, 0.58 * L); g.closePath(); g.fill();
    return;
  }
  g.lineWidth = L * 0.075; line(-0.15, 0.66, -0.185, 0.46); line(0.15, 0.66, 0.185, 0.46); // arms, shoulders, head
  g.beginPath(); g.ellipse(0, 0.7 * L, 0.19 * L, 0.1 * L, 0, 0, 7); g.fill();
  g.fillStyle = w.head; g.beginPath(); g.arc(0, 0.66 * L, 0.085 * L, 0, 7); g.fill(); g.lineWidth = L * 0.035; g.strokeStyle = w.dark; g.stroke();
}

/** The bikes of one drawing. `length` is the length of a bike in pixels of the canvas. */
export function makeBikes(c) {
  const pictures = new Map();
  let L = 0;
  return {
    set length(v) { if (v !== L) pictures.clear(); L = v; },
    /** `frame` is a CSS colour, `pal` the colours of that moment (see light.js). */
    picture(frame, pal, rider) {
      const name = [frame, pal.dark, rider, Math.round(pal.light * 40)].join();
      if (!pictures.has(name)) {
        if (pictures.size > 60) pictures.clear();
        const e = document.createElement("canvas"), g = e.getContext("2d");
        e.width = Math.ceil(L * 0.6 * FINE); e.height = Math.ceil(L * 1.04 * FINE);
        g.scale(FINE, FINE); g.translate(e.width / 2 / FINE, L * 0.02);
        paint(g, L, { frame, dark: pal.dark ? "#dfe7fb" : css(pal.ink), head: css(pal.ground) }, rider);
        pictures.set(name, e);
      }
      return pictures.get(name);
    },
    /** (x, y) is the front wheel. angle: 0 looks up, -LEAN stands in a rack, -90 degrees rides to the left. */
    put(e, x, y, angle = -LEAN, alpha = 1) {
      c.save(); c.globalAlpha = alpha; c.translate(x, y); c.rotate(angle);
      c.drawImage(e, -e.width / 2 / FINE, -L * 0.02, e.width / FINE, e.height / FINE);
      c.restore();
    },
  };
}

/** Adds the outline of one place in a rack to the path. p is the distance between two places. */
export function outline(c, x, y, p, more = 0) {
  const corners = [[-0.3 - more, 0.05], [0.3 + more, 0.05], [0.3 + more, 1.98], [-0.3 - more, 1.98]].map(([a, b]) => [x + (a * Math.cos(LEAN) + b * Math.sin(LEAN)) * p, y + (b * Math.cos(LEAN) - a * Math.sin(LEAN)) * p]);
  corners.forEach(([u, v], n) => {
    const [r, z] = corners[(n + 1) % 4], [d, f] = corners[(n + 2) % 4], h = 0.12;
    c[n ? "lineTo" : "moveTo"](u + (r - u) * h, v + (z - v) * h);
    c.lineTo(r - (r - u) * h, z - (z - v) * h);
    c.quadraticCurveTo(r, z, r + (d - r) * h * 0.3, z + (f - z) * h * 0.3);
  });
  c.closePath();
}
