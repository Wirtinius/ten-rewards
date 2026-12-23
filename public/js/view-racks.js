// A few stations close up, drawn from above: every dock is a place in the rack, every bike stands in one of them.
// Under each rack is its street. A rider on the street is as far from the rack as there are minutes left until they arrive.
import { LEAN, makeBikes, outline } from "./bike.js";
import { arrow, css } from "./light.js";
import { shortName } from "./words.js";

const STREET = 11 * 60; // seconds: the length of the street
const DOCKING = 45, LEAVING = 150; // seconds of the day that it takes to roll into a dock and to leave the picture

export function racksView(canvas, names) {
  const c = canvas.getContext("2d"), bikes = makeBikes(c);
  let W = 0, H = 0, D = 1, p = 20, L = 42, more = 0, rowH = 0, x0 = 0, x1 = 0, key = "", rows = [], spots = [], small = false;

  function fit(day, safe) {
    const box = canvas.getBoundingClientRect();
    D = Math.min(window.devicePixelRatio || 1, 2);
    const now = [box.width, box.height, D, day.day, day.hours[0], ...Object.values(safe)].join();
    if (now === key || !box.width) return;
    key = now;
    W = canvas.width = Math.round(box.width * D);
    H = canvas.height = Math.round(box.height * D);
    small = safe.w < 600;
    rows = names.map((n) => day.stations.find((s) => s.name === n)).filter((s) => s && Math.max(...s.docks) > 0);
    const most = Math.max(...rows.map((s) => Math.max(...s.docks))), label = (small ? 19 : 26) * D, gap = (small ? 9 : 16) * D;
    more = small ? 3.6 : 5.6; // places without a rack at the end, so that a rider is seen coming to a full station too
    rowH = Math.min((safe.h * D) / rows.length, ((safe.w * D) / (most + more)) * 2.85 + label + gap);
    p = Math.min((safe.w * D) / (most + more), (rowH - label - gap) / 2.85);
    rowH = Math.min((safe.h * D) / rows.length, rowH + 14 * D); // the rest of the height goes between the rows
    L = p * 2.1;
    x0 = safe.x * D; x1 = (safe.x + safe.w) * D;
    const top = safe.y * D + (safe.h * D - rowH * rows.length) * (safe.rise ?? 0);
    spots = [];
    rows.forEach((s, n) => { const y = top + n * rowH; spots[s.i] = { y, bar: y + label, lane: y + label + L * Math.cos(LEAN) + p * 0.5, docks: Math.max(...s.docks) }; });
    bikes.length = L;
  }

  const put = (e, x, y, turn = 0, alpha = 1) => bikes.put(e, x, y, -LEAN - (Math.PI / 2 - LEAN) * turn, alpha); // turn = 0: stands in the rack, 1: rides to the left
  const ease = (u) => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); };
  const slotX = (n) => x0 + (n + 0.42) * p;

  /** A rider on the street of station i, `left` seconds before the end of the ride. */
  function onStreet(i, left, dock) {
    const s = spots[i], x = slotX(dock);
    return [x + (x1 - L - x) * Math.max(0, Math.min(1, left / STREET)) ** 0.72, s.lane];
  }

  function draw({ t, day, game, pal, chosen, over, hint, offer, choice, given, now, still }) {
    if (!W) return;
    const g = c.createLinearGradient(0, 0, 0, H), here = (y) => pal.at(y / H), show = chosen ?? null;
    for (let q = 0; q <= 8; q++) g.addColorStop(q / 8, css(pal.at(q / 8).ground));
    c.globalAlpha = 1; c.fillStyle = g; c.fillRect(0, 0, W, H);
    const targets = new Set(show !== null && offer ? offer.choices.map((o) => (offer.help === "dock" ? o.to : o.trip.j)) : given ? [given.from, given.to] : []);
    const riders = game.riding(t), free = {};
    const before = small ? 0.2 * L : Math.min(0.75 * L, Math.max(0, x0 - 14 * D)); // a street begins a little before its rack

    for (const s of rows) {
      const q = spots[s.i], w = here(q.bar + L / 2), n = now(s.i), full = n.state === "full", empty = n.state === "empty", hot = css(w.hot), docks = s.staffed ? q.docks : n.docks;
      if (s.i === show || s.i === over || targets.has(s.i)) {
        c.beginPath(); c.roundRect(x0 - 10 * D, q.y - 4 * D, x1 - x0 + 20 * D, rowH - 6 * D, 12 * D);
        c.fillStyle = css(w.bike, s.i === show ? 0.13 : 0.06); c.fill();
        if (s.i === show) { c.strokeStyle = css(w.bike, 0.75); c.lineWidth = 1.5 * D; c.stroke(); }
      }
      if (s.i === hint && show === null && !still) {
        const u = (performance.now() / 1500) % 1;
        c.beginPath(); c.roundRect(x0 - (3 + 9 * u) * D, q.bar - 2 * D, docks * p + (6 + 18 * u) * D, L + (5 + 9 * u) * D, 9 * D); c.strokeStyle = css(w.ink, 0.9 * (1 - u)); c.lineWidth = 2.2 * D; c.stroke();
      }
      // the street
      c.fillStyle = css(w.dark ? w.free : w.line, w.dark ? 0.16 : 0.2); c.beginPath(); c.roundRect(x0 - before, q.lane - p * 0.36, x1 - x0 + before, p * 0.72, p * 0.2); c.fill();
      // the rack: a bar with a dock for every place, and a line on the ground around every free place
      c.strokeStyle = empty ? hot : css(w.free); c.lineWidth = Math.max(1, 0.035 * p);
      c.beginPath();
      for (let m = n.bikes; m < docks; m++) outline(c, slotX(m), q.bar, p);
      c.globalAlpha = empty ? 0.85 : s.staffed ? 0.45 : 1; c.stroke(); c.globalAlpha = 1;
      c.fillStyle = full || empty ? hot : css(w.free); c.beginPath(); c.roundRect(x0, q.bar - p * 0.14, docks * p, p * 0.2, p * 0.1); c.fill();

      const frame = full ? hot : css(w.bike), stands = bikes.picture(frame, w, false), rides = bikes.picture(css(w.bike), w, true);
      // who rolled in or left just now
      const ends = (r) => (r.reward ? [r.reward.to, r.reward.arrives] : [r.j, r.b]);
      const rolling = day.trips.filter((r) => { const [i, b] = ends(r); return r.i !== r.j && i === s.i && b <= t && b > t - DOCKING; });
      const count = Math.max(0, n.bikes - rolling.length);
      free[s.i] = Math.min(docks - 1, n.bikes);
      for (let m = 0; m < count; m++) put(stands, slotX(m), q.bar);
      rolling.forEach((r, m) => {
        const u = still ? 1 : ease((t - ends(r)[1]) / DOCKING), x = slotX(Math.min(docks - 1, count + m));
        put(u > 0.6 ? stands : rides, x, q.lane + (q.bar - q.lane) * u, 1 - u);
      });
      if (!still) day.trips.filter((r) => r.i === s.i && r.i !== r.j && r.a > 0 && r.a <= t && r.a > t - LEAVING).forEach((r) => {
        const u = (t - r.a) / LEAVING, x = slotX(Math.min(docks - 1, n.bikes)), down = ease(u / 0.3);
        put(rides, x - Math.max(0, u - 0.2) * p * 9, q.bar + (q.lane - q.bar) * down, down, Math.min(1, (1 - u) * 2.2));
      });
      // names
      c.textBaseline = "alphabetic"; c.textAlign = "left";
      const size = (small ? 12.5 : 15) * D, y = q.bar - (small ? 6.5 : 9) * D;
      c.font = `700 ${size}px Manrope, Arial, sans-serif`; c.fillStyle = css(w.ink);
      const title = small ? shortName(s.name) : s.name;
      c.fillText(title, x0, y);
      const at = x0 + c.measureText(title).width + (small ? 10 : 12) * D;
      c.font = `500 ${size}px Manrope, Arial, sans-serif`;
      let words = view.line(day, s.i, t, n);
      if (at + 15 * D + c.measureText(words).width > x1 + 6 * D) words = words.split(" since")[0]; // the time only where it fits
      if (full || empty) { c.beginPath(); c.arc(at + 5 * D, y - size * 0.34, (full ? 4.6 : 3.6) * D, 0, 7); if (full) { c.fillStyle = hot; c.fill(); } else { c.strokeStyle = hot; c.lineWidth = 2.2 * D; c.stroke(); } c.fillStyle = css(w.ink); }
      c.fillText(words, at + (full || empty ? 15 * D : 0), y);
    }

    // everybody on the way
    const home = new Set(rows.map((s) => s.i)), first = {}, second = {};
    const whereabouts = (r) => { // where a rider is, also in the moment when they turn to another station
      const w = r.reward && t >= r.reward.at ? r.reward : null, i = w ? w.to : r.j, b = w ? w.arrives : r.b;
      if (!home.has(i)) return null;
      const [x, y] = onStreet(i, b - t, free[i]);
      if (!w || !home.has(w.from)) return { i, x, y, left: b - t };
      const [u, v] = onStreet(w.from, r.b - w.at, free[w.from]), e = still ? 1 : ease((t - w.at) / 70);
      return { i, x: u + (x - u) * e, y: v + (y - v) * e, left: b - t };
    };
    for (const r of riders.slice().sort((a, b) => b.b - a.b)) {
      const q = whereabouts(r);
      if (!q || q.left > STREET) continue;
      const w = here(q.y), mine = r.reward && t >= r.reward.at, begin = mine ? 1 : Math.min(1, (t - r.a) / 40), e = bikes.picture(css(w.bike), w, true);
      if (mine) { c.beginPath(); c.arc(q.x + L * 0.5, q.y, p * 0.95, 0, 7); c.fillStyle = css(w.bike, 0.25); c.fill(); }
      put(e, q.x, q.y, 1, begin * Math.min(1, (STREET - q.left) / 60));
      if (first[q.i]) second[q.i] = first[q.i].x; // they come from the last to the first
      first[q.i] = { ...q, w };
    }
    if (!small) for (const q of Object.values(first)) if (q.left > 45 && q.x + L + 46 * D < Math.min(x1, second[q.i] ?? x1)) { // the next one
      c.font = `500 ${12.5 * D}px Manrope, Arial, sans-serif`; c.fillStyle = css(q.w.ink); c.textAlign = "left"; c.fillText(`${Math.max(1, Math.round(q.left / 60))} min`, q.x + L + 6 * D, q.y + 4.5 * D);
    }
    if (given) { // the reward that was given just now: the place that stays free and the place that gets the bike
      const [a, b] = [spots[given.from], spots[given.to]], mark = (s, i) => { c.beginPath(); outline(c, slotX(free[i]), s.bar, p, 0.04); c.stroke(); };
      c.strokeStyle = css(here((a ?? b).bar).bike); c.lineWidth = 2.4 * D; c.lineCap = "round"; c.lineJoin = "round";
      if (a) mark(a, given.from);
      if (b) mark(b, given.to);
      if (a && b) { const from = [slotX(free[given.from]) + p * 1.5, a.bar + L * 0.5], to = [slotX(free[given.to]) + p * 1.7, b.bar + L * 0.5]; arrow(c, from, to, 9 * D, b.bar > a.bar ? -0.35 : 0.35); }
    }
    if (show !== null && offer) for (const o of offer.choices) {
      const to = spots[o.to], from = home.has(o.trip.j) ? onStreet(o.trip.j, o.trip.b - t, free[o.trip.j]) : [x1, to?.lane ?? 0];
      if (!to) continue;
      const w = here(to.bar), hot = o === choice, x = slotX(free[o.to]), y = to.bar + L * 0.5, a = [Math.min(x1 - L, from[0]) + L * 0.5, from[1]];
      c.setLineDash([6 * D, 5 * D]); c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(a[0], y, x + p * 0.4, y); c.strokeStyle = css(w.bike, hot ? 1 : 0.45); c.lineWidth = (hot ? 2.6 : 1.6) * D; c.stroke(); c.setLineDash([]);
      c.beginPath(); outline(c, x, to.bar, p, 0.04); c.lineWidth = (hot ? 2.6 : 1.6) * D; c.stroke();
    }
  }

  const view = {
    fit, draw, named: true, line: () => "",
    seen: (i) => !!spots[i],
    hit: (x, y) => rows.find((s) => { const q = spots[s.i]; return x * D > x0 - 12 * D && x * D < x1 + 12 * D && y * D >= q.y - 4 * D && y * D < q.y + rowH - 4 * D; })?.i ?? null,
    spot(i) { const q = spots[i] ?? { y: 0, bar: 0, docks: 0 }; return { x: Math.min(x0 + q.docks * p, x1 - 150 * D) / D, y: (q.bar + L / 2) / D, r: 6 }; },
    /** Where a hint of w x h pixels belongs: beside the rack, or on the street under it when the rack is too long. It stays in its own row. */
    tip(i, w, h) {
      const q = spots[i], x = (x0 + q.docks * p) / D + 12, right = W / D - 8 - w, low = (q.y + rowH) / D - 4 - h;
      return x <= right ? [x, Math.min((q.bar + L / 2) / D - h / 2 + (small ? 4 : 0), low)] : [right, low];
    },
    get stations() { return rows.map((s) => s.i); },
  };
  return view;
}
