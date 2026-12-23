// A hundred bikes in three places. Ride after ride they go where the rides of the weekday mornings really went.
// The arrows are the table of the chain: the wider the arrow, the more of 100 rides go that way.
import { LEAN, makeBikes, outline } from "./bike.js";
import { moves, ride, starts, table, whole } from "./chain.js";
import { css, palette } from "./light.js";
import * as say from "./words.js";

const TRAINS = 0, HOBOKEN = 1, JERSEY = 2; // the places in the order of chain.json
const NAMES = ["By the trains", "The rest of Hoboken", "The rest of Jersey City"];
const WAY = 1500, WAIT = 1000; // milliseconds: one ride, and how much later the last bike sets off

export function chainView(canvas, data) {
  const c = canvas.getContext("2d"), bikes = makeBikes(c), day = palette(1).at(0.5);
  const shares = table(data.counts), hundred = shares.map((row) => whole(row, 100)), docks = data.docks.map((n) => Math.round((100 * n) / data.bikes));
  let W = 0, D = 1, p = 12, L = 25, step = 30, wide = true, racks = [], roads = [];
  let now, counts, lists, going = [], began = 0;

  function reset() {
    now = starts(data.counts);
    counts = whole(now, 100);
    lists = counts.map((n) => Array.from({ length: n }, (_, k) => k));
    going = [];
  }

  /** Where everything stands, for the width of the page. Lengths are CSS pixels. Returns the height of the picture. */
  function fit(width) {
    wide = width >= 760;
    const cols = wide ? [12, 14, 27] : width < 520 ? [27, 27, 27] : [54, 54, 54], between = Math.max(96, Math.min(130, width * 0.11));
    p = wide ? Math.min(17, (width - 2 * between) / 55.6) : Math.min(15, width / (cols[0] + 0.9));
    L = 2.1 * p; step = L * Math.cos(LEAN) + 0.95 * p; // a rack and the street in front of it
    const rack = (n, x, y) => { const rows = Math.ceil(docks[n] / cols[n]); return { n, x, y, cols: cols[n], rows, w: (cols[n] + 0.75) * p, h: rows * step }; };
    const title = 52;
    if (wide) {
      const y = 26 + title, gap = (width - (12 + 14 + 27 + 2.25) * p) / 2, a = rack(JERSEY, 0, y), b = rack(TRAINS, a.w + gap, y), d = rack(HOBOKEN, b.x + b.w + gap, y);
      racks = [b, d, a];
      const road = (from, to, x0, x1, y0) => ({ from, to, line: [[x0, y0], [x1, y0]] }), up = y + a.h * 0.3, down = y + a.h * 0.74, low = y + a.h + step + 26;
      const arc = (from, to, x0, x1, y0, y1) => ({ from, to, line: [[x0, y1], [x0, y0], [x1, y0], [x1, y1]], thin: true });
      roads = [road(JERSEY, TRAINS, a.w + 10, b.x - 14, up), road(TRAINS, JERSEY, b.x - 14, a.w + 10, down), road(HOBOKEN, TRAINS, d.x - 14, b.x + b.w + 6, up), road(TRAINS, HOBOKEN, b.x + b.w + 6, d.x - 14, down),
        arc(JERSEY, HOBOKEN, a.w * 0.6, d.x + d.w * 0.6, 8, 24), arc(HOBOKEN, JERSEY, d.x + d.w * 0.6, a.w * 0.6, low + 22, low + 4)];
      return low + 36;
    }
    const gap = 58, a = rack(JERSEY, 0, title), b = rack(TRAINS, 0, a.y + a.h + gap + title), d = rack(HOBOKEN, 0, b.y + b.h + step + gap + title - 6);
    racks = [b, d, a];
    const road = (from, to, x, y0, y1) => ({ from, to, line: [[x, y0], [x, y1]] }), x1 = width * 0.6, x2 = width - 14, low = b.y + b.h + step;
    roads = [road(JERSEY, TRAINS, x1, a.y + a.h + 2, b.y - 26), road(TRAINS, JERSEY, x2, b.y - 26, a.y + a.h + 2), road(HOBOKEN, TRAINS, x1, d.y - 26, low), road(TRAINS, HOBOKEN, x2, low, d.y - 26)];
    return d.y + d.h + 22;
  }

  /** Place number k of a rack: the point of the front wheel. Bikes without a dock stand in a row under the rack. */
  function slot(n, k) {
    const r = racks[n], over = k >= docks[n], m = over ? k - docks[n] : k;
    return [r.x + ((m % r.cols) + 0.42) * p, r.y + (over ? r.rows : Math.floor(m / r.cols)) * step + (over ? 0.35 * p : 0)];
  }

  // ---------------------------------------------------------------- one ride of every bike
  /** The way of a bike as a list of points: backwards out of the dock, along the street, over the arrow, into the other dock. */
  function way(from, k, to, m) {
    const a = slot(from, k), b = slot(to, m), out = street(a), into = street(b), points = [a, out];
    if (from !== to) {
      const line = roads.find((r) => r.from === from && r.to === to)?.line ?? [[W - 4, out[1]], [W - 4, into[1]]], first = line[0], last = line.at(-1);
      points.push([first[0], out[1]], ...line, [last[0], into[1]]);
    } else { // a little turn on the street in front of the rack
      const x = out[0] + (out[0] + 4 * p > W ? -2.2 : 2.2) * p, y = out[1] - 0.25 * p;
      points.push([x, out[1]], [x, y], [into[0] + 0.1 * p, y]);
    }
    return round([...points, into, b], 0.9 * p);
  }
  /** The point on the street right behind a dock. */
  const street = ([x, y]) => { const far = L * Math.cos(LEAN) + 0.48 * p; return [x + Math.tan(LEAN) * far, y + far]; };
  /** The same way with round corners. */
  function round(list, most) {
    const out = [list[0]], to = (q, z, far) => { const d = Math.hypot(z[0] - q[0], z[1] - q[1]) || 1, u = Math.min(far, d / 2) / d; return [q[0] + (z[0] - q[0]) * u, q[1] + (z[1] - q[1]) * u]; };
    for (let n = 1; n < list.length - 1; n++) {
      const q = list[n], a = to(q, list[n - 1], most), b = to(q, list[n + 1], most);
      for (let u = 0; u <= 1; u += 0.2) out.push([0, 1].map((i) => (1 - u) ** 2 * a[i] + 2 * u * (1 - u) * q[i] + u * u * b[i]));
    }
    return [...out, list.at(-1)];
  }

  /** Starts the next ride. Without motion everything is in its new place at once. */
  function next(at, still) {
    settle();
    now = ride(now, shares);
    const after = whole(now, 100), m = moves(counts, after, shares), fresh = [[], [], []], come = [];
    lists.forEach((list, a) => {
      const left = [...m[a]], stays = left[a], n = list.length;
      list.forEach((id, k) => {
        // spread evenly over the rack: the place that is most behind its share gets the next bike
        const to = left.map((v, b) => [v / Math.max(1, m[a][b]), b]).sort((q, r) => r[0] - q[0] || (r[1] === a) - (q[1] === a))[0][1];
        left[to]--;
        if (to === a) fresh[a].push(id);
        come.push({ id, from: a, k, to, wait: n > 1 ? k / (n - 1) : 0, stays: to === a && stays });
      });
    });
    come.filter((q) => q.from !== q.to).sort((q, r) => q.wait - r.wait).forEach((q) => fresh[q.to].push(q.id));
    const place = new Map(fresh.flatMap((list, b) => list.map((id, k) => [id, k])));
    going = come.map((q) => ({ ...q, m: place.get(q.id) }));
    lists = fresh;
    counts = after;
    began = still ? -1e9 : at;
    lay();
  }
  /** The ways of all bikes on the road, again when the size of the picture changed. */
  function lay() {
    for (const q of going) {
      const points = way(q.from, q.k, q.to, q.m), far = [0];
      for (let n = 1; n < points.length; n++) far.push(far[n - 1] + Math.hypot(points[n][0] - points[n - 1][0], points[n][1] - points[n - 1][1]));
      Object.assign(q, { points, far });
    }
  }
  const settle = () => { going = []; };

  const ease = (u) => (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2);
  function onWay(q, at) {
    const u = Math.max(0, Math.min(1, (at - began - q.wait * WAIT) / WAY)), s = ease(u) * q.far.at(-1);
    let n = q.far.findIndex((f) => f >= s); if (n < 1) n = 1;
    const [a, b] = [q.points[n - 1], q.points[n]], part = (s - q.far[n - 1]) / (q.far[n] - q.far[n - 1] || 1);
    let angle = Math.atan2(b[0] - a[0], a[1] - b[1]);
    const leaving = Math.min(1, s / (1.6 * L)); // out of the rack backwards, then it turns
    if (leaving < 1) { let turn = angle + LEAN; if (turn > Math.PI) turn -= 2 * Math.PI; if (turn < -Math.PI) turn += 2 * Math.PI; angle = -LEAN + turn * leaving * leaving; }
    return { x: a[0] + (b[0] - a[0]) * part, y: a[1] + (b[1] - a[1]) * part, angle, u };
  }

  // ---------------------------------------------------------------- the drawing
  function draw(at) {
    const box = canvas.getBoundingClientRect(), ratio = Math.min(window.devicePixelRatio || 1, 2);
    if (!box.width) return false;
    if (Math.abs(box.width - W) > 0.5 || ratio !== D || !racks.length) {
      W = box.width; D = ratio;
      const high = fit(W);
      canvas.style.height = `${high}px`;
      canvas.width = Math.round(W * D); canvas.height = Math.round(high * D);
      bikes.length = L * D;
      lay();
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, canvas.width, canvas.height);
    if (going.length && at - began > WAY + WAIT) settle();
    const riders = going.map((q) => ({ q, ...onWay(q, at) })), away = new Set(riders.filter((r) => r.u < 1).map((r) => r.q.id));
    const here = lists.map((list) => list.map((id, k) => [id, k]).filter(([id]) => !away.has(id)));
    // where a bike counts: at the old place until it sets off, at the new one when it is there. Who stays is always counted.
    const many = here.map((list, n) => list.length + riders.filter(({ q, u }) => u < 1 && q.from === n && (u === 0 || q.to === n)).length);

    c.save(); c.scale(D, D);
    c.lineCap = "butt";
    for (const r of roads) road(r);
    for (const r of racks) rack(r, many[r.n], new Set([...here[r.n].map(([, k]) => k), ...riders.filter(({ q, u }) => u === 0 && q.from === r.n).map(({ q }) => q.k)]));
    c.restore();
    const blue = css(day.bike), hot = css(day.hot), put = (e, [x, y], angle) => bikes.put(e, x * D, y * D, angle);
    here.forEach((list, n) => { for (const [, k] of list) put(bikes.picture(k >= docks[n] ? hot : blue, day, false), slot(n, k)); });
    for (const { q, x, y, angle, u } of riders) if (u < 1) put(bikes.picture(!u && q.k >= docks[q.from] ? hot : blue, day, u > 0), [x, y], angle);
    return going.length > 0;
  }

  const font = (weight, size) => { c.font = `${weight} ${size}px Manrope, Arial, sans-serif`; };
  function rack(r, n, taken) {
    const over = n > docks[r.n];
    c.strokeStyle = css(day.free); c.lineWidth = Math.max(0.8, 0.05 * p);
    c.beginPath();
    for (let k = 0; k < docks[r.n]; k++) if (!taken.has(k)) outline(c, ...slot(r.n, k), p);
    c.stroke();
    c.fillStyle = over ? css(day.hot) : css(day.free);
    for (let row = 0; row < r.rows; row++) { c.beginPath(); c.roundRect(r.x, r.y + row * step - p * 0.16, Math.min(r.cols, docks[r.n] - row * r.cols) * p, p * 0.22, p * 0.11); c.fill(); }
    c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillStyle = css(day.ink);
    font(700, wide ? 17 : 15.5); c.fillText(NAMES[r.n], r.x, r.y - 34);
    font(500, wide ? 15 : 14);
    if (over) { c.fillStyle = css(day.hot); c.beginPath(); c.arc(r.x + 5, r.y - 18.5, 5, 0, 7); c.fill(); c.fillStyle = css(day.ink); }
    c.fillText(`${n} ${n === 1 ? "bike" : "bikes"}, ${docks[r.n]} docks`, r.x + (over ? 16 : 0), r.y - 13.5);
    c.fillStyle = "#55617a"; font(500, wide ? 13.5 : 13);
    c.fillText(`${hundred[r.n][r.n]} of 100 stay`, r.x, r.y + r.h + (r.n === TRAINS ? step : 0) + 10);
  }
  function road({ from, to, line, thin }) {
    const n = hundred[from][to], w = Math.max(1.4, n * (wide ? 0.3 : 0.24)), head = thin ? 7 : w * 0.62 + 6, [a, b] = line.slice(-2), d = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / d, dy = (b[1] - a[1]) / d;
    c.strokeStyle = c.fillStyle = thin ? "#b4c3e2" : "#d3def6"; c.lineWidth = w; c.lineJoin = "round";
    c.beginPath(); c.moveTo(...line[0]);
    for (const q of line.slice(1, -1)) c.lineTo(...q);
    c.lineTo(b[0] - dx * head, b[1] - dy * head); c.stroke();
    c.beginPath(); c.moveTo(...b); c.lineTo(b[0] - dx * head - dy * head * 0.86, b[1] - dy * head + dx * head * 0.86); c.lineTo(b[0] - dx * head + dy * head * 0.86, b[1] - dy * head - dx * head * 0.86); c.closePath(); c.fill();
    c.fillStyle = css(day.ink); font(700, wide ? 15 : 14); c.textBaseline = "alphabetic";
    const text = `${n} of 100`;
    if (thin) { c.textAlign = "center"; font(500, 13.5); const x = (line[1][0] + line[2][0]) / 2, y = line[1][1]; c.fillStyle = "#fff"; const t = c.measureText(text).width / 2 + 8; c.fillRect(x - t, y - 8, 2 * t, 16); c.fillStyle = "#55617a"; c.fillText(text, x, y + 4.5); }
    else if (wide) { c.textAlign = "center"; c.fillText(text, (line[0][0] + b[0]) / 2, line[0][1] - w / 2 - 8); }
    else { c.textAlign = "right"; c.fillText(text, line[0][0] - w / 2 - 10, (line[0][1] + b[1]) / 2 + 5); }
  }

  reset();
  return { draw, next, reset, get counts() { return counts; }, docks, hundred, get moving() { return going.length > 0; } };
}

/** The picture with its two buttons and the sentence that says what it shows. */
export function startChain(root, data) {
  const $ = (name) => root.querySelector(`[data-${name}]`), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const view = chainView($("view"), data), words = $("words"), again = $("again");
  let n = 0, told = -1, near = false, alone = !still, running = false;
  const tell = () => { told = n; words.textContent = say.chainLine(n, view.counts, view.docks); again.disabled = !n; };
  function loop(at) {
    const moves = view.draw(at);
    if (!moves && told !== n) tell();
    running = near && moves;
    if (running) requestAnimationFrame(loop);
  }
  const wake = () => { if (!running) { running = true; requestAnimationFrame(loop); } };
  const go = () => { alone = false; n++; view.next(performance.now(), still); again.disabled = false; wake(); };
  $("next").addEventListener("click", go);
  again.addEventListener("click", () => { alone = false; n = 0; view.reset(); tell(); wake(); $("next").focus({ preventScroll: true }); });
  new ResizeObserver(wake).observe(root);
  // the first ride goes by itself, once, when most of the picture is on the screen
  new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) wake(); if (alone && e.intersectionRatio > 0.75) setTimeout(() => { if (alone && near) go(); }, 700); }, { threshold: [0, 0.75, 0.9] }).observe($("view"));
  tell();
  view.draw(performance.now());
  document.fonts?.ready.then(wake);
  return { go, get n() { return n; }, view };
}
