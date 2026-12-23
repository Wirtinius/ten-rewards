"""Builds public/data/*.json for the page from two public sources.

    trips     one row per ride: start and end station, start and end time (public trip files, October 2026)
    history   how many bikes and free docks every station reported, minute by minute (CityBikes, ODbL 1.0)

    python tools/build_data.py --trips trips-2026-10.csv --history stations-2026-10.parquet

Nothing is downloaded here, and the raw files are not part of this repository.

How a window (for example Wednesday 7:00-10:00) is made:

    bikes at a station now = bikes at the start + arrivals - departures + other changes

Arrivals and departures come from the trips, to the second. "Other changes" are what the trips do not explain: staff who
bring or take bikes, broken and repaired bikes. The history shows a ride about two minutes late, so it is moved back, and
short disagreements of a few minutes are smoothed out. The script prints how often the result equals the number that the
station itself reported.

Three things are easy to get wrong and are handled here:
  - a station that was switched off is neither full nor empty. The history keeps repeating its last numbers;
  - at two stations staff take the extra bikes by hand on weekday mornings and evenings, so they never fill up;
  - some station names exist on both sides of the river, so only stations west of the Hudson are read.
"""
import argparse
import json
import math
import pathlib

import numpy as np
import pandas as pd
import pyarrow.parquet as pq
from scipy.ndimage import median_filter

OUT = pathlib.Path(__file__).resolve().parents[1] / "public" / "data"
WINDOWS = [("wed-morning", "2026-10-21", 7, 10), ("wed-evening", "2026-10-21", 16, 19), ("sat-afternoon", "2026-10-24", 13, 16)]
STAFFED = {"Grove St PATH", "River St & 1 St"}  # staff take extra bikes here on weekdays, 7-11 and 16-20
WEST = -74.0215      # longitude: the New Jersey side of the Hudson
LATE = 2             # minutes: the history shows a ride about two minutes late
SMOOTH = 9           # minutes: a change counts if it lasts for most of this time
CLOSED = 15          # minutes: shorter pauses in the reports are ignored
RUN_IN, RUN_OUT = 60, 30
MIN_RIDES = 5        # stations with fewer rides in the month are left out
ROUTE = 25           # rides in the month: thinner routes are not drawn on the map
WALK = 400           # metres in a straight line, the same distance as in the game (WALK in public/js/engine.js)
TRAINS = ["Hudson Pl & Hoboken Terminal", "Grove St PATH", "Exchange Pl", "Newport PATH", "Journal Square"]  # at the five train stations


def read_trips(path):
    t = pd.read_csv(path, usecols=["started_at", "ended_at", "start_station_name", "end_station_name"])
    t.columns = [{"started_at": "a", "ended_at": "b", "start_station_name": "from", "end_station_name": "to"}[c] for c in t.columns]
    t["a"], t["b"] = (pd.to_datetime(t[c], format="mixed") for c in ("a", "b"))
    return t


def read_history(path, names):
    """One row per report. t is local time, moved back by LATE. on: the station rents and takes bikes."""
    h = pq.read_table(path, columns=["name", "latitude", "longitude", "bikes", "free", "extra", "timestamp"],
                      filters=[("longitude", "<", WEST)]).to_pandas()
    h = h[h.name.isin(names)].copy()
    h["t"] = h.timestamp.dt.tz_localize("UTC").dt.tz_convert("America/New_York").dt.tz_localize(None) - pd.Timedelta(minutes=LATE)
    flags = h.extra.map(json.loads)
    h["on"] = [bool(f.get("renting", 1)) and bool(f.get("returning", 1)) for f in flags]
    h["docks"] = h.bikes + h.free
    return h.sort_values("t", kind="stable").drop(columns=["extra", "timestamp"])


def minute_table(history, names, start, minutes):
    """What every station reported at every minute: bikes, usable docks, switched on. Shape: station x minute."""
    grid = (start + pd.to_timedelta(np.arange(minutes), unit="min")).values.astype("datetime64[us]")
    bikes, docks = np.zeros((2, len(names), minutes), int)
    on = np.zeros((len(names), minutes), bool)
    for s, g in history.groupby("name"):
        i = names.index(s)
        k = np.searchsorted(g.t.values.astype("datetime64[us]"), grid, side="right") - 1
        on[i, k >= 0] = g.on.values[k[k >= 0]]
        g = g[g.on & (g.docks >= 0.5 * g.docks[g.docks > 0].median())]  # a station in trouble reports only a few docks
        k = np.searchsorted(g.t.values.astype("datetime64[us]"), grid, side="right") - 1
        bikes[i, k >= 0], docks[i, k >= 0] = g.bikes.values[k[k >= 0]], g.docks.values[k[k >= 0]]
    return bikes, docks, on


def long_runs(flags, least):
    """Keeps only the runs of True that last at least `least` minutes."""
    out = np.zeros_like(flags)
    for i, row in enumerate(flags):
        edge = np.flatnonzero(np.diff(np.concatenate([[0], row.astype(int), [0]])))
        for a, b in zip(edge[::2], edge[1::2]):
            out[i, a:b] = b - a >= least
    return out


def make_window(trips, history, names, day, h0, h1):
    zero = pd.Timestamp(day) + pd.Timedelta(hours=h0)
    first, minutes = zero - pd.Timedelta(minutes=RUN_IN), RUN_IN + (h1 - h0) * 60 + RUN_OUT
    said, docks, on = minute_table(history, names, first, minutes)
    closed = long_runs(~on, CLOSED)
    ix = {s: i for i, s in enumerate(names)}

    moved = np.zeros_like(said)  # arrivals minus departures since the first minute
    for when, where, step in (("b", "to", 1), ("a", "from", -1)):
        m, s = (trips[when] - first).dt.total_seconds() / 60, trips[where].map(ix)
        ok = s.notna() & (m > 0) & (m <= minutes - 1)
        np.add.at(moved, (s[ok].astype(int), np.ceil(m[ok]).astype(int)), step)
    moved = moved.cumsum(axis=1)

    size = (1, SMOOTH)
    bikes = np.clip(median_filter(said - moved, size=size, mode="nearest") + moved, 0, None)
    docks_now = np.maximum(median_filter(docks, size=size, mode="nearest"), bikes)
    bikes, docks_now = np.where(closed, 0, bikes), np.where(closed, 0, docks_now)

    # everything that is not a ride: a gain counts from the beginning of its minute, a loss from the end
    other, left = [], bikes - moved
    for i in range(len(names)):
        for m in range(RUN_IN + 1, RUN_IN + (h1 - h0) * 60 + 1):
            db, dd = int(left[i, m] - left[i, m - 1]), int(docks_now[i, m] - docks_now[i, m - 1])
            t = (m - RUN_IN) * 60
            if db > 0 or dd > 0:
                other.append((t - 59, i, max(db, 0), max(dd, 0)))
            if db < 0 or dd < 0:
                other.append((t, i, min(db, 0), min(dd, 0)))

    g = trips[(trips.b > zero) & (trips.a < zero + pd.Timedelta(hours=h1 - h0)) & (trips.b > trips.a)]
    rides = []
    for a, b, i, j in zip((g.a - zero).dt.total_seconds(), (g.b - zero).dt.total_seconds(), g["from"].map(ix), g.to.map(ix)):
        if i == i and j == j:
            rides.append((math.ceil(a), max(1, math.ceil(b) - math.ceil(a)), int(i), int(j)))
        elif i == i and a > 0:  # ended outside: only the departure is ours
            other.append((math.ceil(a), int(i), -1, 0))
        elif j == j and b < (h1 - h0) * 3600:
            other.append((math.ceil(b), int(j), 1, 0))

    w = slice(RUN_IN, RUN_IN + (h1 - h0) * 60)
    free_hands = np.array([n not in STAFFED or zero.day_of_week >= 5 for n in names])[:, None]
    counts = on[:, w] & free_hands
    full, empty = (said[:, w] >= docks[:, w]) & (said[:, w] > 0) & counts, (said[:, w] == 0) & (docks[:, w] > 0) & counts
    now_full = (bikes[:, w] >= docks_now[:, w]) & (bikes[:, w] > 0) & counts
    now_empty = (bikes[:, w] == 0) & (docks_now[:, w] > 0) & counts
    match = np.abs(bikes[:, w] - said[:, w])[on[:, w]]
    both, start = (full | empty).sum(axis=0), trips[(trips.a >= zero) & (trips.a < zero + pd.Timedelta(hours=h1 - h0))]
    peak = h0 * 60 + int(both.argmax())
    facts = dict(rides=len(start), rideMinutes=round(float(((start.b - start.a).dt.total_seconds() / 60).median()), 1),
                 open=int((~closed[:, w].all(axis=1)).sum()), full10=int((full.sum(1) >= 10).sum()), empty10=int((empty.sum(1) >= 10).sum()),
                 fullMinutes=int(full.sum()), emptyMinutes=int(empty.sum()), peak=int(both.max()), peakAt=f"{peak // 60}:{peak % 60:02d}",
                 same=round(100 * float(np.mean(match == 0)), 1), within1=round(100 * float(np.mean(match <= 1)), 1),
                 page=[int(now_full.sum()), int(now_empty.sum())])  # the same minutes counted in our own table, for the tests
    print(f"{day} {h0}:00-{h1}:00 | rides {facts['rides']} | full 10+ min {facts['full10']}, empty 10+ min {facts['empty10']}, "
          f"at most {facts['peak']} at once at {facts['peakAt']} | minutes full {full.sum()} (page {now_full.sum()}), empty {empty.sum()} "
          f"(page {now_empty.sum()}) | same number of bikes {facts['same']}%, within one {facts['within1']}% | "
          f"switched off all the time: {[names[i] for i in np.flatnonzero(closed[:, w].all(axis=1))]}")
    return dict(day=day, hours=[h0, h1], staffed=[names.index(s) for s in sorted(STAFFED)] if zero.day_of_week < 5 else [],
                bikes=bikes[:, RUN_IN].tolist(), docks=docks_now[:, RUN_IN].tolist(),
                trips=[v for r in sorted(rides) for v in r], other=[v for e in sorted(other) for v in e], facts=facts)


def make_network(trips, history, names):
    """Stations in metres east and north of the south-western corner, and the routes that make the map."""
    at = history.groupby("name")[["latitude", "longitude"]].median().loc[names]
    east = (at.longitude - at.longitude.min()) * 111320 * math.cos(math.radians(at.latitude.mean()))
    north = (at.latitude - at.latitude.min()) * 111320
    ix = {s: i for i, s in enumerate(names)}
    a, b = trips["from"].map(ix), trips.to.map(ix)
    ok = a.notna() & b.notna() & (a != b)
    pair = (np.minimum(a[ok], b[ok]) * 1000 + np.maximum(a[ok], b[ok])).astype(int).value_counts()
    routes = [v for p, n in sorted(pair.items()) if n >= ROUTE for v in (int(p // 1000), int(p % 1000), int(n))]
    return dict(stations=[[s, round(x), round(y)] for s, x, y in zip(names, east, north)], routes=routes)


def make_chain(trips, history, network, morning):
    """Rides between three places on all weekday mornings, 7:00-10:00: row = where they start, column = where they end.

    0 = by the trains (at most WALK metres from a train station), 1 = the rest of Hoboken, 2 = the rest of Jersey City.
    """
    names = [name for name, _, _ in network["stations"]]
    xy = np.array([[x, y] for _, x, y in network["stations"]], float)
    trains = np.any([np.hypot(*(xy - xy[names.index(n)]).T) <= WALK for n in TRAINS], axis=0)
    at = history.groupby("name")[["latitude", "longitude"]].median().loc[names]
    hoboken = ((at.latitude > 40.7355) & (at.longitude > -74.0445)).to_numpy()
    place = np.where(trains, 0, np.where(hoboken, 1, 2))
    ix = {s: i for i, s in enumerate(names)}
    g = trips[(trips.a.dt.hour >= 7) & (trips.a.dt.hour < 10) & (trips.a.dt.day_of_week < 5)]
    i, j = g["from"].map(ix), g.to.map(ix)
    ok = (i.notna() & j.notna()).to_numpy()
    start, end = place[i[ok].astype(int)], place[j[ok].astype(int)]
    counts = np.zeros((3, 3), int)
    np.add.at(counts, (start, end), 1)
    days = g.a.dt.date.to_numpy()[ok]
    more = [int(((end == 0) & (days == d)).sum() - ((start == 0) & (days == d)).sum()) for d in np.unique(days)]
    docks = [int(sum(d for d, q in zip(morning["docks"], place) if q == k)) for k in range(3)]
    print(f"weekday mornings: {ok.sum()} rides on {len(more)} days, stations per place {np.bincount(place).tolist()}, docks {docks} for {sum(morning['bikes'])} bikes\n{counts}")
    print(f"by the trains more bikes arrive than leave on {sum(n > 0 for n in more)} of {len(more)} mornings, by {min(more)} to {max(more)} bikes")
    return dict(place=place.tolist(), days=len(more), rides=int(ok.sum()), counts=counts.tolist(), docks=docks, bikes=int(sum(morning["bikes"])))


def main():
    ask = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ask.add_argument("--trips", required=True, type=pathlib.Path)
    ask.add_argument("--history", required=True, type=pathlib.Path)
    given = ask.parse_args()
    trips = read_trips(given.trips)
    count = trips["from"].value_counts()
    names = sorted(count.index[count >= MIN_RIDES])
    history = read_history(given.history, set(names))
    files = {"network": make_network(trips, history, names)}
    for name, day, h0, h1 in WINDOWS:
        files[name] = make_window(trips, history, names, day, h0, h1)
    files["chain"] = make_chain(trips, history, files["network"], files["wed-morning"])
    OUT.mkdir(parents=True, exist_ok=True)
    for name, data in files.items():
        out = OUT / f"{name}.json"
        out.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")))
        print(f"{out.name}: {out.stat().st_size / 1000:.1f} kB")


if __name__ == "__main__":
    main()
