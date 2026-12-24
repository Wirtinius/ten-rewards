// The page: the racks by the trains first, the map of the city and the picture of the chain when somebody comes near them.
import { read, start } from "./app.js";
import { TERMINAL } from "./places.js";
import { racksView } from "./view-racks.js";
import { cityLine, stationLine, troubleLine } from "./words.js";

const section = (id) => document.getElementById(id);
/** A link to one minute of one day: ?day=wed-evening&t=95. Anything else in the address is ignored. */
const wanted = new URLSearchParams(location.search), minute = parseInt(wanted.get("t"), 10);
const linked = { day: section("game").querySelector(`[data-day="${CSS.escape(wanted.get("day") ?? "")}"]`)?.dataset.day ?? "wed-morning", at: minute >= 0 && minute <= 180 ? minute : null };
/** When the data does not load, there is a picture instead of the game. It is the same picture as without JavaScript. */
const instead = (root) => (error) => {
  console.error(error);
  const stage = root.querySelector("[data-stage]"), box = document.createElement("div"), note = document.createElement("p");
  box.innerHTML = stage.querySelector("noscript").textContent;
  note.className = "note";
  note.textContent = "The game did not load, this is a picture of it. Please load the page again.";
  stage.classList.add("failed");
  stage.prepend(...box.children);
  stage.append(note);
};
/** Calls load() once, a screen before the element is seen. */
const later = (e, load) => new IntersectionObserver((list, me) => { if (list.some((q) => q.isIntersecting)) { me.disconnect(); load(); } }, { rootMargin: "100% 0px" }).observe(e);

// ---------------------------------------------------------------- the six stations by the trains
const racks = (canvas) => {
  const view = racksView(canvas, TERMINAL);
  view.line = (day, i, t, now) => (now.state === "full" || now.state === "empty" ? troubleLine(day, i, t, now) : now.state !== "staffed" && innerWidth < 700 ? `${now.bikes} of ${now.docks}` : stationLine(now));
  return view;
};
start(section("game"), racks, {
  place: "terminal", spread: 0.05,
  ...linked,
  begin: { "wed-morning": 600, "wed-evening": 1320 }, // a few moments before the first station fills up
  lead: {
    "wed-morning": "On a weekday morning riders fill these six stations by the trains. You can ask ten of them to stop at another station nearby.",
    "wed-evening": "In the evening riders take the bikes away from the trains. You can ask ten of them to stop at another station nearby.",
    "sat-afternoon": "On this Saturday afternoon five of the six stations were full most of the time. You can ask ten riders to stop somewhere else.",
  },
  safe(stage, $) {
    const w = stage.clientWidth, intro = $("intro"), bottom = $("panel").offsetTop - 14, under = intro.offsetTop + intro.offsetHeight + 16, pad = intro.offsetLeft;
    if (w >= 1000) { const x = pad + intro.offsetWidth + (w >= 1200 ? 58 : 40); return { x, y: 92, w: w - x - pad, h: bottom - 92, rise: 0 }; }
    if (w > 700) return { x: pad + 4, y: under + 6, w: w - 2 * pad - 8, h: bottom - under - 6 };
    return { x: pad, y: under, w: w - 2 * pad, h: bottom - under };
  },
}).then((game) => { window.game = game; }, instead(section("game")));

// ---------------------------------------------------------------- the whole city
later(section("city"), async () => {
  const { mapView } = await import("./view-map.js");
  const map = (canvas) => {
    const view = mapView(canvas), fit = view.fit;
    view.fit = (day, safe) => {
      view.river = safe.crop ? null : { x: safe.x + safe.w * safe.name, y: safe.y + safe.h - 6 };
      view.corner = safe.crop ? null : { x: safe.x + safe.w - 86, y: safe.y + safe.h - 10 };
      fit(day, safe);
    };
    return view;
  };
  start(section("city"), map, {
    lead: cityLine,
    day: window.game?.name ?? linked.day, // the day that is on the first screen now
    safe(stage, $) {
      const w = stage.clientWidth, bottom = $("panel").offsetTop - 8;
      if (w > 700) return { x: 14, y: 58, w: w - 28, h: bottom - 58, wide: true, crop: false, name: 0.42 };
      return { x: 0, y: 48, w, h: bottom - 48, wide: false, crop: true };
    },
  }).then((city) => { window.city = city; }, instead(section("city")));
});

// ---------------------------------------------------------------- why the docks fill up
later(section("why"), async () => {
  const [{ startChain }, data] = await Promise.all([import("./view-chain.js"), read("chain")]);
  window.chain = startChain(document.querySelector("[data-chain]"), data);
});
