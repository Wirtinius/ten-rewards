// The live card for the home page: four racks by the trains from 8:12 to 8:48, and one reward at 8:26.
// `export default function (stage)` draws into the given element. It stops when nobody sees it, and it stands still for
// people who asked for less motion. Built into one file by tools/build_card.mjs, which also puts DATA here.
import { makeDay, makeGame } from "../public/js/engine.js";
import { css, lightAt, palette, sun } from "../public/js/light.js";
import { racksView } from "../public/js/view-racks.js";
import { clock } from "../public/js/words.js";

const BEGIN = 72 * 60, END = 108 * 60; // seconds after 7:00
const SPEED = 120, SLOW = 25, FADE = 80; // seconds of the day in one second, the same while the reward is shown, and the soft cut of the loop

/** What is written next to the clock, the longest first. The card takes the first one that fits. */
export function cardLines(full, all, saved) {
  if (saved) return [`One reward keeps a dock free for ${saved} more minutes`, `One reward: ${saved} more minutes with a free dock`, `One reward: +${saved} minutes`, `+${saved} minutes`];
  if (!full) return ["Riders come to the trains", ""];
  return [`${full} of these ${all} stations ${full === 1 ? "has" : "have"} no free dock`, `${full} of ${all} ${full === 1 ? "is" : "are"} full`, ""];
}

export default function (stage) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, button = still ? null : stage.querySelector("button.tool");
  const canvas = stage.querySelector("canvas") ?? document.createElement("canvas"), c = canvas.getContext("2d");
  if (!canvas.parentNode) stage.prepend(canvas); // first, so that buttons and links of the page lie on top
  Object.assign(canvas.style, { position: "absolute", inset: 0, width: "100%", height: "100%" });
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "Four bike racks by the trains in Hoboken on a Wednesday morning. They fill up. One rider gets a reward and stops at another station, so one dock stays free.");
  const day = makeDay(DATA.network, DATA.morning), game = makeGame(day), view = racksView(canvas, DATA.names), family = getComputedStyle(stage).fontFamily;
  let t = still ? DATA.reward.t + 60 : BEGIN + FADE, given = null, paused = still, seen = false, running = false, last = 0, W = 0, H = 0, right = 0, line = 0;
  if (button) button.hidden = false;
  view.line = (d, i, at, now) => (now.state === "full" ? "No free dock" : now.state === "staffed" ? (W < 480 ? "Staffed" : "Staff take the bikes here") : `${now.bikes} of ${now.docks}`);

  /** The size of the card, and the button when it stands at the bottom: the words are on its line and end before it. */
  function measure() {
    const box = stage.getBoundingClientRect(), b = button?.getBoundingClientRect(), low = b && b.top > box.top + box.height / 2;
    W = box.width; H = box.height;
    right = low ? b.left - box.left - 14 : W - 16;
    line = low ? (b.top + b.bottom) / 2 - box.top : H - 28;
    if (W && H) draw();
  }

  function draw() {
    if (!given && t >= DATA.reward.t) given = game.give(day.trips[DATA.reward.k], DATA.reward.to, DATA.reward.t);
    const D = Math.min(window.devicePixelRatio || 1, 2), side = W < 480 ? 16 : W < 648 ? 24 : 44, telling = given && t < DATA.reward.t + 7 * 60;
    const { up, side: from } = sun(day.day, day.from + t), pal = palette(lightAt(up), 0.05, from), here = pal.at(1), now = (i) => game.now(i, t);
    view.fit(day, { x: side, y: 14, w: W - 2 * side, h: line - 26 - 14, rise: 0.5 });
    view.draw({ t, day, game, pal, chosen: null, over: null, hint: null, offer: null, choice: null, given: telling ? given : null, now, still });
    c.save(); c.scale(D, D);
    const part = still ? 1 : Math.min(1, (t - BEGIN) / FADE, (END - t) / FADE);
    if (part < 1) { c.globalAlpha = 1 - Math.max(0, part); c.fillStyle = css(here.ground); c.fillRect(0, 0, W, line - 26); c.globalAlpha = 1; }
    c.fillStyle = css(here.ink); c.textAlign = "left"; c.textBaseline = "alphabetic";
    c.font = `700 ${W < 480 ? 20 : 24}px ${family}`;
    c.fillText(clock(day.from + t), side, line + (W < 480 ? 7 : 8));
    const x = side + c.measureText("8:88").width + 14;
    c.font = `500 ${W < 480 ? 13 : 15}px ${family}`;
    const full = view.stations.filter((i) => now(i).state === "full").length;
    c.fillText(cardLines(full, DATA.names.length, telling ? given.saved : 0).find((w) => x + c.measureText(w).width <= right) ?? "", x, line + 6);
    c.restore();
  }

  function frame(at) {
    const dt = Math.min(0.05, (at - last) / 1000 || 0);
    last = at;
    running = seen && !paused;
    if (!running) return;
    t += dt * (given && t < DATA.reward.t + 90 ? SLOW : SPEED);
    if (t >= END) { t = BEGIN; given = null; game.reset(); }
    draw();
    requestAnimationFrame(frame);
  }
  const go = () => { if (!running && seen && !paused) { running = true; last = performance.now(); requestAnimationFrame(frame); } };
  if (button) button.onclick = (e) => { e.preventDefault(); paused = !paused; button.textContent = paused ? "Play" : "Pause"; go(); };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }).observe(stage);
  new ResizeObserver(measure).observe(stage);
  measure();
  document.fonts?.ready.then(measure);
  stage.classList.add("on");
}
