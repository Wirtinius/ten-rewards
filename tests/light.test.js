import test from "node:test";
import assert from "node:assert/strict";
import { sun, lightAt, palette, luminance } from "../public/js/light.js";

/** The minute of the day when the upper edge of the sun crosses the horizon. */
function crossing(day, from, to) {
  for (let m = from; m < to; m++) if ((sun(day, m * 60).up + 0.833) * (sun(day, m * 60 + 60).up + 0.833) <= 0) return m;
}
const near = (minute, h, m) => assert.ok(Math.abs(minute - (h * 60 + m)) <= 2, `${Math.floor(minute / 60)}:${minute % 60}`);

test("sunrise and sunset are right for Jersey City on 21 October 2026", () => {
  near(crossing("2026-10-21", 300, 720), 7, 14);
  near(crossing("2026-10-21", 900, 1300), 18, 7);
});

test("the sun is in the south-east in the morning and in the south-west in the evening", () => {
  const { side: a } = sun("2026-10-21", 9 * 3600), { side: b } = sun("2026-10-21", 17 * 3600);
  assert.ok(a > 110 && a < 135 && b > 235 && b < 255);
});

test("light grows from night to day", () => {
  assert.equal(lightAt(-12), 0);
  assert.equal(lightAt(20), 1);
  for (let u = -8; u < 8; u++) assert.ok(lightAt(u + 1) >= lightAt(u));
});

test("the river side is lighter at sunrise, the far side at sunset", () => {
  const a = palette(0.5, 0.2, 100), b = palette(0.5, 0.2, 260);
  assert.ok(luminance(a.at(1).ground) > luminance(a.at(0).ground));
  assert.ok(luminance(b.at(1).ground) < luminance(b.at(0).ground));
});

test("the text always stands out from the ground", () => {
  const contrast = (p, q) => { const [a, b] = [luminance(p), luminance(q)].sort((x, y) => y - x); return (a + 0.05) / (b + 0.05); };
  for (let v = 0; v <= 1.0001; v += 0.01) { const c = palette(v, 0).at(0.5); assert.ok(contrast(c.ink, c.ground) >= 4, `light ${v.toFixed(2)}: ${contrast(c.ink, c.ground).toFixed(2)}`); }
});

test("bikes, full and empty stations stand out from the ground at any light", () => {
  const contrast = (p, q) => { const [a, b] = [luminance(p), luminance(q)].sort((x, y) => y - x); return (a + 0.05) / (b + 0.05); };
  let bike = 99, hot = 99;
  for (let v = 0; v <= 1.0001; v += 0.005) { const c = palette(v, 0).at(0.5); bike = Math.min(bike, contrast(c.bike, c.ground)); hot = Math.min(hot, contrast(c.hot, c.ground)); }
  assert.ok(bike >= 4, `bike ${bike.toFixed(2)}`);
  assert.ok(hot >= 2.2, `hot ${hot.toFixed(2)}`);
});
