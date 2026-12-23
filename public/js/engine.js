// The day as data: how many bikes every station has at any second, who is riding where, and what a reward changes.
// No drawing and no DOM here, so all of it can be tested with `npm test`.

export const WALK = 400; // metres in a straight line between the two stations
export const REWARDS = 10;
const SOON = 60; // seconds: a rider who arrives sooner cannot be asked any more
const AHEAD = 25 * 60; // seconds: how far ahead we look for the next rider

/** Last index in the sorted array `list` with list[index] <= t, or -1. */
export function lastBefore(list, t) {
  let lo = 0, hi = list.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (list[mid] <= t) lo = mid + 1;
    else hi = mid;
  }
  return lo - 1;
}

/** Joins the map of the stations and one time window into a day that can be asked about any second. */
export function makeDay(network, window) {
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
export function stateOf(station, bikes, docks) {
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
export function makeGame(day) {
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
