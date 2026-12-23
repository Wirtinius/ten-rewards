import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { table, starts, ride, longRun, whole, moves } from "../public/js/chain.js";
import { WALK } from "../public/js/engine.js";
import { TERMINAL } from "../public/js/places.js";
import { chainLine } from "../public/js/words.js";

const file = (name) => readFileSync(new URL(`../public/${name}`, import.meta.url), "utf8"), json = (name) => JSON.parse(file(`data/${name}.json`));
const data = json("chain"), network = json("network"), shares = table(data.counts), docks = data.docks.map((n) => Math.round((100 * n) / data.bikes));
const sum = (list) => list.reduce((a, b) => a + b, 0), near = (a, b, by = 1e-9) => assert.ok(Math.abs(a - b) < by, `${a} and ${b}`);

test("every row of the table adds up to one, and the rides add up to the number on the page", () => {
  for (const row of shares) near(sum(row), 1);
  assert.equal(sum(data.counts.flat()), data.rides);
});

test("by the trains means at most 400 metres from one of the five train stations", () => {
  const trains = ["Hudson Pl & Hoboken Terminal", "Grove St PATH", "Exchange Pl", "Newport PATH", "Journal Square"].map((n) => network.stations.find((s) => s[0] === n));
  network.stations.forEach(([name, x, y], i) => assert.equal(data.place[i] === 0, trains.some((q) => Math.hypot(q[1] - x, q[2] - y) <= WALK), name));
  for (const name of TERMINAL) assert.equal(data.place[network.stations.findIndex((s) => s[0] === name)], 0, `${name} of the first game is one of them`);
});

test("the docks of the picture are the docks of Wednesday morning", () => {
  const day = json("wed-morning");
  assert.equal(sum(day.bikes), data.bikes);
  assert.deepEqual([0, 1, 2].map((p) => sum(day.docks.filter((_, i) => data.place[i] === p))), data.docks);
});

test("a ride loses no bike", () => {
  let now = starts(data.counts);
  for (let n = 0; n < 50; n++) { now = ride(now, shares); near(sum(now), 1); }
});

test("the long run is a balance: one more ride changes nothing, whatever the start was", () => {
  const end = longRun(shares);
  ride(end, shares).forEach((v, i) => near(v, end[i]));
  for (const from of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) {
    let now = from;
    for (let n = 0; n < 5; n++) now = ride(now, shares);
    now.forEach((v, i) => near(v, end[i], 0.01)); // five rides are enough, as the page says
  }
  // the same balance the other way round: what leaves the trains equals what comes to them
  near(end[0] * (1 - shares[0][0]), end[1] * shares[1][0] + end[2] * shares[2][0]);
});

test("whole numbers add up and are at most one away", () => {
  assert.deepEqual(whole([1, 1, 1], 100), [34, 33, 33]);
  assert.deepEqual(whole([0.5, 0.5], 1), [1, 0]);
  for (const row of shares) { const w = whole(row, 100); assert.equal(sum(w), 100); w.forEach((n, i) => assert.ok(Math.abs(n - 100 * row[i]) < 1)); }
});

test("the bikes of the picture move as the table says, and none is lost", () => {
  let now = starts(data.counts), before = whole(now, 100);
  for (let n = 0; n < 12; n++) {
    now = ride(now, shares);
    const after = whole(now, 100), m = moves(before, after, shares);
    m.forEach((row, a) => { assert.equal(sum(row), before[a]); row.forEach((v, b) => assert.ok(v >= 0 && Math.abs(v - before[a] * shares[a][b]) < 2)); });
    after.forEach((v, b) => assert.equal(sum(m.map((row) => row[b])), v));
    before = after;
  }
});

test("the numbers in the text of the page are the numbers of the chain", () => {
  const page = file("index.html"), first = whole(starts(data.counts), 100), second = whole(ride(starts(data.counts), shares), 100), hundred = shares.map((row) => whole(row, 100));
  const says = (text) => assert.ok(page.includes(text), text);
  says(`${data.days} weekday mornings of October 2026 together, ${data.rides.toLocaleString("en-US")} rides`);
  says(`Of 100 rides ${first[0]} begin by the trains, but ${second[0]} end there`);
  says(`Of 100 rides from Jersey City ${hundred[2][0]} end by the trains, ${hundred[2][2]} stay and ${hundred[2][1]} end in Hoboken`);
  says(`Of 100 rides from Hoboken ${hundred[1][0]} end by the trains, ${hundred[1][1]} stay and ${hundred[1][2]} end in Jersey City`);
  says(`Of 100 rides from the trains ${hundred[0][0]} stay there, ${hundred[0][1]} end in Hoboken and ${hundred[0][2]} in Jersey City`);
  says(`means ${data.place.filter((p) => p === 0).length} stations at most ${WALK} metres`);
  says(chainLine(0, first, docks));
});

test("the sentence under the button", () => {
  assert.equal(chainLine(0, [18, 40, 42], [48, 53, 106]), "Where the rides begin: 18 by the trains, 40 in Hoboken and 42 in Jersey City.");
  assert.equal(chainLine(1, [59, 24, 17], [48, 53, 106]), "After one ride: 59 by the trains, 24 in Hoboken and 17 in Jersey City. There are docks for 48 by the trains, so 11 bikes find no place.");
  assert.equal(chainLine(3, [49, 29, 22], [48, 53, 106]), "After 3 rides: 49 by the trains, 29 in Hoboken and 22 in Jersey City. There are docks for 48 by the trains, so one bike finds no place.");
  assert.match(chainLine(5, [48, 30, 22], [48, 53, 106]), /hardly change/);
  assert.doesNotMatch(chainLine(4, [47, 30, 23], [48, 53, 106]), /hardly change|no place/);
});
