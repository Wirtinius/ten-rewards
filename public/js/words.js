// Every sentence that depends on numbers. Kept apart from the drawing so that it can be tested.

export const clock = (seconds) => `${Math.floor(seconds / 3600)}:${String(Math.floor(seconds / 60) % 60).padStart(2, "0")}`;
const many = (n, one, more = one + "s") => `${n} ${n === 1 ? one : more}`;
export const minutes = (n) => many(Math.round(n), "minute");

/** "Stevens - River Ter & 6 St" is "River Ter & 6 St" where there is little room. */
export const shortName = (name) => name.split(" - ").at(-1);

/** One line about a station right now: "3 bikes, 15 free docks". */
export function stationLine(now) {
  if (now.state === "closed") return "Switched off that day";
  if (now.state === "staffed") return "Staff take the bikes here";
  if (now.state === "full") return `No free dock, ${many(now.bikes, "bike")}`;
  if (now.state === "empty") return `No bike, ${many(now.docks, "free dock")}`;
  return `${many(now.bikes, "bike")}, ${many(now.docks - now.bikes, "free dock")}`;
}

/** Since when a station is full or empty: "No free dock since 8:41". */
export function troubleLine(day, i, t, now) {
  const at = Math.min(t, day.length - 1), open = day.stations[i].troubles.find((q) => q.start <= at && at < q.end);
  if (now.state !== "full" && now.state !== "empty") return stationLine(now);
  const what = now.state === "full" ? "No free dock" : "No bike";
  if (!open || open.kind !== now.state) return what + " now";
  return open.start === 0 ? `${what} since before ${clock(day.from)}` : `${what} since ${clock(day.from + open.start)}`;
}

/** The hint at a station: what is wrong there, or what will be wrong in a few minutes. */
export function hintLine(day, i, t, now) {
  const next = day.stations[i].troubles.find((q) => q.end > t);
  if (now.state === "full" || now.state === "empty" || !next) return `${stationLine(now).split(",")[0]}. Press to help`;
  return `${next.kind === "full" ? "Full" : "Empty"} in ${Math.max(1, Math.round((next.start - t) / 60))} min. Press to help`;
}

/** What the visitor can do here. */
export function askLine(offer) {
  if (offer.why === "closed") return "This station was switched off all day. Nobody could use it.";
  if (offer.why === "staffed") return "People work here in the rush hours and take the bikes by hand, so it never fills up. You can send riders here from other stations.";
  if (offer.why === "nowhere") return "Every station within 400 metres is nearly full too.";
  if (offer.why === "nobody") return offer.help === "dock" ? "Nobody is on the way here in the next 25 minutes." : "Nobody rides to a station near this one in the next 25 minutes.";
  return offer.help === "dock" ? "Where should the next rider stop instead? Then a dock stays free here." : "Which rider should stop here instead? Then there is a bike.";
}

/** One choice in the offer: the name of a station, the full detail and the short one for a phone. */
export function choiceLine(day, game, offer, choice, t) {
  const { trip, to, m } = choice, name = (i) => day.stations[i].name, at = clock(day.from + trip.b);
  if (offer.help === "dock") {
    const n = game.now(to, t), free = n.docks - n.bikes;
    if (n.state === "staffed") return [name(to), `${m} m away, staff take the bike there`, `${m} m, staff`];
    return [name(to), `${m} m away, ${many(free, "free dock")}`, `${m} m, ${free} free`];
  }
  return [name(trip.j), trip.a > t ? `The rider going there sets off at ${clock(day.from + trip.a)}, ${m} m from here` : `The rider going there arrives at ${at}, ${m} m from here`, `${m} m, ${at}`];
}

/** What a reward did, in plain words. */
export function resultLine(day, reward) {
  const name = (i) => day.stations[i].name, at = (t) => clock(day.from + t), out = [];
  const [less, more] = reward.changes;
  if (less.solves) out.push(`${name(less.i)} keeps a free dock. Without the reward it is full from ${at(Math.max(less.solves.start, less.start))} to ${at(less.solves.end)}.`);
  if (more.solves) out.push(more.solves.start < more.start ? `${name(more.i)} gets a bike. Without the reward there is none until ${at(more.solves.end)}.` : `${name(more.i)} keeps a bike. Without the reward there is none from ${at(more.solves.start)} to ${at(more.solves.end)}.`);
  if (!out.length) out.push(`${name(reward.to)} has one bike more, but nobody was short of a dock or a bike there.`);
  if (reward.saved < 0) out.push("The bike is missed more at the other station.");
  return out.join(" ");
}

/** The count next to the time: for the whole city, or for `of` stations of the close-up. */
export function countLine(mine, real, used, of) {
  const now = !of ? `${many(mine, "station is", "stations are")} full or empty` : mine ? `${mine} of these ${of} ${mine === 1 ? "is" : "are"} full or empty` : `None of these ${of} is full or empty`;
  return used && real !== mine ? `${now}, ${real} without rewards` : now;
}

/** The score so far: "9 rewards left, +47 minutes". */
export function scoreLine(left, used, saved) {
  const rest = left ? `${many(left, "reward")} left` : "No rewards left";
  return used ? `${rest}, ${saved > 0 ? "+" : saved < 0 ? "\u2212" : ""}${minutes(Math.abs(saved))}` : rest;
}

/** What the map of the whole city shows in these three hours. */
export function cityLine({ stations, facts }) {
  const n = (v) => v.toLocaleString("en-US");
  return `The map shows ${stations.length} stations in Jersey City and Hoboken. In these three hours ${n(facts.rides)} rides began, ${many(facts.full10, "station")} ran out of docks and ${facts.empty10} out of bikes, each for at least ten minutes in all. Here you have ten more rewards.`;
}

const PLACES = ["by the trains", "in Hoboken", "in Jersey City"]; // the three places in the order of chain.json

/** Where the 100 bikes of the picture stand after n rides. docks: how many docks every place has for them. */
export function chainLine(n, bikes, docks) {
  const list = bikes.map((v, b) => `${v} ${PLACES[b]}`), where = `${list.slice(0, -1).join(", ")} and ${list.at(-1)}`, over = bikes[0] - docks[0];
  const out = [n ? `After ${n === 1 ? "one ride" : `${n} rides`}: ${where}.` : `Where the rides begin: ${where}.`];
  if (over > 0) out.push(`There are docks for ${docks[0]} by the trains, so ${over === 1 ? "one bike finds" : `${over} bikes find`} no place.`);
  if (n >= 5) out.push("From now on the numbers hardly change: as many bikes come to every place as leave it.");
  return out.join(" ");
}
