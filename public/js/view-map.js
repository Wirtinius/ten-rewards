// The city from above. Every station is a ring of its docks: a blue tick is a bike, a pale one is a free dock.
import { WALK } from "./engine.js";
import { arrow, css } from "./light.js";

const TURN = (10.5 * Math.PI) / 180; // the bank of the Hudson lies this far off north
const along = (p) => p.y * Math.cos(TURN) + p.x * Math.sin(TURN), across = (p) => p.x * Math.cos(TURN) - p.y * Math.sin(TURN);
/** A phone leaves out the south of the city: 24 stations with 2.5% of the rides. */
export const onSmallMap = (p) => along(p) > 2600 && across(p) > 1000;
const TRAINS = { "Hudson Pl & Hoboken Terminal": "Hoboken trains", "Grove St PATH": "Grove Street trains", "Exchange Pl": "Exchange Place trains", "Newport PATH": "Newport trains", "Journal Square": "Journal Square trains" };

export function mapView(canvas) {
  const c = canvas.getContext("2d"), web = document.createElement("canvas");
  let W = 0, H = 0, D = 1, k = 1, wide = true, ox = 0, oy = 0, spots = [], inside = [], labels = [], key = "";
  // wide screens: the river is at the bottom and north is to the right; phones: north is up
  const at = (p) => (wide ? [ox + along(p) * k, oy + across(p) * k] : [ox + across(p) * k, oy - along(p) * k]);

  function fit(day, safe) {
    const box = canvas.getBoundingClientRect();
    D = Math.min(window.devicePixelRatio || 1, 2);
    const now = [box.width, box.height, D, day.day, day.hours[0], ...Object.values(safe)].join();
    if (now === key || !box.width) return;
    key = now;
    W = canvas.width = web.width = Math.round(box.width * D);
    H = canvas.height = web.height = Math.round(box.height * D);
    wide = safe.wide;
    inside = day.stations.map((s) => !safe.crop || onSmallMap(s));
    const show = day.stations.filter((s) => inside[s.i]), a = show.map(along), b = show.map(across);
    const [a0, a1, b0, b1] = [Math.min(...a), Math.max(...a), Math.min(...b), Math.max(...b)];
    const [w, h] = wide ? [a1 - a0, b1 - b0] : [b1 - b0, a1 - a0], pad = (wide ? 24 : 18) * D;
    k = Math.min((safe.w * D - 2 * pad) / w, (safe.h * D - 2 * pad) / h);
    const left = safe.x * D + pad + (safe.w * D - 2 * pad - w * k) * (safe.anchor ?? 0.5), top = safe.y * D + pad + (safe.h * D - 2 * pad - h * k) * (safe.rise ?? 0.5);
    [ox, oy] = wide ? [left - a0 * k, top - b0 * k] : [left - b0 * k, top + a1 * k];
    const step = Math.max(2.35, Math.min(3.4, (k / D) * 14.5)) * D; // distance between two docks on the ring
    spots = day.stations.map((s) => {
      const [x, y] = at(s), docks = Math.max(...s.docks), r = Math.max(7.5 * D, (docks * step) / (2 * Math.PI));
      return { x, y, x0: x, y0: y, r, tick: Math.min(6 * D, r * 0.5) };
    });
    apart(spots.filter((_, i) => inside[i]));
    c.font = `600 ${12.5 * D}px Manrope, Arial, sans-serif`;
    drawWeb(day);
    placeLabels(day, safe);
  }

  /** Stations that stand closer than their rings are wide move a little to the side. */
  function apart(list) {
    for (let n = 0; n < 80; n++) {
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
        const p = list[i], q = list[j], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, need = p.r + q.r + 5 * D - d;
        if (need <= 0) continue;
        const mx = ((dx / d) * need) / 2, my = ((dy / d) * need) / 2;
        p.x -= mx; p.y -= my; q.x += mx; q.y += my;
      }
      for (const p of list) { p.x += (p.x0 - p.x) * 0.06; p.y += (p.y0 - p.y) * 0.06; }
    }
  }

  function drawWeb(day) {
    const g = web.getContext("2d");
    g.clearRect(0, 0, W, H);
    g.lineCap = "round";
    for (const [lo, hi, alpha, width] of [[0, 60, 0.22, 0.8], [60, 140, 0.4, 1], [140, 1e9, 0.7, 1.5]]) {
      g.beginPath();
      for (let n = 0; n < day.routes.length; n += 3) {
        const [i, j, rides] = [spots[day.routes[n]], spots[day.routes[n + 1]], day.routes[n + 2]];
        if (rides >= lo && rides < hi && inside[day.routes[n]] && inside[day.routes[n + 1]]) { g.moveTo(i.x, i.y); g.lineTo(j.x, j.y); }
      }
      g.strokeStyle = `rgba(150,170,214,${alpha})`;
      g.lineWidth = width * D;
      g.stroke();
    }
  }

  function placeLabels(day, safe) {
    const used = [];
    if (river) { const w = c.measureText("Hudson River").width / 2; used.push([river.x * D - w, river.y * D - 13 * D, river.x * D + w, river.y * D + 5 * D]); }
    labels = Object.entries(TRAINS).flatMap(([name, text]) => {
      const s = day.stations.find((o) => o.name === name), p = s && spots[s.i];
      if (!p || (safe.crop && !/Hoboken|Journal/.test(text))) return []; // a phone has room for two names
      const w = c.measureText(text).width / 2 + 3 * D, tries = [];
      for (const more of [0, 12]) tries.push([p.x, p.y + p.r + (17 + more) * D, more], [p.x, p.y - p.r - (9 + more) * D, more]);
      tries.push([p.x + p.r + w + 5 * D, p.y + 4 * D, 6], [p.x - p.r - w - 5 * D, p.y + 4 * D, 6]);
      let best = null;
      for (const [x0, y, cost0] of tries) {
        const x = Math.max(w + 8 * D, Math.min(W - w - 8 * D, x0));
        let cost = cost0 + Math.abs(x - x0) / D;
        for (const o of spots.filter((_, i) => inside[i])) if (o.x + o.r > x - w && o.x - o.r < x + w && o.y + o.r > y - 12 * D && o.y - o.r < y + 4 * D) cost += 60;
        for (const u of used) if (x + w > u[0] && x - w < u[2] && y + 5 * D > u[1] && y - 13 * D < u[3]) cost += 400;
        if (y > (safe.y + safe.h) * D || y < 14 * D) cost += 300;
        if (!best || cost < best.cost) best = { cost, x, y };
      }
      if (best.cost > 200) return [];
      used.push([best.x - w, best.y - 13 * D, best.x + w, best.y + 5 * D]);
      return [{ text, ...best }];
    });
  }

  /** One station: the ring of docks, and a sign in the middle when it is full or empty. */
  function station(p, n, pal, big = 1) {
    const { x, y } = p, r = p.r * big, tick = p.tick * big, inner = r - tick / 2, outer = r + tick / 2;
    c.beginPath(); c.arc(x, y, outer + 2.5 * D, 0, 7); c.fillStyle = css(pal.ground); c.fill();
    if (n.state === "closed") {
      c.beginPath(); c.arc(x, y, 3 * D, 0, 7); c.strokeStyle = css(pal.free); c.lineWidth = 1.5 * D; c.stroke();
      return;
    }
    const full = n.state === "full", empty = n.state === "empty", step = (2 * Math.PI) / n.docks;
    c.lineWidth = Math.min(2.3 * D, step * r * 0.68); c.lineCap = "butt";
    for (const [from, to, colour] of [[0, n.bikes, full ? pal.hot : pal.bike], [n.bikes, n.docks, pal.free]]) {
      if (to <= from) continue;
      c.beginPath();
      for (let q = from; q < to; q++) { const a = (q + 0.5) * step - Math.PI / 2, dx = Math.cos(a), dy = Math.sin(a); c.moveTo(x + dx * inner, y + dy * inner); c.lineTo(x + dx * outer, y + dy * outer); }
      c.strokeStyle = css(colour); c.stroke();
    }
    if (full) { c.beginPath(); c.arc(x, y, Math.max(2.5 * D, inner - 2 * D), 0, 7); c.fillStyle = css(pal.hot); c.fill(); }
    if (empty) { c.beginPath(); c.arc(x, y, Math.max(3 * D, inner - 2.4 * D), 0, 7); c.lineWidth = 2.4 * D; c.strokeStyle = css(pal.hot); c.stroke(); }
    if (n.state === "staffed") { c.beginPath(); c.arc(x, y, 3.2 * D, 0, 7); c.fillStyle = css(pal.ink, 0.75); c.fill(); }
  }

  /** The ride on the drawing: rings may have moved a little, so the ends of the ride move with them. */
  function ride(game, trip, t) {
    const p = game.place(trip, t), [x, y] = at(p), day = game.day, r = trip.reward && t >= trip.reward.at ? trip.reward : null;
    const u = r ? (t - r.start) / (r.arrives - r.start) : (t - trip.a) / (trip.b - trip.a), a = spots[trip.i], b = spots[r ? r.to : trip.j], v = Math.max(0, Math.min(1, u));
    return [x + (r ? 0 : (a.x - a.x0) * (1 - v)) + (b.x - b.x0) * v, y + (r ? 0 : (a.y - a.y0) * (1 - v)) + (b.y - b.y0) * v];
  }

  function draw({ t, day, game, pal, chosen, over, hint, offer, choice, given, now, still }) {
    if (!W) return;
    const g = wide ? c.createLinearGradient(0, 0, 0, H) : c.createLinearGradient(0, 0, W, 0); // the light comes from the river
    for (let q = 0; q <= 8; q++) g.addColorStop(q / 8, css(pal.at(q / 8).ground));
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.globalAlpha = 0.45 + 0.4 * pal.light; c.drawImage(web, 0, 0); c.globalAlpha = 1;
    const here = (x, y) => pal.at(wide ? y / H : x / W), show = chosen ?? null;

    if (show !== null && offer?.choices.length) { // how far a rider would walk
      const p = spots[show];
      const { bike } = here(p.x, p.y);
      c.beginPath(); c.arc(p.x0, p.y0, WALK * k, 0, 7); c.fillStyle = css(bike, 0.1); c.fill();
      c.lineWidth = 1.2 * D; c.strokeStyle = css(bike, 0.6); c.stroke();
    }
    c.lineCap = "round";
    const riders = game.riding(t);
    for (const q of riders) { // tails
      const [x, y] = ride(game, q, t), r = q.reward && t >= q.reward.at, since = Math.max(r ? q.reward.start : q.a, t - 80), [u, v] = ride(game, q, since);
      const { ink, bike } = here(x, y);
      c.beginPath(); c.moveTo(u, v); c.lineTo(x, y); c.strokeStyle = r ? css(bike) : css(ink, 0.32); c.lineWidth = (r ? 3 : 2) * D; c.stroke();
    }
    for (const s of day.stations) if (inside[s.i]) station(spots[s.i], now(s.i), here(spots[s.i].x, spots[s.i].y), s.i === show ? 1.12 : 1);
    for (const q of riders) {
      const [x, y] = ride(game, q, t), r = q.reward && t >= q.reward.at, { ink, bike, ground } = here(x, y);
      c.beginPath(); c.arc(x, y, (r ? 5 : 2.9) * D, 0, 7); c.fillStyle = css(r ? bike : ink); c.fill();
      c.lineWidth = 1.4 * D; c.strokeStyle = css(ground); c.stroke();
    }
    if (show !== null && offer) for (const o of offer.choices) { // where the rider goes now, and where they could go
      const hot = o === choice, [x, y] = ride(game, o.trip, t), a = spots[o.to], b = spots[o.trip.j], { ink, bike, ground } = here(x, y), blue = css(bike);
      c.setLineDash([]); c.beginPath(); c.moveTo(x, y); c.lineTo(b.x, b.y); c.strokeStyle = css(ink, 0.55); c.lineWidth = 1.6 * D; c.stroke();
      c.setLineDash([5 * D, 5 * D]); c.beginPath(); c.moveTo(x, y); c.lineTo(a.x, a.y); c.strokeStyle = blue; c.globalAlpha = hot ? 1 : 0.45; c.lineWidth = (hot ? 2.6 : 1.6) * D; c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
      const e = offer.help === "dock" ? a : b;
      c.beginPath(); c.arc(e.x, e.y, e.r + e.tick / 2 + 5 * D, 0, 7); c.lineWidth = (hot ? 2.4 : 1.4) * D; c.strokeStyle = offer.help === "dock" ? blue : css(ink, 0.6); c.stroke();
      if (o.trip.a <= t) { c.beginPath(); c.arc(x, y, 5.5 * D, 0, 7); c.fillStyle = blue; c.fill(); c.lineWidth = 2 * D; c.strokeStyle = css(ground); c.stroke(); }
    }
    if (given) { // the reward that was given just now: from which station to which one
      const a = spots[given.from], b = spots[given.to], d = Math.hypot(b.x - a.x, b.y - a.y) || 1, edge = (p) => p.r + p.tick / 2 + 5 * D;
      c.strokeStyle = css(here(b.x, b.y).bike); c.lineWidth = 2.4 * D; c.lineCap = "round"; c.lineJoin = "round";
      for (const p of [a, b]) { c.beginPath(); c.arc(p.x, p.y, edge(p), 0, 7); c.stroke(); }
      if (d > edge(a) + edge(b) + 12 * D) arrow(c, [a.x + ((b.x - a.x) / d) * edge(a), a.y + ((b.y - a.y) / d) * edge(a)], [b.x - ((b.x - a.x) / d) * (edge(b) + 2 * D), b.y - ((b.y - a.y) / d) * (edge(b) + 2 * D)], 8 * D, 0);
    }
    for (const [i, width] of [[over, 1.8], [show, 2.4]]) if (i !== null && i !== undefined) { const p = spots[i]; c.beginPath(); c.arc(p.x, p.y, p.r + p.tick / 2 + 5 * D, 0, 7); c.lineWidth = width * D; c.strokeStyle = css(here(p.x, p.y).ink); c.stroke(); }
    if (hint !== null && hint !== undefined && show === null) {
      const p = spots[hint], u = still ? 0.35 : (performance.now() / 1500) % 1, r = p.r + p.tick / 2;
      c.beginPath(); c.arc(p.x, p.y, r + (5 + 13 * u) * D, 0, 7); c.lineWidth = 2.2 * D; c.strokeStyle = css(here(p.x, p.y).ink, still ? 0.9 : 1 - u); c.stroke();
    }
    c.lineJoin = "round"; c.textAlign = "center"; c.font = `600 ${12.5 * D}px Manrope, Arial, sans-serif`;
    for (const l of labels) write(l.text, l.x, l.y, here(l.x, l.y));
    if (river) { c.globalAlpha = 0.72; write("Hudson River", river.x * D, river.y * D, here(river.x * D, river.y * D), 500); c.globalAlpha = 1; }
    if (corner) north(here(corner.x * D, corner.y * D));
  }

  function write(text, x, y, pal, weight = 600) {
    c.font = `${weight} ${12.5 * D}px Manrope, Arial, sans-serif`;
    c.lineWidth = 4 * D; c.strokeStyle = css(pal.ground); c.strokeText(text, x, y); c.fillStyle = css(pal.ink); c.fillText(text, x, y);
  }

  let corner = null, river = null;
  function north(pal) {
    const [x, y] = [corner.x * D, corner.y * D], a = 9 * D;
    c.strokeStyle = c.fillStyle = css(pal.ink); c.lineWidth = 1.6 * D; c.lineCap = "round"; c.lineJoin = "round";
    c.save(); c.translate(x, y); c.rotate(wide ? Math.PI / 2 - TURN : -TURN); // the arrow shows the true north
    c.beginPath(); c.moveTo(0, a); c.lineTo(0, -a); c.moveTo(-a * 0.5, -a * 0.45); c.lineTo(0, -a); c.lineTo(a * 0.5, -a * 0.45); c.stroke(); c.restore();
    c.textAlign = "left"; c.font = `600 ${12.5 * D}px Manrope, Arial, sans-serif`;
    c.fillText("North", x + 15 * D, y + 4.5 * D);
  }

  return {
    fit, draw,
    seen: (i) => inside[i],
    set corner(v) { corner = v; },
    set river(v) { river = v; },
    /** Station under the pointer, in CSS pixels. */
    hit(x, y) {
      let best = null, near = 1e9;
      spots.forEach((p, i) => { if (!inside[i]) return; const d = Math.hypot(p.x / D - x, p.y / D - y) - p.r / D; if (d < 14 && d < near) { near = d; best = i; } });
      return best;
    },
    /** Middle and radius of a station, in CSS pixels. */
    spot: (i) => ({ x: spots[i].x / D, y: spots[i].y / D, r: (spots[i].r + spots[i].tick / 2) / D }),
  };
}
