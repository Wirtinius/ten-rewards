import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { build, piece } from "../tools/build_card.mjs";
import { makeDay, makeGame } from "../public/js/engine.js";

const json = (name) => JSON.parse(readFileSync(new URL(`../public/data/${name}.json`, import.meta.url)));
const small = piece(), card = { day: makeDay(small.network, small.morning) }, page = { day: makeDay(json("network"), json("wed-morning")) };
card.game = makeGame(card.day); page.game = makeGame(page.day);
const at = ({ day, game }, name, t) => { const { bikes, docks, state } = game.now(day.stations.find((s) => s.name === name).i, t); return { bikes, docks, state }; };

test("the card on the disk is made from the parts of today", () => {
  assert.equal(readFileSync(new URL("../card/bikes-card.js", import.meta.url), "utf8"), build(), "run: node tools/build_card.mjs");
});

test("the card is one small module that asks nobody for anything", () => {
  const code = build();
  assert.ok(Buffer.byteLength(code) < 300_000);
  assert.match(code, /^export default function/m);
  assert.doesNotMatch(code, /\bimport\b\s*[({"'\w*]|\bfetch\(|XMLHttpRequest|localStorage|https?:\/\/(?!data\.citybik\.es)/);
});

test("the four racks of the card hold the same bikes as the racks of the page", () => {
  for (const name of small.names) for (let t = 0; t <= page.day.length; t += 60) assert.deepEqual(at(card, name, t), at(page, name, t), `${name} at ${t}`);
});

test("the reward of the card is one of the best ten, saves 20 minutes there too, and all of them at the terminal", () => {
  const { t, k, to } = small.reward, ride = card.day.trips[k], [terminal] = small.names;
  assert.equal(card.day.stations[ride.j].name, terminal);
  const same = json("best").terminal["wed-morning"].rewards.find(([when, , end]) => when === t && page.day.stations[end].name === card.day.stations[to].name);
  assert.ok(same);
  const count = (side) => { let n = 0; for (let m = 0; m < side.day.length; m += 60) n += at(side, terminal, m).state === "full"; return n; };
  const before = count(card), mine = card.game.give(ride, to, t), real = page.game.give(page.day.trips[same[1]], same[2], t);
  assert.equal(mine.saved, 20);
  assert.equal(real.saved, 20);
  assert.equal(before - count(card), 20);
});
