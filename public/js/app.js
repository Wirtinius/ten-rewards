// One game on the page: time, the chosen station, the offer, the score. A view only draws and says what was pressed.
// The page has two games, so everything here is looked up inside `root`.
import { makeDay, makeGame, REWARDS } from "./engine.js";
import { sun, lightAt, palette, css } from "./light.js";
import * as say from "./words.js";

const SPEED = 120; // seconds of the day in one real second: three hours take a minute and a half
const HINT = 10; // minutes: only a reward that helps at least this much is worth a hint
const SOON = 600; // seconds: a hint is given at a station that is full or empty now or in ten minutes

/** The files of the days. Each of them is loaded once, also when both games need it. */
const files = new Map();
export function read(name) {
  if (!files.has(name)) files.set(name, fetch(`data/${name}.json`).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`${name}: ${r.status}`)))).catch((e) => { files.delete(name); throw e; }));
  return files.get(name);
}

/**
 * makeView(canvas)  the drawing, see view-racks.js and view-map.js
 * safe(stage, $)    the part of the stage where nothing lies over the drawing
 * place             whose best ten rewards are shown: "city" or "terminal"
 * day, at           the day to begin with, and the minute at which the time stands still (for links and screenshots)
 * begin             the second at which a day begins, when nothing happens before
 * lead              the text for every day: a string or a function of the day
 */
export async function start(root, makeView, { safe, begin = {}, place = "city", spread = 0.2, lead = {}, day: first = "wed-morning", at = null }) {
  const $ = (name) => root.querySelector(`[data-${name}]`), days = root.querySelectorAll("[data-day]");
  const stage = $("stage"), canvas = $("view"), card = $("card"), tag = $("tag"), range = $("time"), ticks = $("ticks"), intro = $("intro"), papers = stage.querySelectorAll("[data-paper]");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [network, { [place]: best }] = await Promise.all([read("network"), read("best"), read(first)]);
  const view = makeView(canvas);
  let speed = SPEED, day, game, name, t = 0, playing = !still, last = 0, chosen = null, offer = null, choice = null, given = null, over = null, hint = null, hintAt = 0, auto = null, hold = 0, lift = 0, cut = 0, real = [], mine = [], list, seen = true, near = true, done = false, asked = "";

  async function open(which) {
    asked = which;
    const data = await read(which);
    if (asked !== which) return; // somebody already chose another day
    name = which;
    day = { ...makeDay(network, data), routes: network.routes };
    game = makeGame(day);
    view.fit(day, safe(stage, $));
    list = view.stations?.length ? view.stations : undefined;
    real = game.perMinute(false, list);
    days.forEach((b) => b.setAttribute("aria-pressed", b.dataset.day === which));
    range.max = day.length / 60;
    put($("date"), new Date(day.day + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }));
    const words = typeof lead === "function" ? lead(day) : lead[which];
    if (words) put($("lead"), words);
    again(begin[which] ?? 0);
  }

  function again(from = begin[name] ?? 0) {
    game.reset();
    auto = null; done = false; hint = null;
    close();
    t = from;
    playing = !still;
    count();
  }

  function count() { mine = game.perMinute(true, list); }

  // ---------------------------------------------------------------- the offer
  function choose(i, focus = false) {
    if (i === null || i === undefined) return close();
    chosen = i;
    given = null;
    offer = game.left ? game.offer(i, t) : { i, choices: [], why: "none" };
    choice = offer.choices[0] ?? null;
    hold = 0;
    show();
    if (focus) (card.querySelector(".choices button") ?? card.querySelector(".close"))?.focus({ preventScroll: true });
  }
  function close() {
    if (card.contains(document.activeElement)) canvas.focus({ preventScroll: true });
    chosen = offer = choice = given = null;
    hold = 0;
    card.hidden = true;
  }
  /** New content of the card. Somebody who uses the keyboard stays inside it. */
  function fill(...parts) {
    const inside = card.contains(document.activeElement), x = el("button", "Close", "close");
    x.type = "button"; x.onclick = close;
    card.replaceChildren(x, ...parts);
    card.setAttribute("aria-label", parts[0].textContent);
    card.hidden = false;
    if (inside) x.focus({ preventScroll: true });
  }
  const el = (what, text, cls) => { const e = document.createElement(what); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };

  function show() {
    const now = game.now(chosen, t), bad = now.state === "full" || now.state === "empty";
    const list = el("ul", undefined, "choices");
    for (const o of offer.choices) {
      const li = el("li"), b = el("button"), [main, more, short] = say.choiceLine(day, game, offer, o, t);
      const title = el("b");
      title.append(el("span", main, "long"), el("span", say.shortName(main), "short"));
      b.type = "button"; b.append(title, el("span", more, "long"), el("span", short, "short"));
      b.onpointerenter = b.onfocus = () => { choice = o; };
      b.onclick = () => give(o);
      li.append(b); list.append(li);
    }
    fill(el("h2", day.stations[chosen].name), el("p", say.troubleLine(day, chosen, t, now), bad ? `state hot${now.state === "empty" ? " none" : ""}` : "state"), el("p", offer.why === "none" ? "All ten rewards are given. Watch how the day ends or start again." : say.askLine(offer)), list);
  }

  /** Gives a reward at second `at` and explains it. While the card is open, the drawing shows who goes where. */
  function give(o, at = t) {
    const reward = game.give(o.trip, o.to, at);
    if (!reward) return;
    count();
    const figure = el("p", reward.saved > 0 ? "+" + say.minutes(reward.saved) : reward.saved < 0 ? say.minutes(-reward.saved) + " lost" : "No change", "saved");
    fill(el("h2", `Reward ${reward.n} of ${REWARDS}`), figure, el("p", say.resultLine(day, reward)));
    chosen = null; offer = null; choice = null; hint = null; given = reward;
    hold = performance.now() + (auto ? 2600 : 6000);
  }

  function finish() {
    done = true;
    const n = game.rewards.length, more = el("button", "See the best ten", "main"), same = el("button", "Play again");
    more.type = same.type = "button"; more.onclick = play; same.onclick = () => again(0);
    const row = el("p", undefined, "row"); row.append(...(auto ? [same] : [same, more]));
    const sum = (all) => all.reduce((p, q) => p + q, 0).toLocaleString("en-US"), who = auto ? "the best ten rewards" : n === 1 ? "your reward" : `your ${n} rewards`;
    fill(el("h2", `${say.clock(day.from + day.length)}, the end`), el("p", n ? (game.saved() > 0 ? "+" : "") + say.minutes(game.saved()) : "No rewards", "saved"),
      el("p", `${n ? `That is what ${who} saved${list ? ", here and at the stations around" : ""}` : "You kept them all"}. In real life ${list ? "these six stations" : "stations"} stood full or empty for ${sum(real)} minutes in these three hours${n ? `, with ${auto || n > 1 ? "the rewards" : "the reward"} for ${sum(mine)}` : ""}.`),
      el("p", auto ? "They were found by a computer that knew the whole day in advance." : `The best ten I could find, knowing the day in advance, save ${say.minutes(best[name].saved)}.`), row);
    hold = 0; chosen = offer = given = null;
  }

  function play() {
    again(0);
    playing = true;
    auto = best[name].rewards.map(([at, k, to]) => ({ at, trip: day.trips[k], to }));
  }

  /**
   * A station to begin with. It is full or empty now, or will be in the next ten minutes, and a reward would help there.
   * The hint stays the same as long as this is true.
   */
  function findHint() {
    if (!game.left || auto) return null;
    const worth = (s) => {
      const o = game.offer(s.i, t), next = s.troubles.find((q) => q.end > t);
      if (!o.choices.length || !next || next.start > t + SOON || (next.kind === "full") !== (o.help === "dock")) return 0;
      const saved = game.plan(o.choices[0].trip, o.choices[0].to, t).saved;
      return saved < HINT ? 0 : saved + (next.start <= t ? 1000 : 0);
    };
    if (hint !== null && worth(day.stations[hint])) return hint;
    let found = null, most = 0;
    for (const s of day.stations) if (view.seen?.(s.i) ?? true) { const w = worth(s); if (w > most) { most = w; found = s.i; } }
    return found;
  }

  // ---------------------------------------------------------------- the frame
  /** The room for the drawing. On small screens the card lies over its lower part, so the drawing moves up by that much and gets lower if that is not enough. */
  function room(dt) {
    const s = safe(stage, $), panel = $("panel"), sheet = !card.hidden && card.offsetWidth > stage.clientWidth * 0.8, under = intro ? intro.offsetTop + intro.firstElementChild.offsetHeight : 42;
    const covers = (low) => intro && !card.hidden && card.offsetTop < low + 8;
    const top = stage.clientWidth > 700 ? under + 12 : 54;
    const need = sheet ? Math.max(0, panel.offsetTop - card.offsetTop) : 0;
    let goal = Math.max(0, Math.min(need, s.y - top));
    if (auto && !done && stage.clientWidth < 1000) goal = Math.max(goal, lift); // the best ten open ten cards: one move up is enough
    const ease = (v, to) => (still || Math.abs(to - v) < 0.5 ? to : v + (to - v) * (1 - Math.exp(-14 * dt)));
    lift = ease(lift, goal);
    cut = ease(cut, Math.max(0, need - goal));
    stage.classList.toggle("asking", sheet || goal > 0 || !!covers(intro?.offsetTop + intro?.offsetHeight)); // the words under the title make room
    stage.classList.toggle("above", (goal > 0 && s.y - goal < under + 4) || !!covers(under)); // and the title, only where the drawing or the card needs its place
    return { ...s, y: s.y - lift, h: s.h - cut };
  }
  const put = (e, text) => { if (e && e.textContent !== text) e.textContent = text; };
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    if (near) step(now, dt);
  }
  function step(at, dt) {
    const asking = chosen !== null && !card.hidden;
    if (playing && seen && !asking && !done) { // the best ten go faster, but slow down while a reward is explained
      const next = auto && hold && auto.length ? Math.max(t, auto[0].at) : day.length;
      t = Math.min(next, t + dt * speed * (!auto ? 1 : hold ? 0.5 : 2.5));
    }
    if (hold && performance.now() > hold) close();
    while (auto?.length && t >= auto[0].at && (!hold || t > auto[0].at + 60)) { const o = auto.shift(); give(o, o.at); } // each in its own minute, also when somebody moves the time
    if (t >= day.length && !done && playing) finish();
    if (at - hintAt > 400) { hintAt = at; hint = findHint(); }
    const { up, side } = sun(day.day, day.from + t), pal = palette(lightAt(up), innerWidth > 700 ? spread : Math.min(spread, 0.05), side);
    stage.style.backgroundColor = css(pal.at(0.5).ground);
    for (const e of papers) { // the text on the drawing is light on the dark ground and dark on the light one
      const box = e.getBoundingClientRect(), top = stage.getBoundingClientRect(), here = pal.at((box.top + box.height / 2 - top.top) / top.height);
      e.classList.toggle("dark", here.dark);
      for (const [n, v] of [["--bike", here.bike], ["--free", here.free], ["--hot-now", here.hot]]) e.style.setProperty(n, css(v));
    }
    const now = (i) => game.now(i, t);
    view.fit(day, room(dt));
    view.draw({ t, day, game, pal, chosen, over, hint: card.hidden ? hint : null, offer, choice, given, now, still });
    controls();
    label(over ?? chosen ?? (card.hidden ? hint : null), now);
  }

  function controls() {
    const time = say.clock(day.from + t), n = game.count(t, true, list), m = game.count(t, false, list);
    put($("clock"), time);
    if (document.activeElement !== range || +range.value !== Math.floor(t / 60)) range.value = Math.floor(t / 60);
    range.setAttribute("aria-valuetext", `${time}, ${say.countLine(n, m, game.rewards.length, list?.length)}`);
    put($("count"), say.countLine(n, m, game.rewards.length, list?.length));
    put($("left"), say.scoreLine(game.left, game.rewards.length, game.saved()));
    put($("play"), playing && !done ? "Pause" : done ? "Again" : "Play");
    drawTicks();
  }

  /** The slider: one line for every minute, as high as the number of stations that are full or empty then. */
  function drawTicks() {
    const box = ticks.getBoundingClientRect(), D = Math.min(window.devicePixelRatio || 1, 2), W = Math.round(box.width * D), H = Math.round(box.height * D), c = ticks.getContext("2d");
    if (ticks.width !== W || ticks.height !== H) { ticks.width = W; ticks.height = H; }
    c.clearRect(0, 0, W, H);
    const n = real.length, step = W / n, top = Math.max(...real, ...mine, list ? 1 : 12), w = Math.max(1, Math.min(2 * D, step * 0.5)), high = (v) => 2 * D + (v / top) * (H - 5 * D);
    for (let m = 0; m < n; m++) {
      const x = (m + 0.5) * step - w / 2, past = m * 60 <= t, a = high(Math.min(real[m], mine[m])), b = high(real[m]);
      c.fillStyle = past ? "#e0560f" : "#c5cfe3"; c.fillRect(x, H - a, w, a);
      if (b > a) { c.fillStyle = past ? "#2457d6" : "#9db5ee"; c.fillRect(x, H - b, w, b - a); }
      if (mine[m] > real[m]) { c.fillStyle = past ? "#0f1b33" : "#8794b1"; c.fillRect(x, H - high(mine[m]), w, high(mine[m]) - b); }
    }
  }

  function label(i, now) {
    if (i === null || i === undefined || (i === chosen && !card.hidden)) { tag.hidden = true; return; }
    const n = now(i), p = view.spot(i), bad = n.state === "full" || n.state === "empty", tip = i === hint && over === null && chosen === null;
    tag.hidden = false;
    if (view.named && !tip) { tag.hidden = true; return; } // the names are part of the drawing
    const narrow = stage.clientWidth < 700, brief = !!view.named && (bad || narrow); // the racks say themselves what is wrong
    put(tag.children[0], view.named || (narrow && tip) ? "" : day.stations[i].name);
    put(tag.children[1], brief ? "Press to help" : tip ? say.hintLine(day, i, t, n) : say.stationLine(n));
    tag.classList.toggle("hot", bad && !brief);
    tag.classList.toggle("brief", brief);
    tag.classList.toggle("none", n.state === "empty");
    const W = stage.clientWidth, H = stage.clientHeight, w = tag.offsetWidth, h = tag.offsetHeight;
    let x = p.x + p.r + 12, y = p.y - h / 2;
    if (!narrow && x + w > W - 8) x = p.x - p.r - 12 - w;
    if (view.tip) [x, y] = view.tip(i, w, h);
    else if (narrow || x < 8) { x = Math.max(8, Math.min(W - w - 8, p.x - w / 2)); y = p.y + p.r + 14; } // on a phone it hangs under the station
    tag.style.transform = `translate(${x.toFixed(1)}px, ${Math.max(6, Math.min(H - h - 6, y)).toFixed(1)}px)`;
  }

  // ---------------------------------------------------------------- hands and keys
  const spot = (e) => { const box = canvas.getBoundingClientRect(); return view.hit(e.clientX - box.left, e.clientY - box.top); };
  canvas.addEventListener("pointermove", (e) => { if (e.pointerType === "touch") return; over = spot(e); canvas.style.cursor = over === null ? "" : "pointer"; });
  canvas.addEventListener("pointerleave", () => { over = null; });
  canvas.addEventListener("click", (e) => choose(spot(e)));
  canvas.addEventListener("keydown", (e) => {
    const go = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (go) {
      e.preventDefault();
      const from = view.spot(over ?? chosen ?? hint ?? 0);
      let next = null, least = 1e9;
      for (const s of day.stations) {
        const p = view.spot(s.i), dx = p.x - from.x, dy = p.y - from.y, ahead = dx * go[0] + dy * go[1], side = Math.abs(dx * go[1] + dy * go[0]);
        if (ahead > 2 && (view.seen?.(s.i) ?? true) && ahead + 2.2 * side < least) { least = ahead + 2.2 * side; next = s.i; }
      }
      if (next !== null) { over = next; put($("said"), `${day.stations[next].name}. ${say.stationLine(game.now(next, t))}`); }
    } else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(over ?? hint, true); }
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !card.hidden && near) close(); });
  range.addEventListener("input", () => { t = +range.value * 60; done = false; if (hold || chosen !== null) close(); });
  $("play").addEventListener("click", () => { if (done) again(0); else playing = !playing; });
  $("auto").addEventListener("click", play);
  days.forEach((b) => b.addEventListener("click", () => open(b.dataset.day).catch(() => put($("count"), "This day did not load. Please try again."))));
  // the drawing works as long as a part of it is on the screen, the time runs when a third of it is there
  new IntersectionObserver(([e]) => { near = e.isIntersecting; seen = e.intersectionRatio > 0.3; }, { threshold: [0, 0.3] }).observe(stage);

  await open(first);
  if (at !== null) { t = at * 60; playing = false; }
  step(performance.now(), 0); // the first picture at once, also where nobody sees it yet
  requestAnimationFrame(frame);
  return { get t() { return t; }, set t(v) { t = v; }, set playing(v) { playing = v; }, set speed(v) { speed = v; }, choose, give, close, open, play, get name() { return name; }, get game() { return game; }, get day() { return day; }, view };
}
