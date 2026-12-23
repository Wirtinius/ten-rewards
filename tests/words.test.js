import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { makeDay, makeGame } from "../public/js/engine.js";
import { onSmallMap } from "../public/js/view-map.js";
import * as say from "../public/js/words.js";

const read = (name) => JSON.parse(readFileSync(new URL(`../public/data/${name}.json`, import.meta.url)));
const day = makeDay(read("network"), read("wed-morning")), find = (name) => day.stations.find((s) => s.name === name).i;

test("one is one and two are two", () => {
  assert.equal(say.stationLine({ state: "ok", bikes: 1, docks: 3 }), "1 bike, 2 free docks");
  assert.equal(say.stationLine({ state: "ok", bikes: 2, docks: 3 }), "2 bikes, 1 free dock");
  assert.equal(say.stationLine({ state: "full", bikes: 8, docks: 8 }), "No free dock, 8 bikes");
  assert.equal(say.stationLine({ state: "empty", bikes: 0, docks: 1 }), "No bike, 1 free dock");
  assert.equal(say.minutes(1), "1 minute");
  assert.equal(say.minutes(47), "47 minutes");
});

test("the clock", () => {
  assert.equal(say.clock(7 * 3600 + 59), "7:00");
  assert.equal(say.clock(8 * 3600 + 4 * 60), "8:04");
  assert.equal(say.clock(16 * 3600), "16:00");
});

test("the count of stations", () => {
  assert.equal(say.countLine(1, 1, 0), "1 station is full or empty");
  assert.equal(say.countLine(13, 13, 0), "13 stations are full or empty");
  assert.equal(say.countLine(12, 15, 3), "12 stations are full or empty, 15 without rewards");
  assert.equal(say.countLine(1, 1, 0, 6), "1 of these 6 is full or empty");
  assert.equal(say.countLine(0, 2, 1, 6), "None of these 6 is full or empty, 2 without rewards");
});

test("the score", () => {
  assert.equal(say.scoreLine(10, 0, 0), "10 rewards left");
  assert.equal(say.scoreLine(1, 9, 210), "1 reward left, +210 minutes");
  assert.equal(say.scoreLine(0, 10, -3), "No rewards left, \u22123 minutes");
  assert.equal(say.scoreLine(9, 1, 0), "9 rewards left, 0 minutes");
});

test("a station says since when it is full, also in the last second", () => {
  const i = find("Hudson Pl & Hoboken Terminal"), game = makeGame(day);
  assert.match(say.troubleLine(day, i, 60 * 60, game.now(i, 60 * 60)), /^No free dock since 7:\d\d$/);
  assert.match(say.troubleLine(day, i, day.length, game.now(i, day.length)), /^No free dock since 9:\d\d$/);
});

test("the times in the explanation of a reward are the times of the station", () => {
  const i = find("City Hall - Washington St & 1 St"), game = makeGame(day), { trip, to } = game.offer(i, 3600).choices[0], reward = game.give(trip, to, 3600), text = say.resultLine(day, reward);
  assert.equal(text, "City Hall - Washington St & 1 St keeps a free dock. Without the reward it is full from 8:04 to 8:22. 2 St & Park Ave gets a bike. Without the reward there is none until 8:32.");
  assert.equal(reward.saved, 47);
  game.reset();
});

test("the page says how many stations a phone leaves out", () => {
  const page = readFileSync(new URL("../public/index.html", import.meta.url), "utf8"), left = day.stations.filter((s) => !onSmallMap(s));
  assert.ok(page.includes(`leaves out ${left.length} quiet stations in the south`));
  const rides = day.trips.filter((q) => left.some((s) => s.i === q.i || s.i === q.j)).length;
  assert.ok(rides / day.trips.length < 0.05, `${rides} of ${day.trips.length} rides`);
});

test("the first text of the city is the text for Wednesday morning", () => {
  const page = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
  assert.ok(page.includes(say.cityLine(day)));
});

test("every station and every minute has a sentence", () => {
  const game = makeGame(day);
  for (let t = 0; t <= day.length; t += 600) for (const s of day.stations) {
    const offer = game.offer(s.i, t), lines = [say.troubleLine(day, s.i, t, game.now(s.i, t)), say.askLine(offer), ...offer.choices.flatMap((o) => say.choiceLine(day, game, offer, o, t))];
    for (const l of lines) assert.ok(l.length > 3 && !/undefined|NaN|null|Infinity/.test(l), l);
  }
});

test("the hint says what is wrong or when it will be", () => {
  const i = find("City Hall - Washington St & 1 St"), game = makeGame(day), at = (m) => say.hintLine(day, i, m * 60, game.now(i, m * 60));
  assert.equal(at(66), "No free dock. Press to help");
  assert.match(at(61), /^Full in [34] min\. Press to help$/);
});
