import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { makeDay, makeGame, stateOf, lastBefore, WALK, REWARDS } from "../public/js/engine.js";

const read = (name) => JSON.parse(readFileSync(new URL(`../public/data/${name}.json`, import.meta.url)));
const network = read("network"), best = read("best"), WINDOWS = ["wed-morning", "wed-evening", "sat-afternoon"];
const sum = (list) => list.reduce((a, b) => a + b, 0);

test("lastBefore finds the last value that is not later", () => {
  assert.equal(lastBefore([0, 5, 9], -1), -1);
  assert.equal(lastBefore([0, 5, 9], 0), 0);
  assert.equal(lastBefore([0, 5, 9], 8), 1);
  assert.equal(lastBefore([0, 5, 9], 100), 2);
});

test("a station is full, empty, fine, closed or has staff", () => {
  assert.equal(stateOf({}, 5, 5), "full");
  assert.equal(stateOf({}, 0, 5), "empty");
  assert.equal(stateOf({}, 3, 5), "ok");
  assert.equal(stateOf({}, 0, 0), "closed");
  assert.equal(stateOf({ staffed: true }, 5, 5), "staffed");
});

for (const name of WINDOWS) {
  const data = read(name), day = makeDay(network, data);

  test(`${name}: bikes are never fewer than none and never more than docks`, () => {
    for (const s of day.stations) s.bikes.forEach((b, k) => assert.ok(b >= 0 && b <= s.docks[k], `${s.name}: ${b} of ${s.docks[k]}`));
  });

  test(`${name}: the page counts the same minutes as the Python script`, () => {
    let full = 0, empty = 0;
    const game = makeGame(day);
    for (let t = 0; t < day.length; t += 60) for (const s of day.stations) { const { state } = game.real(s.i, t); full += state === "full"; empty += state === "empty"; }
    assert.deepEqual([full, empty], data.facts.page);
  });

  test(`${name}: neighbours are within the walking distance, on both sides`, () => {
    for (const s of day.stations) for (const o of s.near) {
      assert.ok(o.m <= WALK);
      assert.ok(day.stations[o.i].near.some((q) => q.i === s.i));
    }
  });

  test(`${name}: every offer is about a rider who has not arrived yet and a station that can help`, () => {
    const game = makeGame(day);
    for (let t = 0; t < day.length; t += 300) for (const s of day.stations) {
      const offer = game.offer(s.i, t);
      assert.ok(offer.choices.length || offer.why);
      for (const { trip, to, m } of offer.choices) {
        assert.ok(trip.b > t && m <= WALK && to !== trip.j && to !== trip.i);
        const n = game.now(to, t);
        if (offer.help === "dock") assert.ok(trip.j === s.i && (n.state === "staffed" || n.docks - n.bikes >= 3));
        else assert.ok(to === s.i);
      }
    }
  });

  for (const place of ["city", "terminal"]) test(`${name}: the best ten for the ${place} save what best.json says, and the sum is a full recount`, () => {
    const game = makeGame(day), before = sum(game.perMinute(false)), { saved, rewards } = best[place][name];
    assert.equal(rewards.length, REWARDS);
    assert.deepEqual(rewards.map(([t]) => t), rewards.map(([t]) => t).sort((p, q) => p - q));
    for (const [t, k, to] of rewards) {
      const reward = game.give(day.trips[k], to, t);
      assert.ok(reward && t < day.trips[k].b);
      assert.ok(reward.saved > 0, `the reward at ${t} helps`);
    }
    assert.equal(game.saved(), saved);
    assert.equal(before - sum(game.perMinute()), saved);
    game.reset();
    assert.equal(sum(game.perMinute()), before);
    assert.equal(game.left, REWARDS);
  });

  test(`${name}: rewards given at random never lose or invent a bike, and the sum is a full recount`, () => {
    let seed = 7;
    const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let round = 0; round < 12; round++) {
      const game = makeGame(day), before = sum(game.perMinute(false));
      for (let t = 0; t < day.length && game.left; t += 120 + Math.floor(random() * 900)) {
        const offers = day.stations.map((s) => game.offer(s.i, t)).filter((o) => o.choices.length);
        if (!offers.length) continue;
        const { choices } = offers[Math.floor(random() * offers.length)], { trip, to } = choices[Math.floor(random() * choices.length)];
        const reward = game.give(trip, to, t);
        assert.equal(reward.changes[0].by + reward.changes[1].by, 0);
        assert.equal(game.give(trip, to, t), null); // nobody is asked twice
      }
      for (let t = 0; t < day.length; t += 60) for (const s of day.stations) { const n = game.now(s.i, t); assert.ok(n.bikes >= 0 && n.bikes <= n.docks); }
      assert.equal(before - sum(game.perMinute()), game.saved());
      game.reset();
    }
  });
}
