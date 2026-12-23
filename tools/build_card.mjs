// Builds card/bikes-card.js, the live card for the home page: one file without imports, with its own small piece of the data.
// The modules of the page are put one after another as they are. That works because no two of them use the same name,
// and this script stops if they ever do.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url), text = (path) => readFileSync(new URL(path, root), "utf8"), json = (name) => JSON.parse(text(`public/data/${name}.json`));
const NAMES = ["Hudson Pl & Hoboken Terminal", "South Waterfront Walkway - Sinatra Dr & 1 St", "River St & 1 St", "Newark St & Washington St"];
const PARTS = ["public/js/engine.js", "public/js/light.js", "public/js/bike.js", "public/js/words.js", "public/js/view-racks.js", "card/card.src.js"];

/** The morning at these stations only. The stations where the riders come from stay as places without docks. */
export function piece() {
  const network = json("network"), morning = json("wed-morning"), best = json("best").terminal["wed-morning"].rewards;
  const shown = NAMES.map((n) => network.stations.findIndex((s) => s[0] === n)), index = new Map(shown.map((i, n) => [i, n])), trips = [], old = [];
  const place = (i) => { if (!index.has(i)) index.set(i, index.size); return index.get(i); };
  for (let k = 0; k < morning.trips.length; k += 4) {
    const [a, lasts, i, j] = morning.trips.slice(k, k + 4);
    if (shown.includes(i) || shown.includes(j)) { trips.push(a, lasts, place(i), place(j)); old.push(k / 4); }
  }
  // the reward of the best ten that keeps a dock free at one of these stations and ends at another one of them
  const [t, k, to] = best.find(([at, ride, end]) => shown.includes(end) && shown.includes(morning.trips[4 * ride + 3]) && at > 72 * 60 && at < 108 * 60);
  const all = [...index.keys()], other = [];
  for (let n = 0; n < morning.other.length; n += 4) if (shown.includes(morning.other[n + 1])) other.push(morning.other[n], index.get(morning.other[n + 1]), morning.other[n + 2], morning.other[n + 3]);
  const only = (list) => all.map((i) => (shown.includes(i) ? list[i] : 0));
  return {
    names: NAMES,
    network: { stations: all.map((i) => (shown.includes(i) ? network.stations[i] : ["", ...network.stations[i].slice(1)])) },
    morning: { day: morning.day, hours: morning.hours, staffed: morning.staffed.filter((i) => index.has(i)).map((i) => index.get(i)), bikes: only(morning.bikes), docks: only(morning.docks), trips, other },
    reward: { t, k: old.indexOf(k), to: index.get(to) },
  };
}

export function build() {
  const seen = new Map();
  const parts = PARTS.map((path) => {
    const code = text(path).replace(/^import .*\n/gm, "").replace(/^export (?!default)/gm, "");
    for (const [, name] of code.matchAll(/^(?:const|let|function|async function|class) +(\w+)/gm)) {
      if (seen.has(name)) throw new Error(`${name} is in ${seen.get(name)} and in ${path}`);
      seen.set(name, path);
    }
    return `// ---- ${path}\n${code.trim()}\n`;
  });
  return `// Built by tools/build_card.mjs, change the parts and not this file. Stations: ODbL 1.0, Bike-share data by CityBikes\n// contributors and available from https://data.citybik.es.\nconst DATA = ${JSON.stringify(piece())};\n${parts.join("\n")}`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = build();
  writeFileSync(new URL("card/bikes-card.js", root), out);
  console.log(`card/bikes-card.js: ${(out.length / 1000).toFixed(1)} kB`);
}
