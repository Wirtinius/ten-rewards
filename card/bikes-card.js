// Built by tools/build_card.mjs, change the parts and not this file. Stations: ODbL 1.0, Bike-share data by CityBikes
// contributors and available from https://data.citybik.es.
const DATA = {"names":["Hudson Pl & Hoboken Terminal","South Waterfront Walkway - Sinatra Dr & 1 St","River St & 1 St","Newark St & Washington St"],"network":{"stations":[["Hudson Pl & Hoboken Terminal",5883,4851],["South Waterfront Walkway - Sinatra Dr & 1 St",5933,4983],["River St & 1 St",5842,5009],["Newark St & Washington St",5670,4964],["",5986,6430],["",4961,5184],["",5366,5808],["",6000,5668],["",6034,6936],["",6250,6499],["",4762,5046],["",4021,4738],["",4899,5668],["",5466,5922],["",5251,6426],["",5468,6642],["",5898,5985],["",5539,6227],["",4690,5408],["",4566,5800],["",5965,5409],["",5264,5033],["",5073,6033],["",5558,5615],["",5315,5570],["",6222,6762],["",5429,3897],["",5164,5298],["",4865,6289],["",5611,6887],["",2841,4318],["",4315,4785],["",5036,6199],["",4003,3557],["",5067,3218],["",3445,5977],["",5379,2688],["",3850,5052],["",4432,3681],["",4250,2924],["",2631,5064]]},"morning":{"day":"2026-10-21","hours":[7,10],"staffed":[2],"bikes":[23,1,13,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"docks":[34,27,24,24,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"trips":[-34858,71244,0,4,-299,356,5,0,-105,916,1,6,-87,141,7,2,-14,387,2,8,1,320,9,0,15,238,10,3,122,232,6,2,168,305,2,9,195,556,11,3,225,355,4,0,305,290,12,0,349,522,1,8,386,340,13,3,558,480,14,3,623,451,15,0,725,192,16,2,793,357,17,2,829,357,18,0,833,179,5,3,1044,467,19,2,1112,145,20,0,1116,148,2,21,1123,201,0,7,1137,468,22,0,1161,219,16,2,1222,276,12,3,1253,436,14,2,1266,300,9,0,1297,273,23,2,1362,126,20,0,1444,468,12,2,1556,240,24,2,1600,402,25,3,1607,446,9,0,1623,229,16,0,1796,343,12,2,1910,262,4,1,1919,247,17,2,1951,190,24,3,2075,255,24,3,2088,317,17,3,2131,201,10,3,2133,253,9,1,2190,201,5,3,2191,321,10,1,2218,371,9,2,2236,280,9,2,2240,283,25,1,2389,402,2,26,2521,167,5,2,2537,289,6,1,2590,177,21,2,2604,177,20,1,2650,262,6,2,2658,205,27,2,2695,327,5,2,2707,214,5,3,2724,284,23,1,2781,374,28,2,2844,433,24,1,2850,303,4,2,2865,687,28,2,2877,252,18,2,3009,248,7,1,3080,468,9,1,3115,301,9,2,3266,265,25,1,3297,149,20,0,3303,258,25,2,3306,252,9,1,3343,465,25,1,3431,211,0,20,3474,214,24,1,3477,287,27,3,3495,557,19,2,3529,446,29,2,3624,361,9,1,3636,417,18,3,3651,1063,30,2,3820,201,23,2,3879,361,31,3,3897,274,1,24,3929,487,19,3,3938,116,20,1,3985,260,25,1,4018,338,18,2,4021,383,0,23,4063,2002,27,2,4082,325,17,1,4088,307,1,17,4095,346,13,2,4109,352,13,3,4151,446,3,11,4152,300,23,3,4246,209,27,3,4271,489,14,3,4308,334,23,0,4324,653,29,1,4381,303,24,2,4417,470,6,0,4480,284,16,3,4488,323,4,1,4506,460,29,1,4586,372,0,23,4591,335,8,1,4658,433,29,2,4686,203,16,1,4759,465,8,0,4821,360,17,2,4835,312,2,32,4887,829,1,2,4935,374,13,2,5208,360,0,20,5227,495,22,2,5279,189,2,23,5290,273,13,2,5296,264,25,2,5562,241,23,2,5572,148,20,2,5585,370,22,2,5665,1196,33,2,5747,454,22,2,5749,411,13,2,5881,397,17,3,5908,387,2,4,5928,254,21,2,6023,808,2,34,6024,263,25,2,6077,596,9,0,6085,110,20,2,6093,426,10,2,6118,498,25,0,6242,385,25,2,6254,730,35,2,6263,1240,29,2,6268,279,3,18,6308,357,10,2,6333,378,32,2,6370,297,27,0,6446,398,0,4,6544,269,13,2,6556,312,10,0,6558,397,14,2,6573,1270,36,2,6634,276,0,21,6639,158,0,20,6794,323,9,2,6831,385,18,2,6856,274,0,16,6863,376,4,0,6974,1882,4,2,7134,305,10,2,7185,357,0,23,7242,496,15,2,7580,185,3,10,7604,715,23,2,7657,505,32,2,7664,202,2,7,7695,260,1,7,7708,368,0,9,7826,311,23,3,7883,104,0,20,7927,362,4,2,7945,175,0,7,8010,240,16,0,8032,607,14,0,8085,583,8,2,8195,580,37,3,8220,142,20,2,8304,479,31,2,8433,294,3,17,8478,418,9,0,8566,249,9,1,8579,779,38,0,8859,829,39,2,8927,1159,40,0,9050,441,31,2,9345,556,31,2,9352,186,0,7,9398,268,16,2,9424,421,22,2,9683,552,0,13,9891,218,0,7,9896,273,16,2,10088,273,2,25,10103,130,20,0,10111,197,0,7,10226,255,7,0,10418,376,31,2,10574,498,17,2,10613,363,32,2],"other":[121,1,1,0,300,2,-3,0,301,1,2,0,480,2,0,-1,541,1,1,0,600,2,-1,0,720,2,-1,0,721,1,1,0,840,2,0,-14,901,2,0,1,961,1,1,0,1020,2,-1,-1,1320,0,0,-1,1380,2,-1,0,1381,0,0,1,1501,2,0,1,1501,1,1,0,1561,2,0,1,1681,2,0,1,1800,2,-2,-1,1801,2,0,1,2160,2,-3,-1,2220,2,-1,-1,2400,2,-1,-1,2640,2,-1,0,2640,1,0,-1,2641,1,0,1,2700,2,-1,0,2760,1,0,-1,2820,2,-1,0,2821,1,0,1,2880,2,-1,0,2940,2,-1,0,3060,2,-1,0,3060,1,0,-1,3061,1,0,1,3121,2,0,3,3300,2,-1,-1,3360,2,-1,-1,3420,2,-1,0,3480,2,-1,-1,3600,2,-2,0,4020,2,-1,0,4080,2,-2,0,4380,2,-1,0,4500,2,-1,0,4681,2,0,1,4740,2,-1,0,4860,2,0,-1,4980,2,-1,0,5161,2,0,1,5280,2,-1,-1,5580,2,-2,0,5760,2,-3,0,5761,2,0,1,5940,2,-1,-1,6180,2,-1,0,6240,2,-3,0,6300,2,-1,0,6540,2,-1,0,6660,2,-1,0,6720,2,-2,0,6840,2,-1,0,6900,2,-1,0,6960,2,-1,0,7020,2,-1,0,7140,2,-1,0,7260,2,-1,0,7381,2,0,1,7500,2,-1,-1,7501,2,0,1,7680,2,0,-1,7740,2,-1,0,7860,2,-1,0,7980,3,-1,-1,8220,2,-1,0,8340,2,-2,0,8400,2,-1,0,8520,3,-1,-1,8700,2,-1,0,8820,2,-1,0,8880,2,-1,0,9540,2,-1,0,9720,2,-2,0,9900,2,-1,0,9901,2,0,1,10020,2,-1,-1,10260,1,-1,-1,10380,1,-1,-1,10800,2,-1,0]},"reward":{"t":5160,"k":108,"to":2}};
// ---- public/js/engine.js
// The day as data: how many bikes every station has at any second, who is riding where, and what a reward changes.
// No drawing and no DOM here, so all of it can be tested with `npm test`.

const WALK = 400; // metres in a straight line between the two stations
const REWARDS = 10;
const SOON = 60; // seconds: a rider who arrives sooner cannot be asked any more
const AHEAD = 25 * 60; // seconds: how far ahead we look for the next rider

/** Last index in the sorted array `list` with list[index] <= t, or -1. */
function lastBefore(list, t) {
  let lo = 0, hi = list.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (list[mid] <= t) lo = mid + 1;
    else hi = mid;
  }
  return lo - 1;
}

/** Joins the map of the stations and one time window into a day that can be asked about any second. */
function makeDay(network, window) {
  const length = (window.hours[1] - window.hours[0]) * 3600;
  const stations = network.stations.map(([name, x, y], i) => ({ i, name, x, y, staffed: window.staffed.includes(i) }));
  const metres = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const trips = [], changes = stations.map(() => []);
  for (let k = 0; k < window.trips.length; k += 4) {
    const [a, lasts, i, j] = window.trips.slice(k, k + 4);
    const trip = { k: trips.length, a, b: a + lasts, i, j };
    trips.push(trip);
    if (a > 0) changes[i].push([a, -1, 0]);
    if (trip.b <= length) changes[j].push([trip.b, 1, 0]);
  }
  for (let k = 0; k < window.other.length; k += 4) {
    const [t, s, bikes, docks] = window.other.slice(k, k + 4);
    changes[s].push([t, bikes, docks]);
  }
  for (const s of stations) {
    s.times = [0];
    s.bikes = [window.bikes[s.i]];
    s.docks = [window.docks[s.i]];
    let b = s.bikes[0], d = s.docks[0];
    for (const [t, db, dd] of changes[s.i].sort((p, q) => p[0] - q[0])) {
      b += db;
      d += dd;
      if (t !== s.times.at(-1)) {
        s.times.push(t);
        s.bikes.push(0);
        s.docks.push(0);
      }
      s.docks[s.docks.length - 1] = Math.max(0, d);
      s.bikes[s.bikes.length - 1] = Math.max(0, Math.min(b, d));
    }
    s.near = stations.filter((o) => o !== s && metres(o, s) <= WALK).map((o) => ({ i: o.i, m: Math.round(metres(o, s)) })).sort((p, q) => p.m - q.m);
    s.arrivals = trips.filter((q) => q.j === s.i && q.i !== q.j).sort((p, q) => p.b - q.b);
    s.troubles = troubles(s, length);
  }
  return { ...window, from: window.hours[0] * 3600, length, stations, trips, metres };
}

/** 'full', 'empty', 'ok', 'staffed' (people take the extra bikes by hand) or 'closed' (switched off). */
function stateOf(station, bikes, docks) {
  if (docks <= 0) return "closed";
  if (station.staffed) return "staffed";
  return bikes >= docks ? "full" : bikes <= 0 ? "empty" : "ok";
}

/** The times when the station had no free dock or no bike: { kind, start, end }, in seconds. */
function troubles(station, length) {
  const out = [];
  station.times.forEach((t, k) => {
    const kind = stateOf(station, station.bikes[k], station.docks[k]);
    const last = out.at(-1), end = station.times[k + 1] ?? length;
    if (kind !== "full" && kind !== "empty") return;
    if (last && last.kind === kind && last.end === t) last.end = end;
    else out.push({ kind, start: t, end });
  });
  return out.filter((q) => q.end > q.start);
}

/**
 * The same day with the rewards of the visitor. A reward moves the end of one ride from station `from` to station `to`,
 * so one of them has a bike less and the other one a bike more. Everything else stays as it was.
 *
 * How long does this difference last? Until the station is full or empty in real life the next time. If the difference
 * helps there (a free dock while the station would be full, a bike while it would be empty), it counts until the station
 * would have recovered anyway. If it does not help, it ends there: a full station cannot take one bike more.
 */
function makeGame(day) {
  const rewards = [];
  const taken = new Set(); // rides that already got a reward
  const at = (i, t) => {
    const s = day.stations[i], k = Math.max(0, lastBefore(s.times, t));
    return [s.bikes[k], s.docks[k]];
  };
  const shift = (i, t) => {
    let n = 0;
    for (const r of rewards) for (const c of r.changes) if (c.i === i && c.start <= t && t < c.end) n += c.by;
    return n;
  };
  const real = (i, t) => {
    const [bikes, docks] = at(i, t);
    return { bikes, docks, state: stateOf(day.stations[i], bikes, docks) };
  };
  const now = (i, t) => {
    const [bikes, docks] = at(i, t), n = Math.max(0, Math.min(docks, bikes + shift(i, t)));
    return { bikes: n, docks, state: stateOf(day.stations[i], n, docks) };
  };

  /** Where the bike of a ride is at time t. A rewarded ride turns to the new station when the reward is given. */
  function place(trip, t) {
    const from = day.stations[trip.i], to = day.stations[trip.j], r = trip.reward;
    if (r && t >= r.at) {
      const end = day.stations[r.to], u = Math.max(0, Math.min(1, (t - r.start) / (r.arrives - r.start)));
      return { x: r.x + (end.x - r.x) * u, y: r.y + (end.y - r.y) * u };
    }
    const u = Math.max(0, Math.min(1, (t - trip.a) / (trip.b - trip.a)));
    return { x: from.x + (to.x - from.x) * u, y: from.y + (to.y - from.y) * u };
  }
  const end = (trip) => (trip.reward ? trip.reward.arrives : trip.b);
  const riding = (t) => day.trips.filter((q) => q.i !== q.j && q.a <= t && t < end(q));

  /** One bike more (by = 1) or less (by = -1) at station i from second `start`, and how long that matters. */
  function change(i, by, start) {
    const solved = new Set(rewards.flatMap((r) => r.changes.map((c) => c.solves)));
    const next = day.stations[i].troubles.find((q) => q.end > start && !solved.has(q));
    const helps = next && next.kind === (by > 0 ? "empty" : "full");
    return { i, by, start, end: !next ? Infinity : helps ? next.end : Math.max(start, next.start), solves: helps ? next : null };
  }

  /** Riders who will soon end at station j, first the one who comes first. */
  const coming = (j, t) => day.stations[j].arrivals.filter((q) => !taken.has(q.k) && q.b > t + SOON && q.b < t + AHEAD);

  /**
   * What can be done for station i at time t?
   *   more than half full: its next rider can stop at a neighbour, and a dock stays free;
   *   less than half full: a rider on the way to a neighbour can stop here, and brings a bike.
   * A neighbour with staff can always take one more bike or spare one.
   * Returns { i, help: 'dock' | 'bike', choices: [{ trip, to, m }] } or { i, why } when nothing can be done.
   */
  function offer(i, t) {
    const s = day.stations[i], { bikes, docks, state } = now(i, t);
    if (state === "closed" || state === "staffed") return { i, why: state, choices: [] };
    const help = bikes / docks > 0.5 ? "dock" : "bike";
    const near = s.near.map((o) => ({ ...o, ...now(o.i, t) })).filter((o) => o.docks > 0);
    let choices, why;
    if (help === "dock") {
      const trip = coming(i, t)[0];
      const full = (o) => (o.state === "staffed" ? 0.5 : o.bikes / o.docks);
      choices = trip ? near.filter((o) => (o.state === "staffed" || o.docks - o.bikes >= 3) && o.i !== trip.i).sort((p, q) => full(p) - full(q)).map((o) => ({ trip, to: o.i, m: o.m })) : [];
      why = trip ? "nowhere" : "nobody";
    } else {
      choices = near.filter((o) => o.state === "staffed" || o.bikes >= 3).flatMap((o) => coming(o.i, t).slice(0, 1).map((trip) => ({ trip, to: i, m: o.m }))).filter((o) => o.trip.i !== i).sort((p, q) => p.trip.b - q.trip.b);
      why = "nobody";
    }
    return choices.length ? { i, help, choices: choices.slice(0, 3) } : { i, help, why, choices };
  }

  /** What would change if `trip` ended at station `to`? The reward is decided at second t. */
  function plan(trip, to, t) {
    const p = t > trip.a ? place(trip, t) : day.stations[trip.i], start = Math.max(t, trip.a);
    const speed = day.metres(day.stations[trip.i], day.stations[trip.j]) / (trip.b - trip.a);
    const arrives = Math.round(start + Math.max(20, day.metres(p, day.stations[to]) / speed));
    const changes = [change(trip.j, -1, trip.b), change(to, 1, arrives)];
    const saved = -changes.reduce((sum, c) => sum + troubleMinutes(c.i, [c]) - troubleMinutes(c.i, []), 0);
    return { trip, from: trip.j, to, at: t, start, x: p.x, y: p.y, arrives, changes, saved };
  }

  /** Gives the reward. Returns what it changed, or null when there is nothing left to give. */
  function give(trip, to, t) {
    if (rewards.length >= REWARDS || taken.has(trip.k)) return null;
    const reward = { n: rewards.length + 1, ...plan(trip, to, t) };
    trip.reward = reward;
    taken.add(trip.k);
    rewards.push(reward);
    return reward;
  }

  /** Minutes in which station i is full or empty, with the rewards so far and with `extra` changes. */
  function troubleMinutes(i, extra = []) {
    const s = day.stations[i], mine = rewards.flatMap((r) => r.changes.filter((c) => c.i === i)).concat(extra);
    let n = 0;
    for (let t = 0, k = 0; t < day.length; t += 60) {
      while (s.times[k + 1] <= t) k++;
      let by = 0;
      for (const c of mine) if (c.start <= t && t < c.end) by += c.by;
      n += bad(stateOf(s, Math.max(0, Math.min(s.docks[k], s.bikes[k] + by)), s.docks[k]));
    }
    return n;
  }

  const all = day.stations.map((s) => s.i);
  /** How many stations of the list are full or empty at second t, with the rewards or without them. */
  const count = (t, withRewards = true, list = all) => list.reduce((n, i) => n + bad((withRewards ? now : real)(i, t).state), 0);
  /** The same for every minute of the day. */
  function perMinute(withRewards = true, list = all) {
    const out = [];
    for (let t = 0; t < day.length; t += 60) out.push(count(t, withRewards, list));
    return out;
  }
  const bad = (state) => (state === "full" || state === "empty" ? 1 : 0);
  const saved = () => rewards.reduce((n, r) => n + r.saved, 0);

  function reset() {
    for (const r of rewards) delete r.trip.reward;
    rewards.length = 0;
    taken.clear();
  }
  return { day, rewards, now, real, place, riding, offer, plan, give, reset, count, perMinute, saved, get left() { return REWARDS - rewards.length; } };
}

// ---- public/js/light.js
// The light of the day: where the sun really stood over the Hudson at that second, and the colours that follow from it.

const RAD = Math.PI / 180;
const PLACE = { lat: 40.73, lon: -74.04, zone: -4 }; // Jersey City; New York time in October is UTC-4

/** Height of the sun over the horizon and its direction (0 = north, 90 = east), in degrees. */
function sun(day, seconds, { lat, lon, zone } = PLACE) {
  const n = Date.parse(day + "T00:00:00Z") / 86400000 + 2440587.5 - 2451545 + (seconds / 3600 - zone) / 24;
  const g = (357.528 + 0.9856003 * n) * RAD;
  const l = (280.46 + 0.9856474 * n + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD;
  const tilt = 23.439 * RAD;
  const right = Math.atan2(Math.cos(tilt) * Math.sin(l), Math.cos(l)), decl = Math.asin(Math.sin(tilt) * Math.sin(l));
  const hour = ((18.697374558 + 24.06570982441908 * n) * 15 + lon) * RAD - right;
  const up = Math.asin(Math.sin(lat * RAD) * Math.sin(decl) + Math.cos(lat * RAD) * Math.cos(decl) * Math.cos(hour));
  const side = Math.atan2(-Math.sin(hour), Math.tan(decl) * Math.cos(lat * RAD) - Math.sin(lat * RAD) * Math.cos(hour));
  return { up: up / RAD, side: (side / RAD + 360) % 360 };
}

const clamp = (v) => Math.max(0, Math.min(1, v));
/** 0 = night, 1 = full day. Dark until the sun is 7 degrees under the horizon, day when it is 6 degrees over it. */
function lightAt(up) {
  const u = clamp((up + 7) / 13);
  return u * u * (3 - 2 * u);
}

// ---------------------------------------------------------------- colours, mixed in OKLab so that the middle stays clean
const hex = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255);
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const gam = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
function toLab([r, g, b]) {
  [r, g, b] = [lin(r), lin(g), lin(b)];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function toRgb([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map((v) => clamp(gam(clamp(v))));
}
/** A dashed arrow from (x, y) to (u, v), a little bent. `size` is the length of its head. */
function arrow(c, [x, y], [u, v], size, bend = 0.18) {
  const mx = (x + u) / 2 - (v - y) * bend, my = (y + v) / 2 + (u - x) * bend, a = Math.atan2(v - my, u - mx);
  c.setLineDash([size * 0.8, size * 0.7]); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(mx, my, u - Math.cos(a) * size * 0.5, v - Math.sin(a) * size * 0.5); c.stroke(); c.setLineDash([]);
  c.beginPath(); c.moveTo(u - Math.cos(a - 0.45) * size, v - Math.sin(a - 0.45) * size); c.lineTo(u, v); c.lineTo(u - Math.cos(a + 0.45) * size, v - Math.sin(a + 0.45) * size); c.stroke();
}
const css = (rgb, a = 1) => `rgba(${rgb.map((v) => Math.round(v * 255)).join(",")},${a})`;
/** A colour scale: ramp([[0, "#101a33"], [1, "#f5f7fc"]]) returns a function light -> [r, g, b]. */
function ramp(stops) {
  const list = stops.map(([at, colour]) => [at, toLab(hex(colour))]);
  return (v) => {
    const k = Math.max(1, list.findIndex(([at]) => at >= v)), [a, p] = list[k - 1], [b, q] = v >= list.at(-1)[0] ? list.at(-1) : list[k];
    const u = b === a ? 1 : clamp((v - a) / (b - a));
    return toRgb(p.map((x, i) => x + (q[i] - x) * u));
  };
}
const luminance = (rgb) => 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);

// Two sets of colours: light marks on the dark ground of the night and dark marks on the light ground of the day.
// They change places at once, like street lamps, so that no mark is ever as grey as the ground behind it.
const SWITCH = 0.47, INK = hex("#0f1b33"), WHITE = [1, 1, 1];
const two = (night, day) => { const a = ramp(night), b = ramp(day); return (v) => (v < SWITCH ? a(v) : b(v)); };
const GROUND = ramp([[0, "#111c37"], [0.2, "#1d2d55"], [SWITCH, "#5f7bbb"], [0.55, "#8ba4dd"], [0.75, "#c9d6f2"], [1, "#f5f7fc"]]);
const LINE = two([[0, "#33456f"], [0.2, "#40558a"], [SWITCH, "#8aa2dc"]], [[SWITCH, "#4a66ab"], [0.75, "#9fb3e2"], [1, "#a9b9db"]]);
const FREE = two([[0, "#4a5d8c"], [0.2, "#5a70a6"], [SWITCH, "#a9bdf0"]], [[SWITCH, "#3a5297"], [0.55, "#5f7bc0"], [0.75, "#a3b5df"], [1, "#bac8e4"]]);
const BIKE = two([[0, "#8db0ff"], [0.2, "#b3caff"], [0.35, "#ffffff"], [SWITCH, "#ffffff"]], [[SWITCH, "#0c1a42"], [0.6, "#143a9c"], [1, "#2457d6"]]);
const HOT = two([[0, "#ff7d3a"], [0.3, "#ff9358"], [SWITCH, "#ffb48a"]], [[SWITCH, "#7a2400"], [0.62, "#b03f08"], [0.85, "#e0560f"], [1, "#e0560f"]]);

function colours(light) {
  return { light, dark: light < SWITCH, ground: GROUND(light), line: LINE(light), free: FREE(light), bike: BIKE(light), hot: HOT(light), ink: light < SWITCH ? WHITE : INK };
}
/**
 * The colours of one moment. In the morning the sun is over the river, in the evening it is behind the hills on the other
 * side, so one end of the city is lighter than the other: at(0) is the far side in the west, at(1) is the river in the east.
 * `spread` says how big the difference is at dawn (there is none at night and at noon), `side` is the direction of the sun.
 */
function palette(light, spread = 0.2, side = 90) {
  const lean = spread * 4 * light * (1 - light) * Math.sin(side * RAD);
  const made = new Map();
  return {
    light,
    at(place) {
      const n = Math.round(clamp(place) * 40);
      if (!made.has(n)) made.set(n, colours(clamp(light + (n / 20 - 1) * lean)));
      return made.get(n);
    },
  };
}

// ---- public/js/bike.js
// A bike seen from above. It is painted once for every colour and then copied, because there are many of them.

const LEAN = 0.38; // in a rack the bikes stand at an angle, so that they roll in from the street
const FINE = 2; // painted at twice the size, so that a turned copy stays sharp

/** The front wheel is at the top. With a rider when somebody sits on it. L is the length of the bike. */
function paint(g, L, w, rider) {
  const line = (x, y, u, v) => { g.beginPath(); g.moveTo(x * L, y * L); g.lineTo(u * L, v * L); g.stroke(); };
  g.lineCap = "round"; g.lineJoin = "round";
  g.strokeStyle = w.frame; g.lineWidth = L * 0.07; line(0, 0.04, 0, 0.96);
  g.fillStyle = w.frame; g.beginPath(); g.roundRect(-0.095 * L, 0.1 * L, 0.19 * L, 0.13 * L, 0.03 * L); g.fill(); // basket
  g.strokeStyle = w.dark; g.lineWidth = L * 0.07; line(0, 0.04, 0, 0.055); line(0, 0.945, 0, 0.96); // tyres
  g.lineWidth = L * 0.045; g.beginPath(); g.moveTo(-0.185 * L, 0.46 * L); g.quadraticCurveTo(-0.185 * L, 0.31 * L, -0.083 * L, 0.31 * L); g.lineTo(0.083 * L, 0.31 * L); g.quadraticCurveTo(0.185 * L, 0.31 * L, 0.185 * L, 0.46 * L); g.stroke(); // handlebar
  g.fillStyle = w.dark;
  if (!rider) { // saddle
    g.beginPath(); g.moveTo(-0.025 * L, 0.58 * L); g.bezierCurveTo(-0.04 * L, 0.66 * L, -0.09 * L, 0.68 * L, -0.085 * L, 0.74 * L); g.bezierCurveTo(-0.08 * L, 0.79 * L, 0.08 * L, 0.79 * L, 0.085 * L, 0.74 * L); g.bezierCurveTo(0.09 * L, 0.68 * L, 0.04 * L, 0.66 * L, 0.025 * L, 0.58 * L); g.quadraticCurveTo(0, 0.55 * L, -0.025 * L, 0.58 * L); g.closePath(); g.fill();
    return;
  }
  g.lineWidth = L * 0.075; line(-0.15, 0.66, -0.185, 0.46); line(0.15, 0.66, 0.185, 0.46); // arms, shoulders, head
  g.beginPath(); g.ellipse(0, 0.7 * L, 0.19 * L, 0.1 * L, 0, 0, 7); g.fill();
  g.fillStyle = w.head; g.beginPath(); g.arc(0, 0.66 * L, 0.085 * L, 0, 7); g.fill(); g.lineWidth = L * 0.035; g.strokeStyle = w.dark; g.stroke();
}

/** The bikes of one drawing. `length` is the length of a bike in pixels of the canvas. */
function makeBikes(c) {
  const pictures = new Map();
  let L = 0;
  return {
    set length(v) { if (v !== L) pictures.clear(); L = v; },
    /** `frame` is a CSS colour, `pal` the colours of that moment (see light.js). */
    picture(frame, pal, rider) {
      const name = [frame, pal.dark, rider, Math.round(pal.light * 40)].join();
      if (!pictures.has(name)) {
        if (pictures.size > 60) pictures.clear();
        const e = document.createElement("canvas"), g = e.getContext("2d");
        e.width = Math.ceil(L * 0.6 * FINE); e.height = Math.ceil(L * 1.04 * FINE);
        g.scale(FINE, FINE); g.translate(e.width / 2 / FINE, L * 0.02);
        paint(g, L, { frame, dark: pal.dark ? "#dfe7fb" : css(pal.ink), head: css(pal.ground) }, rider);
        pictures.set(name, e);
      }
      return pictures.get(name);
    },
    /** (x, y) is the front wheel. angle: 0 looks up, -LEAN stands in a rack, -90 degrees rides to the left. */
    put(e, x, y, angle = -LEAN, alpha = 1) {
      c.save(); c.globalAlpha = alpha; c.translate(x, y); c.rotate(angle);
      c.drawImage(e, -e.width / 2 / FINE, -L * 0.02, e.width / FINE, e.height / FINE);
      c.restore();
    },
  };
}

/** Adds the outline of one place in a rack to the path. p is the distance between two places. */
function outline(c, x, y, p, more = 0) {
  const corners = [[-0.3 - more, 0.05], [0.3 + more, 0.05], [0.3 + more, 1.98], [-0.3 - more, 1.98]].map(([a, b]) => [x + (a * Math.cos(LEAN) + b * Math.sin(LEAN)) * p, y + (b * Math.cos(LEAN) - a * Math.sin(LEAN)) * p]);
  corners.forEach(([u, v], n) => {
    const [r, z] = corners[(n + 1) % 4], [d, f] = corners[(n + 2) % 4], h = 0.12;
    c[n ? "lineTo" : "moveTo"](u + (r - u) * h, v + (z - v) * h);
    c.lineTo(r - (r - u) * h, z - (z - v) * h);
    c.quadraticCurveTo(r, z, r + (d - r) * h * 0.3, z + (f - z) * h * 0.3);
  });
  c.closePath();
}

// ---- public/js/words.js
// Every sentence that depends on numbers. Kept apart from the drawing so that it can be tested.

const clock = (seconds) => `${Math.floor(seconds / 3600)}:${String(Math.floor(seconds / 60) % 60).padStart(2, "0")}`;
const many = (n, one, more = one + "s") => `${n} ${n === 1 ? one : more}`;
const minutes = (n) => many(Math.round(n), "minute");

/** "Stevens - River Ter & 6 St" is "River Ter & 6 St" where there is little room. */
const shortName = (name) => name.split(" - ").at(-1);

/** One line about a station right now: "3 bikes, 15 free docks". */
function stationLine(now) {
  if (now.state === "closed") return "Switched off that day";
  if (now.state === "staffed") return "Staff take the bikes here";
  if (now.state === "full") return `No free dock, ${many(now.bikes, "bike")}`;
  if (now.state === "empty") return `No bike, ${many(now.docks, "free dock")}`;
  return `${many(now.bikes, "bike")}, ${many(now.docks - now.bikes, "free dock")}`;
}

/** Since when a station is full or empty: "No free dock since 8:41". */
function troubleLine(day, i, t, now) {
  const at = Math.min(t, day.length - 1), open = day.stations[i].troubles.find((q) => q.start <= at && at < q.end);
  if (now.state !== "full" && now.state !== "empty") return stationLine(now);
  const what = now.state === "full" ? "No free dock" : "No bike";
  if (!open || open.kind !== now.state) return what + " now";
  return open.start === 0 ? `${what} since before ${clock(day.from)}` : `${what} since ${clock(day.from + open.start)}`;
}

/** The hint at a station: what is wrong there, or what will be wrong in a few minutes. */
function hintLine(day, i, t, now) {
  const next = day.stations[i].troubles.find((q) => q.end > t);
  if (now.state === "full" || now.state === "empty" || !next) return `${stationLine(now).split(",")[0]}. Press to help`;
  return `${next.kind === "full" ? "Full" : "Empty"} in ${Math.max(1, Math.round((next.start - t) / 60))} min. Press to help`;
}

/** What the visitor can do here. */
function askLine(offer) {
  if (offer.why === "closed") return "This station was switched off all day. Nobody could use it.";
  if (offer.why === "staffed") return "People work here in the rush hours and take the bikes by hand, so it never fills up. You can send riders here from other stations.";
  if (offer.why === "nowhere") return "Every station within 400 metres is nearly full too.";
  if (offer.why === "nobody") return offer.help === "dock" ? "Nobody is on the way here in the next 25 minutes." : "Nobody rides to a station near this one in the next 25 minutes.";
  return offer.help === "dock" ? "Where should the next rider stop instead? Then a dock stays free here." : "Which rider should stop here instead? Then there is a bike.";
}

/** One choice in the offer: the name of a station, the full detail and the short one for a phone. */
function choiceLine(day, game, offer, choice, t) {
  const { trip, to, m } = choice, name = (i) => day.stations[i].name, at = clock(day.from + trip.b);
  if (offer.help === "dock") {
    const n = game.now(to, t), free = n.docks - n.bikes;
    if (n.state === "staffed") return [name(to), `${m} m away, staff take the bike there`, `${m} m, staff`];
    return [name(to), `${m} m away, ${many(free, "free dock")}`, `${m} m, ${free} free`];
  }
  return [name(trip.j), trip.a > t ? `The rider going there sets off at ${clock(day.from + trip.a)}, ${m} m from here` : `The rider going there arrives at ${at}, ${m} m from here`, `${m} m, ${at}`];
}

/** What a reward did, in plain words. */
function resultLine(day, reward) {
  const name = (i) => day.stations[i].name, at = (t) => clock(day.from + t), out = [];
  const [less, more] = reward.changes;
  if (less.solves) out.push(`${name(less.i)} keeps a free dock. Without the reward it is full from ${at(Math.max(less.solves.start, less.start))} to ${at(less.solves.end)}.`);
  if (more.solves) out.push(more.solves.start < more.start ? `${name(more.i)} gets a bike. Without the reward there is none until ${at(more.solves.end)}.` : `${name(more.i)} keeps a bike. Without the reward there is none from ${at(more.solves.start)} to ${at(more.solves.end)}.`);
  if (!out.length) out.push(`${name(reward.to)} has one bike more, but nobody was short of a dock or a bike there.`);
  if (reward.saved < 0) out.push("The bike is missed more at the other station.");
  return out.join(" ");
}

/** The count next to the time: for the whole city, or for `of` stations of the close-up. */
function countLine(mine, real, used, of) {
  const now = !of ? `${many(mine, "station is", "stations are")} full or empty` : mine ? `${mine} of these ${of} ${mine === 1 ? "is" : "are"} full or empty` : `None of these ${of} is full or empty`;
  return used && real !== mine ? `${now}, ${real} without rewards` : now;
}

/** The score so far: "9 rewards left, +47 minutes". */
function scoreLine(left, used, saved) {
  const rest = left ? `${many(left, "reward")} left` : "No rewards left";
  return used ? `${rest}, ${saved > 0 ? "+" : saved < 0 ? "\u2212" : ""}${minutes(Math.abs(saved))}` : rest;
}

/** What the map of the whole city shows in these three hours. */
function cityLine({ stations, facts }) {
  const n = (v) => v.toLocaleString("en-US");
  return `The map shows ${stations.length} stations in Jersey City and Hoboken. In these three hours ${n(facts.rides)} rides began, ${many(facts.full10, "station")} ran out of docks and ${facts.empty10} out of bikes, each for at least ten minutes in all. Here you have ten more rewards.`;
}

const PLACES = ["by the trains", "in Hoboken", "in Jersey City"]; // the three places in the order of chain.json

/** Where the 100 bikes of the picture stand after n rides. docks: how many docks every place has for them. */
function chainLine(n, bikes, docks) {
  const list = bikes.map((v, b) => `${v} ${PLACES[b]}`), where = `${list.slice(0, -1).join(", ")} and ${list.at(-1)}`, over = bikes[0] - docks[0];
  const out = [n ? `After ${n === 1 ? "one ride" : `${n} rides`}: ${where}.` : `Where the rides begin: ${where}.`];
  if (over > 0) out.push(`There are docks for ${docks[0]} by the trains, so ${over === 1 ? "one bike finds" : `${over} bikes find`} no place.`);
  if (n >= 5) out.push("From now on the numbers hardly change: as many bikes come to every place as leave it.");
  return out.join(" ");
}

// ---- public/js/view-racks.js
// A few stations close up, drawn from above: every dock is a place in the rack, every bike stands in one of them.
// Under each rack is its street. A rider on the street is as far from the rack as there are minutes left until they arrive.

const STREET = 11 * 60; // seconds: the length of the street
const DOCKING = 45, LEAVING = 150; // seconds of the day that it takes to roll into a dock and to leave the picture

function racksView(canvas, names) {
  const c = canvas.getContext("2d"), bikes = makeBikes(c);
  let W = 0, H = 0, D = 1, p = 20, L = 42, more = 0, rowH = 0, x0 = 0, x1 = 0, key = "", rows = [], spots = [], small = false;

  function fit(day, safe) {
    const box = canvas.getBoundingClientRect();
    D = Math.min(window.devicePixelRatio || 1, 2);
    const now = [box.width, box.height, D, day.day, day.hours[0], ...Object.values(safe)].join();
    if (now === key || !box.width) return;
    key = now;
    W = canvas.width = Math.round(box.width * D);
    H = canvas.height = Math.round(box.height * D);
    small = safe.w < 600;
    rows = names.map((n) => day.stations.find((s) => s.name === n)).filter((s) => s && Math.max(...s.docks) > 0);
    const most = Math.max(...rows.map((s) => Math.max(...s.docks))), label = (small ? 19 : 26) * D, gap = (small ? 9 : 16) * D;
    more = small ? 3.6 : 5.6; // places without a rack at the end, so that a rider is seen coming to a full station too
    rowH = Math.min((safe.h * D) / rows.length, ((safe.w * D) / (most + more)) * 2.85 + label + gap);
    p = Math.min((safe.w * D) / (most + more), (rowH - label - gap) / 2.85);
    rowH = Math.min((safe.h * D) / rows.length, rowH + 14 * D); // the rest of the height goes between the rows
    L = p * 2.1;
    x0 = safe.x * D; x1 = (safe.x + safe.w) * D;
    const top = safe.y * D + (safe.h * D - rowH * rows.length) * (safe.rise ?? 0);
    spots = [];
    rows.forEach((s, n) => { const y = top + n * rowH; spots[s.i] = { y, bar: y + label, lane: y + label + L * Math.cos(LEAN) + p * 0.5, docks: Math.max(...s.docks) }; });
    bikes.length = L;
  }

  const put = (e, x, y, turn = 0, alpha = 1) => bikes.put(e, x, y, -LEAN - (Math.PI / 2 - LEAN) * turn, alpha); // turn = 0: stands in the rack, 1: rides to the left
  const ease = (u) => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); };
  const slotX = (n) => x0 + (n + 0.42) * p;

  /** A rider on the street of station i, `left` seconds before the end of the ride. */
  function onStreet(i, left, dock) {
    const s = spots[i], x = slotX(dock);
    return [x + (x1 - L - x) * Math.max(0, Math.min(1, left / STREET)) ** 0.72, s.lane];
  }

  function draw({ t, day, game, pal, chosen, over, hint, offer, choice, given, now, still }) {
    if (!W) return;
    const g = c.createLinearGradient(0, 0, 0, H), here = (y) => pal.at(y / H), show = chosen ?? null;
    for (let q = 0; q <= 8; q++) g.addColorStop(q / 8, css(pal.at(q / 8).ground));
    c.globalAlpha = 1; c.fillStyle = g; c.fillRect(0, 0, W, H);
    const targets = new Set(show !== null && offer ? offer.choices.map((o) => (offer.help === "dock" ? o.to : o.trip.j)) : given ? [given.from, given.to] : []);
    const riders = game.riding(t), free = {};
    const before = small ? 0.2 * L : Math.min(0.75 * L, Math.max(0, x0 - 14 * D)); // a street begins a little before its rack

    for (const s of rows) {
      const q = spots[s.i], w = here(q.bar + L / 2), n = now(s.i), full = n.state === "full", empty = n.state === "empty", hot = css(w.hot), docks = s.staffed ? q.docks : n.docks;
      if (s.i === show || s.i === over || targets.has(s.i)) {
        c.beginPath(); c.roundRect(x0 - 10 * D, q.y - 4 * D, x1 - x0 + 20 * D, rowH - 6 * D, 12 * D);
        c.fillStyle = css(w.bike, s.i === show ? 0.13 : 0.06); c.fill();
        if (s.i === show) { c.strokeStyle = css(w.bike, 0.75); c.lineWidth = 1.5 * D; c.stroke(); }
      }
      if (s.i === hint && show === null && !still) {
        const u = (performance.now() / 1500) % 1;
        c.beginPath(); c.roundRect(x0 - (3 + 9 * u) * D, q.bar - 2 * D, docks * p + (6 + 18 * u) * D, L + (5 + 9 * u) * D, 9 * D); c.strokeStyle = css(w.ink, 0.9 * (1 - u)); c.lineWidth = 2.2 * D; c.stroke();
      }
      // the street
      c.fillStyle = css(w.dark ? w.free : w.line, w.dark ? 0.16 : 0.2); c.beginPath(); c.roundRect(x0 - before, q.lane - p * 0.36, x1 - x0 + before, p * 0.72, p * 0.2); c.fill();
      // the rack: a bar with a dock for every place, and a line on the ground around every free place
      c.strokeStyle = empty ? hot : css(w.free); c.lineWidth = Math.max(1, 0.035 * p);
      c.beginPath();
      for (let m = n.bikes; m < docks; m++) outline(c, slotX(m), q.bar, p);
      c.globalAlpha = empty ? 0.85 : s.staffed ? 0.45 : 1; c.stroke(); c.globalAlpha = 1;
      c.fillStyle = full || empty ? hot : css(w.free); c.beginPath(); c.roundRect(x0, q.bar - p * 0.14, docks * p, p * 0.2, p * 0.1); c.fill();

      const frame = full ? hot : css(w.bike), stands = bikes.picture(frame, w, false), rides = bikes.picture(css(w.bike), w, true);
      // who rolled in or left just now
      const ends = (r) => (r.reward ? [r.reward.to, r.reward.arrives] : [r.j, r.b]);
      const rolling = day.trips.filter((r) => { const [i, b] = ends(r); return r.i !== r.j && i === s.i && b <= t && b > t - DOCKING; });
      const count = Math.max(0, n.bikes - rolling.length);
      free[s.i] = Math.min(docks - 1, n.bikes);
      for (let m = 0; m < count; m++) put(stands, slotX(m), q.bar);
      rolling.forEach((r, m) => {
        const u = still ? 1 : ease((t - ends(r)[1]) / DOCKING), x = slotX(Math.min(docks - 1, count + m));
        put(u > 0.6 ? stands : rides, x, q.lane + (q.bar - q.lane) * u, 1 - u);
      });
      if (!still) day.trips.filter((r) => r.i === s.i && r.i !== r.j && r.a > 0 && r.a <= t && r.a > t - LEAVING).forEach((r) => {
        const u = (t - r.a) / LEAVING, x = slotX(Math.min(docks - 1, n.bikes)), down = ease(u / 0.3);
        put(rides, x - Math.max(0, u - 0.2) * p * 9, q.bar + (q.lane - q.bar) * down, down, Math.min(1, (1 - u) * 2.2));
      });
      // names
      c.textBaseline = "alphabetic"; c.textAlign = "left";
      const size = (small ? 12.5 : 15) * D, y = q.bar - (small ? 6.5 : 9) * D;
      c.font = `700 ${size}px Manrope, Arial, sans-serif`; c.fillStyle = css(w.ink);
      const title = small ? shortName(s.name) : s.name;
      c.fillText(title, x0, y);
      const at = x0 + c.measureText(title).width + (small ? 10 : 12) * D;
      c.font = `500 ${size}px Manrope, Arial, sans-serif`;
      let words = view.line(day, s.i, t, n);
      if (at + 15 * D + c.measureText(words).width > x1 + 6 * D) words = words.split(" since")[0]; // the time only where it fits
      if (full || empty) { c.beginPath(); c.arc(at + 5 * D, y - size * 0.34, (full ? 4.6 : 3.6) * D, 0, 7); if (full) { c.fillStyle = hot; c.fill(); } else { c.strokeStyle = hot; c.lineWidth = 2.2 * D; c.stroke(); } c.fillStyle = css(w.ink); }
      c.fillText(words, at + (full || empty ? 15 * D : 0), y);
    }

    // everybody on the way
    const home = new Set(rows.map((s) => s.i)), first = {}, second = {};
    const whereabouts = (r) => { // where a rider is, also in the moment when they turn to another station
      const w = r.reward && t >= r.reward.at ? r.reward : null, i = w ? w.to : r.j, b = w ? w.arrives : r.b;
      if (!home.has(i)) return null;
      const [x, y] = onStreet(i, b - t, free[i]);
      if (!w || !home.has(w.from)) return { i, x, y, left: b - t };
      const [u, v] = onStreet(w.from, r.b - w.at, free[w.from]), e = still ? 1 : ease((t - w.at) / 70);
      return { i, x: u + (x - u) * e, y: v + (y - v) * e, left: b - t };
    };
    for (const r of riders.slice().sort((a, b) => b.b - a.b)) {
      const q = whereabouts(r);
      if (!q || q.left > STREET) continue;
      const w = here(q.y), mine = r.reward && t >= r.reward.at, begin = mine ? 1 : Math.min(1, (t - r.a) / 40), e = bikes.picture(css(w.bike), w, true);
      if (mine) { c.beginPath(); c.arc(q.x + L * 0.5, q.y, p * 0.95, 0, 7); c.fillStyle = css(w.bike, 0.25); c.fill(); }
      put(e, q.x, q.y, 1, begin * Math.min(1, (STREET - q.left) / 60));
      if (first[q.i]) second[q.i] = first[q.i].x; // they come from the last to the first
      first[q.i] = { ...q, w };
    }
    if (!small) for (const q of Object.values(first)) if (q.left > 45 && q.x + L + 46 * D < Math.min(x1, second[q.i] ?? x1)) { // the next one
      c.font = `500 ${12.5 * D}px Manrope, Arial, sans-serif`; c.fillStyle = css(q.w.ink); c.textAlign = "left"; c.fillText(`${Math.max(1, Math.round(q.left / 60))} min`, q.x + L + 6 * D, q.y + 4.5 * D);
    }
    if (given) { // the reward that was given just now: the place that stays free and the place that gets the bike
      const [a, b] = [spots[given.from], spots[given.to]], mark = (s, i) => { c.beginPath(); outline(c, slotX(free[i]), s.bar, p, 0.04); c.stroke(); };
      c.strokeStyle = css(here((a ?? b).bar).bike); c.lineWidth = 2.4 * D; c.lineCap = "round"; c.lineJoin = "round";
      if (a) mark(a, given.from);
      if (b) mark(b, given.to);
      if (a && b) { const from = [slotX(free[given.from]) + p * 1.5, a.bar + L * 0.5], to = [slotX(free[given.to]) + p * 1.7, b.bar + L * 0.5]; arrow(c, from, to, 9 * D, b.bar > a.bar ? -0.35 : 0.35); }
    }
    if (show !== null && offer) for (const o of offer.choices) {
      const to = spots[o.to], from = home.has(o.trip.j) ? onStreet(o.trip.j, o.trip.b - t, free[o.trip.j]) : [x1, to?.lane ?? 0];
      if (!to) continue;
      const w = here(to.bar), hot = o === choice, x = slotX(free[o.to]), y = to.bar + L * 0.5, a = [Math.min(x1 - L, from[0]) + L * 0.5, from[1]];
      c.setLineDash([6 * D, 5 * D]); c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(a[0], y, x + p * 0.4, y); c.strokeStyle = css(w.bike, hot ? 1 : 0.45); c.lineWidth = (hot ? 2.6 : 1.6) * D; c.stroke(); c.setLineDash([]);
      c.beginPath(); outline(c, x, to.bar, p, 0.04); c.lineWidth = (hot ? 2.6 : 1.6) * D; c.stroke();
    }
  }

  const view = {
    fit, draw, named: true, line: () => "",
    seen: (i) => !!spots[i],
    hit: (x, y) => rows.find((s) => { const q = spots[s.i]; return x * D > x0 - 12 * D && x * D < x1 + 12 * D && y * D >= q.y - 4 * D && y * D < q.y + rowH - 4 * D; })?.i ?? null,
    spot(i) { const q = spots[i] ?? { y: 0, bar: 0, docks: 0 }; return { x: Math.min(x0 + q.docks * p, x1 - 150 * D) / D, y: (q.bar + L / 2) / D, r: 6 }; },
    /** Where a hint of w x h pixels belongs: beside the rack, or on the street under it when the rack is too long. It stays in its own row. */
    tip(i, w, h) {
      const q = spots[i], x = (x0 + q.docks * p) / D + 12, right = W / D - 8 - w, low = (q.y + rowH) / D - 4 - h;
      return x <= right ? [x, Math.min((q.bar + L / 2) / D - h / 2 + (small ? 4 : 0), low)] : [right, low];
    },
    get stations() { return rows.map((s) => s.i); },
  };
  return view;
}

// ---- card/card.src.js
// The live card for the home page: four racks by the trains from 8:12 to 8:48, and one reward at 8:26.
// `export default function (stage)` draws into the given element. It stops when nobody sees it, and it stands still for
// people who asked for less motion. Built into one file by tools/build_card.mjs, which also puts DATA here.

const BEGIN = 72 * 60, END = 108 * 60; // seconds after 7:00
const SPEED = 120, SLOW = 25, FADE = 80; // seconds of the day in one second, the same while the reward is shown, and the soft cut of the loop

/** What is written next to the clock, the longest first. The card takes the first one that fits. */
function cardLines(full, all, saved) {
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
