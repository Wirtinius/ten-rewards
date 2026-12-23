// Finds ten good rewards for every window, knowing the whole day in advance, and writes public/data/best.json.
//   1. One after another: try every possible reward, keep the one that saves the most minutes, repeat until there are ten.
//   2. Take out one of the ten, try every other reward in its place, keep the change if the ten save more.
//   3. Take out three at random, fill up again with steps 1 and 2, keep the result if it is better. Many rounds.
// The page gives them in the order of time, so in every step each of them has to help at the moment when it is given.
// This is a search, not a proof: there may be better tens.
import { readFileSync, writeFileSync } from "node:fs";
import { makeDay, makeGame, REWARDS } from "../public/js/engine.js";
import { TERMINAL } from "../public/js/places.js";

const folder = new URL("../public/data/", import.meta.url), read = (name) => JSON.parse(readFileSync(new URL(name + ".json", folder)));
const clock = (day, t) => `${Math.floor((day.from + t) / 3600)}:${String(Math.floor((day.from + t) / 60) % 60).padStart(2, "0")}`;
const network = read("network"), out = {}, ROUNDS = 60;

for (const place of ["city", "terminal"]) for (const name of ["wed-morning", "wed-evening", "sat-afternoon"]) {
  const day = makeDay(network, read(name)), game = makeGame(day);

  // every ride that can be sent to another station, at the latest minute at which that still saves the most
  const all = new Map();
  for (let t = 0; t < day.length; t += 60) for (const s of day.stations) if (place === "city" || TERMINAL.includes(s.name)) for (const { trip, to } of game.offer(s.i, t).choices) {
    const { saved } = game.plan(trip, to, t), key = trip.k * 1000 + to;
    if (saved > 0 && saved >= (all.get(key)?.saved ?? 0)) all.set(key, { t, trip, to, saved });
  }
  const tries = [...all.values()];

  /** Minutes that a list of rewards saves when it is given in the order of time, or -1 if one of them does not help. */
  const worth = (list) => {
    game.reset();
    for (const q of [...list].sort((a, b) => a.t - b.t || a.trip.k - b.trip.k)) if (!(game.give(q.trip, q.to, q.t)?.saved > 0)) return -1;
    return game.saved();
  };
  const improve = (rest, than) => {
    let best = null, most = than;
    for (const q of tries) {
      if (rest.some((r) => r.trip === q.trip)) continue;
      const n = worth([...rest, q]);
      if (n > most) { most = n; best = q; }
    }
    return best && { list: [...rest, best], saved: most };
  };

  /** Steps 1 and 2 from a given beginning. */
  const climb = (now) => {
    for (;;) {
      const more = now.list.length < REWARDS && improve(now.list, now.saved);
      const next = more || now.list.map((r) => improve(now.list.filter((q) => q !== r), now.saved)).filter(Boolean).sort((p, q) => q.saved - p.saved)[0];
      if (!next) return now;
      now = next;
    }
  };
  let seed = 11;
  const random = (n) => (seed = (seed * 16807) % 2147483647) % n;
  let now = climb({ list: [], saved: 0 });
  for (let round = 0; round < ROUNDS; round++) {
    const rest = [...now.list];
    for (let n = 0; n < 3; n++) rest.splice(random(rest.length), 1);
    const saved = worth(rest);
    if (saved < 0) continue;
    const next = climb({ list: rest, saved });
    if (next.saved > now.saved || (next.saved === now.saved && next.list.length > now.list.length)) now = next;
  }
  const rewards = now.list.sort((a, b) => a.t - b.t || a.trip.k - b.trip.k);
  (out[place] ??= {})[name] = { saved: worth(rewards), rewards: rewards.map((q) => [q.t, q.trip.k, q.to]) };
  console.log(place, name, "tried", tries.length, "|", rewards.length, "rewards save", out[place][name].saved, "minutes:", rewards.map((q) => `${clock(day, q.t)} ${day.stations[q.to].name}`).join("; "));
}
writeFileSync(new URL("best.json", folder), JSON.stringify(out));
