// Round 42 v2: three Vietnamese scenes that are nowhere else on the site, for Contact's corner from 1280.
// Each is 860 x 262, its foot on the page's last ground line. `n` is night.
const W = 860, H = 262;
const r1 = (v) => Math.round(v * 10) / 10;
const rng = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
const pal = (n) => n
  ? { ink: "#B9C6BC", soft: "#6F8A80", far: "#2C4744", water: "#4E7470", hull: "#2F5E63", hull2: "#234A50", wood: "#6B5138", wood2: "#4E3B2A", paper: "#D9CFB8", cream: "#EFE6D0", leaf: "#5E8A62", leaf2: "#3E6448", gold: "#E8B04A", sand: "#3A3F36", dark: "#16211F", lit: "#FFD27A", fruit: "#C98A35" }
  : { ink: "#2E3833", soft: "#7D9088", far: "#A9BDB2", water: "#7FA3A0", hull: "#5E9AA0", hull2: "#457D85", wood: "#A07A52", wood2: "#7A5A3C", paper: "#FBF9F2", cream: "#EFE8D6", leaf: "#5E8A4A", leaf2: "#46683A", gold: "#E1A93A", sand: "#DDD3B8", dark: "#2E3833", lit: "#CFDCD6", fruit: "#E39A34" };
const P = (d, o = "") => `<path d="${d}" ${o}/>`;
const line = (c, w, body, o = "") => `<g fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}>${body}</g>`;
const glow = (id, c) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity=".75"/><stop offset=".35" stop-color="${c}" stop-opacity=".22"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const wrap = (body, defs = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><defs>${defs}</defs>${body}</svg>`;

function ripples(y0, y1, c, seed, x0 = 0, x1 = W) {
  const r = rng(seed); let d = "";
  for (let y = y0; y < y1; y += 5 + (y - y0) * 0.07) {
    const k = (y - y0) / (y1 - y0);
    for (let x = x0 + r() * 60; x < x1; x += 40 + r() * (70 + 60 * k)) {
      const l = 8 + r() * (14 + 26 * k), a = 0.6 + 1.4 * k;
      d += `M${r1(x)} ${r1(y + r() * 3)}q${r1(l / 4)} ${r1(-a)} ${r1(l / 2)} 0t${r1(l / 2)} 0`;
    }
  }
  return line(c, 1.1, P(d));
}
function hump(x, w, h, y, c, seed) {
  const r = rng(seed); let d = `M${x} ${y}`; const n = Math.round(w / 9);
  for (let i = 1; i <= n; i++) { const t = i / n, e = Math.sin(Math.PI * Math.pow(t, 0.85)) * h; d += `q${r1(w / n / 2)} ${r1(-3 - r() * 4 + (i === 1 ? -e : 0))} ${r1(w / n)} ${r1((i === n ? y : y - e) - (i === 1 ? y : prev))}`; var prev = i === n ? y : y - e; }
  return P(d + "Z", `fill="${c}"`);
}
/** A coconut palm: a leaning ringed trunk, drooping fronds with leaflets, nuts. */
function coconut(x, y, tx, ty, s, c, seed) {
  const r = rng(seed), cx = x + (tx - x) * 0.15, cy = (y + ty) / 2;
  const at = (t) => [(1 - t) ** 2 * x + 2 * t * (1 - t) * cx + t * t * tx, (1 - t) ** 2 * y + 2 * t * (1 - t) * cy + t * t * ty];
  let L = "", R = ""; const rings = [];
  for (let i = 0; i <= 20; i++) { const t = i / 20, [a, b] = at(t), w = (5.2 - 2.8 * t + (i === 0 ? 2.5 : 0)) * s; L += `${i ? "L" : "M"}${r1(a - w)} ${r1(b)}`; R = `L${r1(a + w)} ${r1(b)}` + R; if (i && i < 20) rings.push(`M${r1(a - w)} ${r1(b)}q${r1(w)} ${r1(1.8 * s)} ${r1(2 * w)} ${r1(-0.8 * s)}`); }
  let out = P(L + R + "Z", `fill="${c.wood}" stroke="${c.ink}" stroke-width="1"`) + line(c.wood2, 0.9, P(rings.join("")));
  let far = "", near = "";
  [[-168, 62], [-142, 58], [-112, 46], [-72, 44], [-40, 56], [-12, 64], [18, 56], [162, 54], [196, 50]].forEach(([a, len], i) => {
    const l = len * s, ra = (a * Math.PI) / 180, ex = tx + Math.cos(ra) * l, ey = ty + Math.sin(ra) * l * 0.62 + l * 0.42, qx = tx + Math.cos(ra) * l * 0.55, qy = ty + Math.sin(ra) * l * 0.75 - l * 0.12;
    let d = `M${r1(tx)} ${r1(ty)}Q${r1(qx)} ${r1(qy)} ${r1(ex)} ${r1(ey)}`, f = "";
    for (let k = 2; k <= 15; k++) { const t = k / 15, px = (1 - t) ** 2 * tx + 2 * t * (1 - t) * qx + t * t * ex, py = (1 - t) ** 2 * ty + 2 * t * (1 - t) * qy + t * t * ey, g = (15 - 7 * Math.abs(t - 0.45) * 2) * s * (0.85 + r() * 0.3), dir = Math.sign(Math.cos(ra)) || 1; f += `M${r1(px)} ${r1(py)}q${r1(dir * 2 * s)} ${r1(g * 0.5)} ${r1(dir * 5 * s)} ${r1(g)}M${r1(px)} ${r1(py)}q${r1(dir * 4 * s)} ${r1(-g * 0.15)} ${r1(dir * 9 * s)} ${r1(g * 0.32)}`; }
    if (i % 2) near += d + f; else far += d + f;
  });
  out += line(c.leaf2, 1.7 * s, P(far)) + line(c.leaf, 1.7 * s, P(near));
  [[-5, 5], [4, 7], [0, 10], [8, 3]].forEach(([a, b]) => (out += `<circle cx="${r1(tx + a * s)}" cy="${r1(ty + b * s)}" r="${r1(4 * s)}" fill="${c.wood}" stroke="${c.ink}" stroke-width=".8"/>`));
  return out;
}

/** A: home, Kien Giang's coast. A fishing boat with painted eyes, a woven
 *  basket boat on the sand; at night the squid boats' lamps. */
export function sea(n) {
  const c = pal(n), r = rng(77);
  let o = "";
  o += hump(150, 150, 26, 92, c.far, 5) + hump(262, 90, 14, 92, c.far, 9) + hump(610, 190, 34, 92, c.far, 21) + hump(770, 90, 17, 92, c.far, 31);
  o += line(c.soft, 1, P(`M0 92H${W}`));
  // Far boats on the horizon: by night a lamp each, on its own reflection.
  [[232, 0.8], [284, 1], [690, 0.75], [742, 1]].forEach(([x, s]) => {
    if (n) o += `<circle cx="${x}" cy="86" r="${26 * s}" fill="url(#g)"/>`;
    o += `<g transform="translate(${x} 93) scale(${s})">${P("M-13 -4q13 4 24 -2l5 -4q-1 8 -6 10h-20Z", `fill="${n ? c.dark : c.hull2}"`)}${line(c.ink, 1, P("M-5 -4v-6h8v6M-1 -10v-7"))}</g>`;
    if (n) o += `<circle cx="${x - 1}" cy="84" r="1.8" fill="${c.lit}"/>` + line(c.lit, 1.2, P(`M${x - 5} 99h9M${x - 3} 104h7M${x - 6} 110h8M${x - 2} 117h5`), `opacity=".7"`);
  });
  o += ripples(100, 205, c.water, 11);
  // The boat, at anchor. Waterline 178.
  const hull = "M306 130C305 150 312 168 322 180H590C612 166 634 132 648 90C622 118 590 128 540 133C470 140 380 138 306 130Z";
  if (n) o += `<ellipse cx="455" cy="112" rx="190" ry="96" fill="url(#g)"/>`;
  // House, aft: posts, windows, a tin roof; then mast, boom and the net drying.
  o += P("M330 134V92H420V137Z", `fill="${c.cream}" stroke="${c.ink}" stroke-width="1.3"`);
  o += [338, 366, 394].map((x) => `<rect x="${x}" y="100" width="19" height="15" rx="1" fill="${n ? c.lit : c.hull2}" stroke="${c.ink}" stroke-width="1"/>`).join("");
  o += line(c.ink, 0.8, P("M330 122H420M347.500 100v15M375.500 100v15M403.500 100v15"));
  o += P("M320 92L326 82H426L434 92Z", `fill="${c.hull2}" stroke="${c.ink}" stroke-width="1.2"`) + line(c.ink, 0.7, P(Array.from({ length: 13 }, (_, i) => `M${332 + i * 7.4} 83v8`).join("")), `opacity=".6"`);
  o += line(c.ink, 1, P("M344 82v-10h46v10M344 77h46")) + `<ellipse cx="367" cy="78" rx="12" ry="4.500" fill="${c.paper}" stroke="${c.ink}"/>`;
  o += line(c.wood2, 3, P("M470 136V26")) + line(c.wood2, 2.2, P("M470 60L566 34M470 60L400 44"));
  o += line(c.ink, 0.8, P("M470 28L646 92M470 28L324 84M566 34L470 28M400 44L470 28M566 34L560 131"));
  let net = ""; for (let i = 0; i <= 11; i++) { const x = 482 + i * 7, t = 57 - (x - 470) * 0.27; net += `M${x} ${r1(t)}Q${r1(x + 5)} ${r1((t + 128) / 2)} ${r1(x - 6 + i * 1.6)} ${r1(126 - Math.sin((i / 11) * Math.PI) * 14)}`; if (i < 11) net += `M${x} ${r1(t)}Q${r1(x - 4)} ${r1((t + 128) / 2)} ${r1(x + 4 + i * 1.6)} ${r1(126 - Math.sin(((i + 1) / 11) * Math.PI) * 14)}`; }
  for (let k = 1; k < 7; k++) net += `M${483 + k * 0.8} ${r1(54 + k * 10.500)}q38 ${r1(-6 + k * 1.500)} ${r1(77 - k * 0.6)} ${r1(-20 + k * 2.300)}`;
  o += line(c.soft, 0.75, P(net));
  o += [488, 502, 517, 533, 549].map((x, i) => `<circle cx="${x}" cy="${[121, 114, 111, 113, 121][i]}" r="2.700" fill="${c.gold}" stroke="${c.ink}" stroke-width=".7"/>`).join("");
  // Lamps on the forestay and the boom: unlit glass by day.
  for (let i = 1; i <= 6; i++) { const x = 470 + i * 24, y = 28 + ((x - 470) * 64) / 176 + 5; if (n) o += `<circle cx="${r1(x)}" cy="${r1(y)}" r="15" fill="url(#g)"/>`; o += `<circle cx="${r1(x)}" cy="${r1(y)}" r="2.900" fill="${n ? c.lit : c.paper}" stroke="${n ? c.gold : c.ink}" stroke-width=".9"/>`; }
  o += P(hull, `fill="${c.hull}" stroke="${c.ink}" stroke-width="1.6" stroke-linejoin="round"`);
  o += P("M309 150C313 164 317 173 322 180H590C599 173 608 162 617 149C560 158 390 160 309 150Z", `fill="${c.wood}"`);
  o += line(c.ink, 0.8, P("M307 139C390 148 480 148 545 142C590 137 622 124 641 105M309 150C390 160 560 158 617 149M313 161C400 169 540 168 608 160M317 171C400 177 540 176 600 171"), `opacity=".7"`);
  o += line(c.cream, 2.4, P("M307 134.500C390 143 480 143 545 137C590 132 622 118 643 100"));
  // The eye every southern boat is painted with, so it finds its way home.
  o += `<g transform="translate(598 143) rotate(-24)"><ellipse rx="13" ry="7.500" fill="${c.paper}" stroke="${c.dark}" stroke-width="1.500"/><circle cx="2" r="4.600" fill="${c.dark}"/><circle cx="3.500" cy="-1.500" r="1.300" fill="${c.paper}"/></g>`;
  o += [440, 453].map((x) => P(`M${x - 6} 126h12l-1.500 11h-9Z`, `fill="${c.gold}" stroke="${c.ink}" stroke-width=".9"`)).join("");
  o += line(c.ink, 1, P("M640 104Q668 150 690 176"));
  o += line(c.water, 1.4, P("M300 183q14 -3 28 0t28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0 28 0M330 190q12 -2 24 0t24 0M420 191q12 -2 24 0t24 0M520 189q12 -2 24 0t24 0"));
  if (n) o += line(c.lit, 1.5, P("M500 188h16M540 192h20M480 197h22M524 200h14M566 186h12M508 206h18"), `opacity=".55"`);
  // The sand, a coconut, and the woven basket boat with its paddle.
  o += P(`M0 206C90 196 190 200 300 212C450 226 640 214 ${W} 222V${H}H0Z`, `fill="${c.sand}"`) + line(c.soft, 1.1, P(`M0 206C90 196 190 200 300 212C450 226 640 214 ${W} 222M40 201q60 -5 120 0M330 219q80 7 170 3`));
  let dots = ""; for (let i = 0; i < 90; i++) dots += `M${r1(r() * W)} ${r1(226 + r() * 20)}h.1`; o += line(c.soft, 1.3, P(dots));
  o += coconut(70, 226, 128, 62, 1, c, 3) + coconut(44, 230, 26, 104, 0.8, c, 8);
  o += line(c.leaf2, 1.4, P("M58 230q-6 -8 -14 -10M62 230q-1 -10 -6 -15M80 229q2 -9 8 -13M84 230q6 -7 14 -8"));
  const basket = "M176 208C178 232 200 242 226 242S274 232 276 208Z";
  o += `<g transform="rotate(-5 226 225)">` + P(basket, `fill="${c.wood}" stroke="${c.ink}" stroke-width="1.400"`) + `<clipPath id="b">${P(basket)}</clipPath><g clip-path="url(#b)">` + line(c.wood2, 0.9, P(Array.from({ length: 22 }, (_, i) => `M${150 + i * 7} 244l22 -40M${160 + i * 7} 204l22 40`).join(""))) + `</g>` + `<ellipse cx="226" cy="208" rx="51" ry="8.500" fill="${c.wood2}" stroke="${c.ink}" stroke-width="1.400"/><ellipse cx="226" cy="208" rx="46" ry="6" fill="${n ? c.dark : "#5F4630"}"/>` + line(c.gold, 1.6, P("M176 208q50 17 100 0")) + `</g>`;
  o += line(c.wood2, 3, P("M196 214L268 190")) + P("M264 186l20 -7q5 3 2 8l-19 7Z", `fill="${c.wood}" stroke="${c.ink}" stroke-width="1"`);
  return wrap(o, glow("g", c.gold));
}

/** B: a floating market on the Mekong. Each boat hangs what it sells on a pole. */
export function market(n) {
  const c = pal(n); let o = "";
  // The far bank: nipa palms, a stilt house.
  let nipa = ""; const r = rng(41);
  for (let x = 0; x < W; x += 11) { const h = 22 + r() * 22; for (const a of [-0.7, -0.35, 0, 0.35, 0.7]) nipa += `M${x} 98q${r1(a * h * 0.3)} ${r1(-h * 0.7)} ${r1(a * h)} ${r1(-h * (1 - Math.abs(a) * 0.45))}`; }
  o += line(c.far, 2.2, P(nipa)) + line(c.soft, 1, P(`M0 98H${W}`));
  o += `<g transform="translate(-190 0)">` + P("M640 92V66H716V92Z", `fill="${c.cream}" stroke="${c.ink}"`) + P("M630 68L650 46H706L726 68Z", `fill="${c.wood}" stroke="${c.ink}"`) + `<rect x="656" y="72" width="13" height="12" fill="${n ? c.lit : c.hull2}" stroke="${c.ink}" stroke-width=".8"/><rect x="684" y="72" width="13" height="20" fill="${c.wood2}"/>` + line(c.wood2, 2, P("M646 92v14M664 92v14M692 92v14M710 92v14")) + `</g>`;
  o += ripples(106, 258, c.water, 15);
  const pine = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="5.500" ry="7.500" fill="${c.fruit}" stroke="${c.ink}" stroke-width=".8"/>${line(c.wood2, 0.6, P("M-4 -4L4 4M4 -4L-4 4M-5 0L0 6M5 0L0 -6"))}${line(c.leaf, 1.600, P("M0 -7V-16M0 -7Q-3 -12 -6 -14M0 -7Q3 -12 6 -14"))}</g>`;
  const pump = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="9" ry="6.500" fill="${c.gold}" stroke="${c.ink}" stroke-width=".9"/>${line(c.wood2, 0.7, P("M0 -6.500V6.500M-4.500 -5.500q-3 5.500 0 11M4.500 -5.500q3 5.500 0 11"))}${line(c.leaf2, 1.600, P("M0 -6.500v-3"))}</g>`;
  const melon = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="9.500" ry="7.500" fill="${c.leaf}" stroke="${c.ink}" stroke-width=".9"/>${line(c.leaf2, 1.200, P("M-6 -5.500q-3 5.500 0 11M0 -7.500q-1.500 7.500 0 15M6 -5.500q3 5.500 0 11"))}</g>`;
  const boat = (x, y, s, len, fruit, flip) => {
    const L = len, g = [];
    g.push(P(`M${L * 0.2} -10V-34Q${L * 0.36} -54 ${L * 0.55} -34V-10Z`, `fill="${c.wood}" stroke="${c.ink}" stroke-width="1.200"`));
    g.push(line(c.wood2, 0.9, P([0.25, 0.3, 0.35, 0.4, 0.45, 0.5].map((t) => `M${r1(L * t)} -12V${r1(-34 - Math.sin(((t - 0.2) / 0.35) * Math.PI) * 9)}`).join("") + `M${L * 0.2} -26H${L * 0.55}`)));
    g.push(P(`M${L * 0.2 - 5} -31Q${L * 0.36} -58 ${L * 0.55 + 6} -31`, `fill="none" stroke="${c.ink}" stroke-width="2"`));
    if (n) g.push(`<circle cx="${L * 0.6}" cy="-28" r="30" fill="url(#g)"/><circle cx="${L * 0.6}" cy="-27" r="3.400" fill="${c.lit}" stroke="${c.gold}"/>` + line(c.ink, 0.8, P(`M${L * 0.56} -34L${L * 0.6} -31`)));
    [0, 1, 2].forEach((row) => { for (let i = 0; i < 6 - row; i++) g.push(fruit(L * 0.62 + row * 5 + i * 10.500, -13 - row * 9.500, 0.72)); });
    g.push(line(c.wood2, 2.4, P(`M${L * 0.58} -8L${L * 0.64} -96`)) + line(c.ink, 0.8, P(`M${L * 0.64} -94l14 3M${L * 0.64 - 1} -78l13 3M${L * 0.64 + 14} -91v8M${L * 0.64 + 12} -75v7`)) + fruit(L * 0.64 + 14, -74, 0.95) + fruit(L * 0.64 + 12, -58, 0.95));
    g.push(P(`M-6 -22C4 -10 20 -8 ${L * 0.3} -7H${L * 0.75}C${L * 0.88} -8 ${L} -14 ${L + 14} -28C${L + 8} -4 ${L * 0.9} 12 ${L * 0.82} 14H${L * 0.14}C8 12 -2 -4 -6 -22Z`, `fill="${c.hull}" stroke="${c.ink}" stroke-width="1.400" stroke-linejoin="round"`));
    g.push(line(c.cream, 1.800, P(`M-2 -15C10 -4 24 -2 ${L * 0.3} -1H${L * 0.75}C${L * 0.9} -2 ${L} -8 ${L + 9} -20`)) + line(c.ink, 0.7, P(`M8 5Q${L * 0.5} 9 ${L * 0.94} 4`)));
    g.push(`<g transform="translate(${L - 8} -5) rotate(-28)"><ellipse rx="7" ry="4" fill="${c.paper}" stroke="${c.dark}"/><circle cx="1" r="2.400" fill="${c.dark}"/></g>`);
    g.push(line(c.water, 1.3, P(`M-4 17q9 -2 18 0${"t18 0".repeat(Math.floor(L / 18))}M20 23q9 -2 18 0t18 0M${L * 0.6} 23q9 -2 18 0t18 0`)));
    if (n) g.push(line(c.lit, 1.300, P(`M${L * 0.52} 21h14M${L * 0.56} 27h18M${L * 0.54} 33h9`), `opacity=".6"`));
    return `<g transform="translate(${flip ? x + L * s : x} ${y}) scale(${flip ? -s : s} ${s})">${g.join("")}</g>`;
  };
  o += boat(330, 124, 0.7, 170, melon, true) + boat(520, 152, 0.95, 190, pump, false) + boat(90, 188, 1.3, 210, pine, false);
  o += P("M470 214C500 228 610 228 652 210C640 236 620 238 606 238H514C494 238 480 230 470 214Z", `fill="${c.wood}" stroke="${c.ink}" stroke-width="1.300"`) + line(c.ink, 0.8, P("M478 223C520 234 600 234 644 220")) + [530, 546, 562, 578].map((x, i) => (i % 2 ? melon : pump)(x, 219, 0.9)).join("") + line(c.wood2, 2.4, P("M604 222L668 186")) ;
  o += line(c.water, 1.300, P("M464 241q10 -2 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0"));
  return wrap(o, glow("g", c.gold));
}

/** C: bringing the kumquat home for Tet, on a motorbike, past the tube houses. */
export function street(n) {
  const c = pal(n), r = rng(19); let o = "";
  const cols = n ? ["#35524F", "#2B4543", "#3D5048", "#2F4B52"] : ["#DDE3D6", "#EADFC4", "#CFDDD9", "#E6E0D0"];
  let x = 0, i = 0;
  while (x < W) {
    const w = 42 + Math.floor(r() * 22), h = 92 + Math.floor(r() * 82), y = 214 - h, floors = Math.floor(h / 32);
    o += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${cols[i % 4]}" stroke="${c.soft}" stroke-width="1"/>`;
    if (i % 3 === 0) o += P(`M${x + 5} ${y}v-11h${w - 10}v11`, `fill="${cols[(i + 1) % 4]}" stroke="${c.soft}"`); else o += `<rect x="${x + w - 20}" y="${y - 12}" width="14" height="9" rx="4" fill="${c.paper}" stroke="${c.soft}"/>` + line(c.soft, 1, P(`M${x + w - 17} ${y - 3}v3M${x + w - 9} ${y - 3}v3`));
    for (let f = 0; f < floors - 1; f++) { const fy = y + 9 + f * 32, lit = n && r() > 0.42; o += `<rect x="${x + 8}" y="${fy}" width="${w - 16}" height="15" fill="${lit ? c.lit : c.far}" stroke="${c.soft}" stroke-width=".9"/>` + line(c.soft, 0.9, P(`M${x + w / 2} ${fy}v15M${x + 4} ${fy + 21}h${w - 8}M${x + 4} ${fy + 16}h${w - 8}` + Array.from({ length: Math.floor((w - 8) / 5) }, (_, k) => `M${x + 6 + k * 5} ${fy + 16}v5`).join(""))); if (r() > 0.45) o += line(c.leaf, 1.500, P(`M${x + 9} ${fy + 16}q-2 -5 -5 -5M${x + 10} ${fy + 16}q0 -6 1 -8M${x + 11} ${fy + 16}q3 -5 6 -5`)); }
    o += `<rect x="${x + 6}" y="190" width="${w - 12}" height="24" fill="${n && r() > 0.5 ? c.lit : c.far}" stroke="${c.soft}"/>` + P(`M${x + 1} 190l5 -9h${w - 12}l5 9Z`, `fill="${i % 2 ? c.gold : c.hull}" stroke="${c.ink}" stroke-width=".8"`);
    x += w; i++;
  }
  // The pole and its famous tangle.
  o += line(c.ink, 3, P("M664 216V40")) + line(c.ink, 2, P("M646 52h36M650 62h28"));
  let wires = ""; for (let k = 0; k < 9; k++) wires += `M664 ${50 + k * 2.200}Q${330 + k * 14} ${78 + k * 6} 0 ${30 + k * 5}M664 ${50 + k * 2.200}Q770 ${70 + k * 5} ${W} ${44 + k * 4}`;
  o += line(c.ink, 0.8, P(wires), `opacity=".8"`) + line(c.ink, 1, P("M656 66q-12 14 2 20t8 -14M670 64q14 12 2 22t-10 -8M660 72q-16 4 -8 16"));
  o += P(`M0 214H${W}V${H}H0Z`, `fill="${c.sand}"`) + line(c.soft, 1.2, P(`M0 214H${W}M0 219H${W}`)) + line(c.paper, 2, P(Array.from({ length: 9 }, (_, k) => `M${30 + k * 100} 241h44`).join("")), `opacity=".6"`);
  const wheel = (wx) => `<circle cx="${wx}" cy="0" r="17" fill="none" stroke="${c.dark === "#16211F" ? "#0D1514" : c.dark}" stroke-width="5"/><circle cx="${wx}" cy="0" r="13.500" fill="none" stroke="${c.ink}" stroke-width="1"/>` + line(c.ink, 0.7, P(Array.from({ length: 10 }, (_, k) => `M${wx} 0L${r1(wx + 13 * Math.cos((k * Math.PI) / 5))} ${r1(13 * Math.sin((k * Math.PI) / 5))}`).join(""))) + `<circle cx="${wx}" r="3" fill="${c.ink}"/>`;
  const bike = (bx, by, s, body, load, shirt, helmet) => {
    let g = wheel(0) + wheel(74);
    g += line(c.ink, 3, P("M74 0L62 -42M0 0L20 -4H40"));
    g += P("M-14 -18Q-4 -28 14 -26L36 -24Q44 -10 54 -14L60 -42L67 -40L62 -8Q56 0 44 -2L22 -4Q8 -16 -14 -18Z", `fill="${body}" stroke="${c.ink}" stroke-width="1.300" stroke-linejoin="round"`);
    g += P("M-10 -29Q8 -35 34 -28L32 -23Q10 -27 -9 -24Z", `fill="${c.dark}"`) + P("M57 -20Q74 -30 92 -12L87 -10Q76 -22 61 -14Z", `fill="${body}" stroke="${c.ink}" stroke-width="1"`);
    g += line(c.ink, 2.200, P("M61 -43l-9 -5M61 -43l5 -5")) + P("M60 -47h9l3 6l-8 3Z", `fill="${body}" stroke="${c.ink}"`) + `<circle cx="71" cy="-42" r="3" fill="${n ? c.lit : c.paper}" stroke="${c.ink}" stroke-width=".8"/>` + line(c.ink, 2.800, P("M4 4H-20"));
    if (n) g += P("M73 -45L150 -58V-14L73 -39Z", `fill="${c.lit}" opacity=".13"`);
    g += load;
    g += P("M18 -32Q14 -56 22 -66Q32 -70 38 -62Q42 -46 36 -30Z", `fill="${shirt}" stroke="${c.ink}" stroke-width="1.200"`);
    g += line(c.dark === "#16211F" ? "#9FB0A8" : c.dark, 7, P("M27 -31L46 -29L48 -10")) + line(c.ink, 2.400, P("M45 -8h9")) + line(shirt, 5, P("M32 -58L42 -46L52 -48"));
    g += `<circle cx="32" cy="-76" r="8" fill="${n ? "#D9B48F" : "#E8C6A0"}" stroke="${c.ink}" stroke-width="1"/>` + P("M22 -76Q22 -88 33 -88Q43 -87 42 -76Z", `fill="${helmet}" stroke="${c.ink}" stroke-width="1.200"`) + line(c.ink, 1.200, P("M40 -77h5"));
    return `<g transform="translate(${bx} ${by}) scale(${s})">${g}</g>`;
  };
  // The kumquat, in its glazed pot, roped to the seat.
  let tree = P("M-26 -34h28l-4 -20h-20Z", `fill="${c.hull}" stroke="${c.ink}" stroke-width="1.200"`) + line(c.cream, 1.500, P("M-25 -40h26")) + line(c.wood2, 3, P("M-12 -54V-72"));
  let leaves = "", nuts = "";
  for (let k = 0; k < 330; k++) { const h = Math.sqrt(r()), y = -62 - h * 78, w = (1 - (h - 0.12) ** 2) * 33 * (h < 0.12 ? 0.8 : 1), lx = -12 + (r() * 2 - 1) * w, a = r() * 6.28; leaves += `M${r1(lx)} ${r1(y)}q${r1(4 * Math.cos(a))} ${r1(4 * Math.sin(a) - 2)} ${r1(7 * Math.cos(a))} ${r1(7 * Math.sin(a))}`; if (k % 7 === 0) nuts += `<circle cx="${r1(lx)}" cy="${r1(y)}" r="3" fill="${c.fruit}" stroke="${c.wood2}" stroke-width=".6"/>`; }
  tree += line(c.leaf2, 3, P(leaves), `opacity=".9"`) + line(c.leaf, 1.500, P(leaves)) + nuts + line(c.wood2, 1.200, P("M-24 -44L18 -28M2 -44L-10 -26"));
  const box = `<rect x="-26" y="-62" width="38" height="30" rx="2" fill="${c.wood}" stroke="${c.ink}" stroke-width="1.200"/>` + line(c.wood2, 1, P("M-26 -52h38M-26 -42h38")) + `<rect x="-22" y="-82" width="32" height="20" rx="2" fill="${c.cream}" stroke="${c.ink}" stroke-width="1.200"/>` + line(c.ink, 1, P("M-6 -82v50M-24 -62L10 -34"));
  o += bike(120, 214, 0.78, c.gold, box, c.paper, c.hull) + bike(500, 210, 0.7, c.hull, "", c.cream, c.gold);
  o += bike(300, 229, 1.050, c.hull2, tree, c.cream, c.gold);
  return wrap(o);
}
