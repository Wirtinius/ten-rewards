// The light of the day: where the sun really stood over the Hudson at that second, and the colours that follow from it.

const RAD = Math.PI / 180;
export const PLACE = { lat: 40.73, lon: -74.04, zone: -4 }; // Jersey City; New York time in October is UTC-4

/** Height of the sun over the horizon and its direction (0 = north, 90 = east), in degrees. */
export function sun(day, seconds, { lat, lon, zone } = PLACE) {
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
export function lightAt(up) {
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
export function arrow(c, [x, y], [u, v], size, bend = 0.18) {
  const mx = (x + u) / 2 - (v - y) * bend, my = (y + v) / 2 + (u - x) * bend, a = Math.atan2(v - my, u - mx);
  c.setLineDash([size * 0.8, size * 0.7]); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(mx, my, u - Math.cos(a) * size * 0.5, v - Math.sin(a) * size * 0.5); c.stroke(); c.setLineDash([]);
  c.beginPath(); c.moveTo(u - Math.cos(a - 0.45) * size, v - Math.sin(a - 0.45) * size); c.lineTo(u, v); c.lineTo(u - Math.cos(a + 0.45) * size, v - Math.sin(a + 0.45) * size); c.stroke();
}
export const css = (rgb, a = 1) => `rgba(${rgb.map((v) => Math.round(v * 255)).join(",")},${a})`;
/** A colour scale: ramp([[0, "#101a33"], [1, "#f5f7fc"]]) returns a function light -> [r, g, b]. */
export function ramp(stops) {
  const list = stops.map(([at, colour]) => [at, toLab(hex(colour))]);
  return (v) => {
    const k = Math.max(1, list.findIndex(([at]) => at >= v)), [a, p] = list[k - 1], [b, q] = v >= list.at(-1)[0] ? list.at(-1) : list[k];
    const u = b === a ? 1 : clamp((v - a) / (b - a));
    return toRgb(p.map((x, i) => x + (q[i] - x) * u));
  };
}
export const luminance = (rgb) => 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);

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
export function palette(light, spread = 0.2, side = 90) {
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
