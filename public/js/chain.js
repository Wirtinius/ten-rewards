// A Markov chain in its simplest form: a few places and, for each of them, the shares of the rides that end in every place.
// No drawing here, so all of it can be tested with `npm test`.

const sum = (list) => list.reduce((a, b) => a + b, 0);

/** Counted rides become shares. A row says where the rides that start in one place end, so it adds up to 1. */
export const table = (counts) => counts.map((row) => row.map((n) => n / sum(row)));

/** The share of all rides that start in each place. */
export const starts = (counts) => counts.map((row) => sum(row) / sum(counts.map(sum)));

/** Every bike makes one ride. How are they spread now? */
export const ride = (now, shares) => now.map((_, to) => sum(now.map((v, from) => v * shares[from][to])));

/** Ride after ride until nothing changes any more: as many bikes come to every place as leave it. */
export function longRun(shares) {
  let now = shares.map(() => 1 / shares.length);
  for (let n = 0; n < 2000; n++) now = ride(now, shares);
  return now;
}

/** Whole numbers that add up to `total` and stay as near as possible to the given parts. */
export function whole(parts, total) {
  const exact = parts.map((v) => (v / sum(parts)) * total), out = exact.map((v) => Math.floor(v + 1e-9));
  const rest = exact.map((v, i) => ({ i, v, left: v - out[i] })).sort((p, q) => (Math.abs(p.left - q.left) > 1e-9 ? q.left - p.left : q.v - p.v));
  for (let n = total - sum(out), k = 0; k < n; k++) out[rest[k].i]++;
  return out;
}

/** Whole bikes that ride from place to place: row = from, column = to. Rows add up to `before`, columns to `after`. */
export function moves(before, after, shares) {
  const exact = before.map((n, a) => shares[a].map((v) => v * n)), out = before.map((n, a) => whole(shares[a], n));
  for (;;) {
    const gap = after.map((n, b) => n - sum(out.map((row) => row[b]))), to = gap.findIndex((v) => v > 0), from = gap.findIndex((v) => v < 0);
    if (to < 0) return out;
    // one bike gets another goal, in the row where that is the smallest mistake
    const cost = (row, a) => 2 * (row[to] - exact[a][to]) - 2 * (row[from] - exact[a][from]) + 2;
    const a = out.map((row, i) => ({ i, cost: row[from] ? cost(row, i) : Infinity })).sort((p, q) => p.cost - q.cost)[0].i;
    out[a][from]--;
    out[a][to]++;
  }
}
