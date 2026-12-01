/**
 * Cap Côtier — bibliothèque de figures vectorielles.
 * Toutes les illustrations (balises, rythmes de feux, feux de navires, marques de jour,
 * pavillons, signaux sonores, signaux portuaires, règles de barre) sont dessinées ici en SVG.
 *
 * Usage HTML : <figure class="fig" data-fig="mark" data-type="card-n"></figure>
 * Usage JS   : Figures.render({ fig: "mark", type: "card-n" })
 */
(function () {
  "use strict";

  let uid = 0;
  const nextId = (p) => `${p}${++uid}`;

  const C = {
    red: "#d8343a", redDark: "#a51f27",
    green: "#169a55", greenDark: "#0d6b3a",
    yellow: "#f6c400", yellowDark: "#c79a00",
    black: "#1b2230", white: "#fbfaf6", blue: "#1f5fbf",
    orange: "#ff7a1a", ink: "#13243a",
    lightW: "#fff7d6", lightR: "#ff4b4b", lightG: "#36e07a", lightY: "#ffd23f", lightB: "#4f8dff"
  };

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // ------------------------------------------------------------------
  // BALISES (marques AISM région A)
  // ------------------------------------------------------------------
  const MARKS = {
    "lat-port":   { label: "Marque latérale bâbord", bands: [[C.red, 1]], top: "can-red", light: C.lightR },
    "lat-stbd":   { label: "Marque latérale tribord", bands: [[C.green, 1]], top: "cone-green", light: C.lightG },
    "pref-stbd":  { label: "Bifurcation — chenal préféré à tribord", bands: [[C.red, 1], [C.green, 1], [C.red, 1]], top: "can-red", light: C.lightR },
    "pref-port":  { label: "Bifurcation — chenal préféré à bâbord", bands: [[C.green, 1], [C.red, 1], [C.green, 1]], top: "cone-green", light: C.lightG },
    "card-n":     { label: "Cardinale Nord", bands: [[C.black, 1], [C.yellow, 1]], top: "cones-up", light: C.lightW },
    "card-s":     { label: "Cardinale Sud", bands: [[C.yellow, 1], [C.black, 1]], top: "cones-down", light: C.lightW },
    "card-e":     { label: "Cardinale Est", bands: [[C.black, 1], [C.yellow, 1], [C.black, 1]], top: "cones-diamond", light: C.lightW },
    "card-w":     { label: "Cardinale Ouest", bands: [[C.yellow, 1], [C.black, 1], [C.yellow, 1]], top: "cones-hourglass", light: C.lightW },
    "isolated":   { label: "Danger isolé", bands: [[C.black, 1], [C.red, 1], [C.black, 1]], top: "balls-black", light: C.lightW },
    "safewater":  { label: "Eaux saines", stripes: [C.red, C.white], top: "ball-red", light: C.lightW },
    "special":    { label: "Marque spéciale", bands: [[C.yellow, 1]], top: "x-yellow", light: C.lightY },
    "newdanger":  { label: "Bouée d’épave d’urgence", stripes: [C.blue, C.yellow], top: "cross-yellow", light: C.lightB }
  };

  function topmark(kind, cx, baseY) {
    // baseY = bas du voyant ; dessin vers le haut
    const s = 'stroke="#0d1420" stroke-width="1.6" stroke-linejoin="round"';
    switch (kind) {
      case "can-red":
        return `<rect x="${cx - 11}" y="${baseY - 26}" width="22" height="26" rx="2" fill="${C.red}" ${s}/>`;
      case "cone-green":
        return `<path d="M${cx} ${baseY - 28} L${cx + 14} ${baseY} L${cx - 14} ${baseY} Z" fill="${C.green}" ${s}/>`;
      case "cones-up":
        return `<path d="M${cx} ${baseY - 44} L${cx + 12} ${baseY - 24} L${cx - 12} ${baseY - 24} Z" fill="${C.black}" ${s}/>
                <path d="M${cx} ${baseY - 20} L${cx + 12} ${baseY} L${cx - 12} ${baseY} Z" fill="${C.black}" ${s}/>`;
      case "cones-down":
        return `<path d="M${cx - 12} ${baseY - 44} L${cx + 12} ${baseY - 44} L${cx} ${baseY - 24} Z" fill="${C.black}" ${s}/>
                <path d="M${cx - 12} ${baseY - 20} L${cx + 12} ${baseY - 20} L${cx} ${baseY} Z" fill="${C.black}" ${s}/>`;
      case "cones-diamond": // bases opposées (Est)
        return `<path d="M${cx} ${baseY - 44} L${cx + 12} ${baseY - 24} L${cx - 12} ${baseY - 24} Z" fill="${C.black}" ${s}/>
                <path d="M${cx - 12} ${baseY - 20} L${cx + 12} ${baseY - 20} L${cx} ${baseY} Z" fill="${C.black}" ${s}/>`;
      case "cones-hourglass": // pointes opposées (Ouest)
        return `<path d="M${cx - 12} ${baseY - 44} L${cx + 12} ${baseY - 44} L${cx} ${baseY - 24} Z" fill="${C.black}" ${s}/>
                <path d="M${cx} ${baseY - 20} L${cx + 12} ${baseY} L${cx - 12} ${baseY} Z" fill="${C.black}" ${s}/>`;
      case "balls-black":
        return `<circle cx="${cx}" cy="${baseY - 32}" r="10" fill="${C.black}" ${s}/>
                <circle cx="${cx}" cy="${baseY - 10}" r="10" fill="${C.black}" ${s}/>`;
      case "ball-red":
        return `<circle cx="${cx}" cy="${baseY - 12}" r="12" fill="${C.red}" ${s}/>`;
      case "x-yellow":
        return `<g transform="translate(${cx} ${baseY - 13}) rotate(45)"><rect x="-3.5" y="-16" width="7" height="32" fill="${C.yellow}" ${s}/><rect x="-16" y="-3.5" width="32" height="7" fill="${C.yellow}" ${s}/><rect x="-3" y="-3" width="6" height="6" fill="${C.yellow}"/></g>`;
      case "cross-yellow":
        return `<g transform="translate(${cx} ${baseY - 14})"><rect x="-3.5" y="-14" width="7" height="28" fill="${C.yellow}" ${s}/><rect x="-14" y="-3.5" width="28" height="7" fill="${C.yellow}" ${s}/><rect x="-3" y="-3" width="6" height="6" fill="${C.yellow}"/></g>`;
    }
    return "";
  }

  function markSVG(type, opts = {}) {
    const m = MARKS[type];
    if (!m) return "";
    const id = nextId("mk");
    const cx = 60;
    const bodyTop = 74, bodyBot = 168, bw = 22;
    // Forme du corps : cylindre (bâbord), cône (tribord), charpente pour les autres marques
    const shape = m.top === "can-red" ? "can" : m.top === "cone-green" ? "cone" : "pillar";
    const bodyPath = () => {
      if (shape === "can") return `M${cx - 27} ${bodyTop + 6} Q${cx} ${bodyTop - 2} ${cx + 27} ${bodyTop + 6} L${cx + 29} ${bodyBot} L${cx - 29} ${bodyBot} Z`;
      if (shape === "cone") return `M${cx - 6} ${bodyTop - 4} L${cx + 6} ${bodyTop - 4} L${cx + 33} ${bodyBot} L${cx - 33} ${bodyBot} Z`;
      return `M${cx - 22} ${bodyTop} L${cx + 22} ${bodyTop} L${cx + 32} ${bodyBot} L${cx - 32} ${bodyBot} Z`;
    };
    let body = "";
    const clip = `<clipPath id="${id}c"><path d="${bodyPath()}"/></clipPath>`;
    if (m.bands) {
      const total = m.bands.reduce((a, b) => a + b[1], 0);
      let y = bodyTop;
      const h = bodyBot - bodyTop;
      m.bands.forEach(([col, w]) => {
        const bh = (h * w) / total;
        body += `<rect x="20" y="${y}" width="80" height="${bh + 0.5}" fill="${col}"/>`;
        y += bh;
      });
    } else if (m.stripes) {
      const n = 6;
      for (let i = 0; i < n; i++) {
        body += `<rect x="${24 + (i * 72) / n}" y="${bodyTop}" width="${72 / n + 0.5}" height="${bodyBot - bodyTop}" fill="${m.stripes[i % 2]}"/>`;
      }
    }
    const light = opts.light
      ? `<circle cx="${cx}" cy="4" r="17" fill="url(#${id}g)"/><circle cx="${cx}" cy="4" r="5" fill="${m.light}" stroke="#0d1420" stroke-opacity=".35" stroke-width="1"/>`
      : "";
    const mastTop = opts.light ? 8 : 22;
    return `<svg viewBox="0 -16 120 212" class="svg-mark" role="img" aria-label="${esc(m.label)}">
      <defs>${clip}
        <linearGradient id="${id}s" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity=".18"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>
        <radialGradient id="${id}g"><stop offset="0" stop-color="${m.light}" stop-opacity=".95"/><stop offset=".35" stop-color="${m.light}" stop-opacity=".45"/><stop offset="1" stop-color="${m.light}" stop-opacity="0"/></radialGradient>
      </defs>
      <ellipse cx="${cx}" cy="183" rx="50" ry="7" class="fig-water-shadow"/>
      ${light}
      <line x1="${cx}" y1="${mastTop}" x2="${cx}" y2="${bodyTop}" stroke="#0d1420" stroke-width="3"/>
      ${opts.noTop ? "" : topmark(m.top, cx, 66)}
      <g clip-path="url(#${id}c)">${body}<rect x="20" y="${bodyTop}" width="80" height="${bodyBot - bodyTop}" fill="url(#${id}s)"/></g>
      <path d="${bodyPath()}" fill="none" stroke="#0d1420" stroke-width="1.8" stroke-linejoin="round"/>
      ${opts.num ? `<text x="${cx}" y="128" text-anchor="middle" font-family="Atkinson Hyperlegible Next, Arial, sans-serif" font-weight="700" font-size="26" fill="#fff" stroke="#0d1420" stroke-width="1" paint-order="stroke">${esc(opts.num)}</text>` : ""}
      <path d="M${cx - bw - 18} ${bodyBot} Q${cx} ${bodyBot - 8} ${cx + bw + 18} ${bodyBot} L${cx + bw + 12} ${bodyBot + 12} Q${cx} ${bodyBot + 17} ${cx - bw - 12} ${bodyBot + 12} Z" fill="${(m.bands ? m.bands[m.bands.length - 1][0] : m.stripes[0])}" stroke="#0d1420" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M4 182 q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" class="fig-wave" stroke-width="2"/>
    </svg>`;
  }

  // ------------------------------------------------------------------
  // RYTHMES DE FEUX
  // ------------------------------------------------------------------
  // Séquences [allumé, éteint, allumé, éteint, ...] en secondes sur une période.
  const RHYTHMS = {
    "F":         { name: "Feu fixe", seq: [12, 0] },
    "Fl":        { name: "Éclats (Fl)", seq: [0.6, 4.4] },
    "LFl":       { name: "Éclat long (LFl)", seq: [2, 8] },
    "Q":         { name: "Scintillant (Q) — 60/min", seq: [0.5, 0.5] },
    "VQ":        { name: "Scintillant rapide (VQ) — 120/min", seq: [0.25, 0.25] },
    "Oc":        { name: "Occultations (Oc)", seq: [4, 1] },
    "Iso":       { name: "Isophase (Iso)", seq: [2, 2] },
    "Mo(A)":     { name: "Morse « A » (· —)", seq: [0.5, 0.5, 1.5, 5.5] },
    "Fl(2)":     { name: "2 éclats groupés", seq: [0.5, 1, 0.5, 4] },
    "Fl(3)":     { name: "3 éclats groupés", seq: [0.5, 1, 0.5, 1, 0.5, 6.5] },
    "Fl(2+1)":   { name: "Éclats groupés (2+1)", seq: [0.5, 0.8, 0.5, 2, 0.5, 5.7] },
    "Q(3)":      { name: "3 scintillements toutes les 10 s", seq: [0.5, 0.5, 0.5, 0.5, 0.5, 7.5] },
    "VQ(3)":     { name: "3 scintillements rapides toutes les 5 s", seq: [0.25, 0.25, 0.25, 0.25, 0.25, 3.75] },
    "Q(6)+LFl":  { name: "6 scintillements + 1 éclat long toutes les 15 s", seq: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 2, 7] },
    "VQ(6)+LFl": { name: "6 scintillements rapides + 1 éclat long toutes les 10 s", seq: [0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 2, 5] },
    "Q(9)":      { name: "9 scintillements toutes les 15 s", seq: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 6.5] },
    "VQ(9)":     { name: "9 scintillements rapides toutes les 10 s", seq: [0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 5.75] },
    "SOS":       { name: "Trois éclats courts, trois longs, trois courts", seq: [0.4, 0.4, 0.4, 0.4, 0.4, 1.2, 1.2, 0.4, 1.2, 0.4, 1.2, 1.2, 0.4, 0.4, 0.4, 0.4, 0.4, 3.6] }
  };
  const LIGHT_COLORS = { W: C.lightW, R: C.lightR, G: C.lightG, Y: C.lightY, B: C.lightB };
  const LIGHT_NAMES = { W: "blanc", R: "rouge", G: "vert", Y: "jaune", B: "bleu" };

  function rhythmSVG(code, color = "W") {
    const r = RHYTHMS[code];
    if (!r) return "";
    const period = r.seq.reduce((a, b) => a + b, 0);
    const win = Math.max(period * (period < 6 ? 2 : 1), 10);
    const W = 280, H = 72, x0 = 12, x1 = W - 12, y = 14, h = 20;
    const sc = (x1 - x0) / win;
    const fid = nextId("rg");
    const col = LIGHT_COLORS[color] || C.lightW;
    let t = 0, blocks = "";
    while (t < win - 0.001) {
      for (let i = 0; i < r.seq.length && t < win; i++) {
        const d = Math.min(r.seq[i], win - t);
        if (i % 2 === 0 && d > 0) {
          blocks += `<rect x="${(x0 + t * sc).toFixed(1)}" y="${y}" width="${Math.max(d * sc, 2).toFixed(1)}" height="${h}" rx="2" fill="${col}" filter="url(#${fid})"/>`;
        }
        t += r.seq[i];
      }
    }
    let ticks = "";
    for (let s = 0; s <= win; s++) {
      const x = x0 + s * sc;
      ticks += `<line x1="${x.toFixed(1)}" y1="${y + h + 6}" x2="${x.toFixed(1)}" y2="${y + h + (s % 5 === 0 ? 12 : 9)}" class="fig-tick"/>`;
      if (s % 5 === 0) ticks += `<text x="${x.toFixed(1)}" y="${y + h + 24}" class="fig-tick-label" text-anchor="middle">${s} s</text>`;
    }
    return `<svg viewBox="0 0 ${W} ${H}" class="svg-rhythm" role="img" aria-label="${esc(r.name)} ${LIGHT_NAMES[color] || ""}">
      <defs><filter id="${fid}" x="-50%" y="-80%" width="200%" height="260%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <rect x="2" y="${y - 8}" width="${W - 4}" height="${h + 16}" rx="8" class="fig-night"/>
      ${blocks}
      ${ticks}
    </svg>`;
  }

  // ------------------------------------------------------------------
  // FEUX DE NAVIRES (vue de nuit)
  // ------------------------------------------------------------------
  function lightsSVG(rowsSpec = "W") {
    const rows = String(rowsSpec).split("|").map((r) => r.trim().split(/\s+/));
    const W = 240, H = 170;
    const top = 26, bottom = 120;
    const n = rows.length;
    const id = nextId("lt");
    let dots = "";
    rows.forEach((row, ri) => {
      const yy = n === 1 ? (top + bottom) / 2 : top + ((bottom - top) * ri) / (n - 1);
      const m = row.length;
      const spread = Math.min(150, 46 * (m - 1));
      row.forEach((tok, ci) => {
        if (tok === "GR") {
          // Fanal bicolore : un seul feu, moitié verte (à gauche vu de l'avant) et moitié rouge
          const xx = m === 1 ? W / 2 : W / 2 - spread / 2 + (spread * ci) / (m - 1);
          dots += `<circle cx="${xx}" cy="${yy}" r="20" fill="url(#${id}G)" opacity=".8"/><circle cx="${xx}" cy="${yy}" r="20" fill="url(#${id}R)" opacity=".8"/>
            <path d="M${xx} ${yy - 7} A7 7 0 0 0 ${xx} ${yy + 7} Z" fill="${C.lightG}"/><path d="M${xx} ${yy - 7} A7 7 0 0 1 ${xx} ${yy + 7} Z" fill="${C.lightR}"/>
            <line x1="${xx}" y1="${yy - 7}" x2="${xx}" y2="${yy + 7}" stroke="#050b18" stroke-width="1"/>`;
          return;
        }
        if (tok === "." || !LIGHT_COLORS[tok]) return;
        const xx = m === 1 ? W / 2 : W / 2 - spread / 2 + (spread * ci) / (m - 1);
        const col = LIGHT_COLORS[tok];
        dots += `<circle cx="${xx}" cy="${yy}" r="19" fill="url(#${id}${tok})"/><circle cx="${xx}" cy="${yy}" r="7" fill="${col}"/><circle cx="${xx - 1.5}" cy="${yy - 1.5}" r="2" fill="#fff" opacity=".8"/>`;
      });
    });
    const grads = Object.keys(LIGHT_COLORS).map((k) => `<radialGradient id="${id}${k}"><stop offset="0" stop-color="${LIGHT_COLORS[k]}" stop-opacity=".9"/><stop offset=".3" stop-color="${LIGHT_COLORS[k]}" stop-opacity=".35"/><stop offset="1" stop-color="${LIGHT_COLORS[k]}" stop-opacity="0"/></radialGradient>`).join("");
    const desc = rows.map((r) => r.filter((t) => t !== ".").map((t) => (t === "GR" ? "un fanal bicolore vert et rouge" : LIGHT_NAMES[t] || t)).join(" et ")).filter(Boolean).join(", puis ");
    return `<svg viewBox="0 0 ${W} ${H}" class="svg-lights" role="img" aria-label="Feux vus de nuit, de haut en bas : ${esc(desc)}">
      <defs>${grads}<linearGradient id="${id}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050b18"/><stop offset=".72" stop-color="#0b1a33"/><stop offset=".72" stop-color="#061024"/><stop offset="1" stop-color="#030812"/></linearGradient></defs>
      <rect width="${W}" height="${H}" rx="12" fill="url(#${id}sky)"/>
      <g fill="#fff" opacity=".35"><circle cx="22" cy="18" r=".9"/><circle cx="64" cy="40" r=".7"/><circle cx="200" cy="22" r="1"/><circle cx="214" cy="58" r=".6"/><circle cx="36" cy="88" r=".6"/></g>
      <path d="M0 140 q20 -3 40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#2a4a7a" stroke-width="1.2" fill="none" opacity=".7"/>
      <path d="M10 152 q20 -3 40 0 t40 0 t40 0 t40 0 t40 0" stroke="#2a4a7a" stroke-width="1" fill="none" opacity=".45"/>
      ${dots}
    </svg>`;
  }

  // ------------------------------------------------------------------
  // MARQUES DE JOUR
  // ------------------------------------------------------------------
  function shapesSVG(spec = "ball", layout) {
    const list = String(spec).split(",").map((s) => s.trim()).filter(Boolean);
    if (layout === "triangle") {
      // Une marque en tête de mât, une à chaque extrémité de la vergue (déminage)
      const ball = (x, y) => `<circle cx="${x}" cy="${y}" r="14" class="fig-shape"/>`;
      return `<svg viewBox="0 0 170 150" class="svg-shapes is-wide" role="img" aria-label="Marques de jour : trois boules en triangle, une en tête de mât et une à chaque bout de vergue">
        <line x1="85" y1="10" x2="85" y2="144" class="fig-yard"/>
        <path d="M22 62 L148 62" class="fig-yard"/>
        <line x1="85" y1="10" x2="85" y2="24" class="fig-halyard"/>
        <line x1="28" y1="62" x2="28" y2="84" class="fig-halyard"/><line x1="142" y1="62" x2="142" y2="84" class="fig-halyard"/>
        ${ball(85, 36)}${ball(28, 98)}${ball(142, 98)}
      </svg>`;
    }
    const step = 40, W = 120;
    const H = 40 + list.length * step + 24;
    let g = "";
    const cx = 60;
    list.forEach((s, i) => {
      const cy = 40 + i * step + step / 2 - 4;
      switch (s) {
        case "ball": g += `<circle cx="${cx}" cy="${cy}" r="15" class="fig-shape"/>`; break;
        case "cone-up": g += `<path d="M${cx} ${cy - 16} L${cx + 16} ${cy + 14} L${cx - 16} ${cy + 14} Z" class="fig-shape"/>`; break;
        case "cone-down": g += `<path d="M${cx - 16} ${cy - 14} L${cx + 16} ${cy - 14} L${cx} ${cy + 16} Z" class="fig-shape"/>`; break;
        case "diamond": g += `<path d="M${cx} ${cy - 19} L${cx + 13} ${cy} L${cx} ${cy + 19} L${cx - 13} ${cy} Z" class="fig-shape"/>`; break;
        case "cylinder": g += `<rect x="${cx - 12}" y="${cy - 17}" width="24" height="34" rx="2" class="fig-shape"/>`; break;
        case "cross": // croix droite du signal d’ouragan (SHOM, Ouvrage 3, § 2.3.2)
          g += `<path d="M${cx - 8} ${cy - 21} h16 v13 h13 v16 h-13 v13 h-16 v-13 h-13 v-16 h13 Z" class="fig-shape"/>`; break;
      }
    });
    return `<svg viewBox="0 0 ${W} ${H}" class="svg-shapes" role="img" aria-label="Marques de jour : ${esc(list.join(", "))}">
      <line x1="${cx}" y1="14" x2="${cx}" y2="${H - 10}" class="fig-halyard"/>
      <path d="M${cx - 30} 14 L${cx + 30} 14" class="fig-yard"/>
      ${g}
    </svg>`;
  }

  // ------------------------------------------------------------------
  // PAVILLONS
  // ------------------------------------------------------------------
  function flagBody(f, x, y, w, h, id) {
    switch (f) {
      case "A":
        return `<path d="M${x} ${y} H${x + w / 2} V${y + h} H${x} Z" fill="${C.white}"/>
                <path d="M${x + w / 2} ${y} H${x + w} L${x + w * 0.74} ${y + h / 2} L${x + w} ${y + h} H${x + w / 2} Z" fill="#1d4fa8"/>
                <path d="M${x} ${y} H${x + w} L${x + w * 0.74} ${y + h / 2} L${x + w} ${y + h} H${x} Z" fill="none" class="fig-flag-edge"/>`;
      case "N": {
        let s = "";
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) s += `<rect x="${x + (c * w) / 4}" y="${y + (r * h) / 4}" width="${w / 4 + 0.3}" height="${h / 4 + 0.3}" fill="${(r + c) % 2 ? C.white : "#1d4fa8"}"/>`;
        return s + `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" class="fig-flag-edge"/>`;
      }
      case "C": {
        const cols = ["#1d4fa8", C.white, C.red, C.white, "#1d4fa8"];
        return cols.map((c, i) => `<rect x="${x}" y="${y + (i * h) / 5}" width="${w}" height="${h / 5 + 0.3}" fill="${c}"/>`).join("") + `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" class="fig-flag-edge"/>`;
      }
      case "diver-red":
        return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C.red}"/><path d="M${x} ${y} L${x + w * 0.16} ${y} L${x + w} ${y + h * 0.82} L${x + w} ${y + h} L${x + w * 0.84} ${y + h} L${x} ${y + h * 0.18} Z" fill="${C.white}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" class="fig-flag-edge"/>`;
      case "ski":
        return `<path d="M${x} ${y} L${x + w * 1.25} ${y + h * 0.32} L${x} ${y + h * 0.64} Z" fill="${C.orange}" class="fig-flag-edge"/>`;
      case "H": // blanc au guindant, rouge au battant
        return `<rect x="${x}" y="${y}" width="${w / 2 + 0.3}" height="${h}" fill="${C.white}"/><rect x="${x + w / 2}" y="${y}" width="${w / 2}" height="${h}" fill="${C.red}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" class="fig-flag-edge"/>`;
      case "B": // rouge, en forme de guidon (battant échancré)
        return `<path d="M${x} ${y} H${x + w} L${x + w * 0.72} ${y + h / 2} L${x + w} ${y + h} H${x} Z" fill="${C.red}" class="fig-flag-edge"/>`;
      case "square":
        return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#1d4fa8"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" class="fig-flag-edge"/>`;
      case "national":
        return `<rect x="${x}" y="${y}" width="${w / 3 + 0.3}" height="${h}" fill="#1d3fa8"/><rect x="${x + w / 3}" y="${y}" width="${w / 3 + 0.3}" height="${h}" fill="${C.white}"/><rect x="${x + (2 * w) / 3}" y="${y}" width="${w / 3}" height="${h}" fill="${C.red}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" class="fig-flag-edge"/>`;
      case "T": // rouge au guindant : l’inverse du pavillon national
        return `<rect x="${x}" y="${y}" width="${w / 3 + 0.3}" height="${h}" fill="${C.red}"/><rect x="${x + w / 3}" y="${y}" width="${w / 3 + 0.3}" height="${h}" fill="${C.white}"/><rect x="${x + (2 * w) / 3}" y="${y}" width="${w / 3}" height="${h}" fill="#1d4fa8"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" class="fig-flag-edge"/>`;
      case "pf": {
        const cx = x + w / 2, cy = y + h / 2, r = h * 0.2;
        return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C.red}"/><rect x="${x}" y="${y + h / 4}" width="${w}" height="${h / 2}" fill="${C.white}"/>
          <clipPath id="${id}d"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>
          <g clip-path="url(#${id}d)"><rect x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" fill="#f2b400"/>
          <rect x="${cx - r}" y="${cy + r * 0.25}" width="${2 * r}" height="${r}" fill="#1d4fa8"/>
          <path d="M${cx - r} ${cy + r * 0.5} q${r / 4} -${r / 6} ${r / 2} 0 t${r / 2} 0 t${r / 2} 0 t${r / 2} 0" stroke="${C.white}" stroke-width="1" fill="none"/>
          <path d="M${cx - r * 0.6} ${cy + r * 0.12} h${r * 1.2} l-${r * 0.2} ${r * 0.14} h-${r * 0.8} z" fill="${C.red}"/></g>
          <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" class="fig-flag-edge"/>`;
      }
    }
    return "";
  }

  function flagSVG(f) {
    const id = nextId("fl");
    const names = { H: "Pavillon H (pilote à bord)", B: "Pavillon B, rouge (matières dangereuses)", "ball-flag": "Boule noire au-dessus d’un pavillon carré (détresse)", A: "Pavillon A (plongeurs)", N: "Pavillon N", C: "Pavillon C", NC: "Pavillons N au-dessus de C (détresse)", "diver-red": "Pavillon plongée rouge à diagonale blanche", ski: "Flamme orange (ski nautique)", national: "Pavillon national", T: "Pavillon T", pf: "Pavillon de la Polynésie française" };
    const W = 150;
    if (f === "ball-flag") {
      return `<svg viewBox="0 0 ${W} 150" class="svg-flag" role="img" aria-label="${names[f]}">
        <line x1="18" y1="6" x2="18" y2="146" class="fig-pole"/>
        <line x1="18" y1="10" x2="62" y2="10" class="fig-halyard"/><line x1="62" y1="10" x2="62" y2="22" class="fig-halyard"/>
        <circle cx="62" cy="38" r="16" class="fig-shape"/>
        <g class="fig-flutter">${flagBody("square", 20, 64, 84, 76, id)}</g>
      </svg>`;
    }
    if (f === "NC") {
      return `<svg viewBox="0 0 ${W} 170" class="svg-flag" role="img" aria-label="${names.NC}">
        <line x1="18" y1="6" x2="18" y2="166" class="fig-pole"/>
        <g class="fig-flutter">${flagBody("N", 20, 12, 108, 70, id)}</g>
        <g class="fig-flutter">${flagBody("C", 20, 88, 108, 70, id)}</g>
      </svg>`;
    }
    return `<svg viewBox="0 0 ${W} 110" class="svg-flag" role="img" aria-label="${esc(names[f] || f)}">
      <line x1="18" y1="6" x2="18" y2="106" class="fig-pole"/>
      <g class="fig-flutter">${flagBody(f, 20, 12, 108, 72, id)}</g>
    </svg>`;
  }

  // ------------------------------------------------------------------
  // SIGNAUX SONORES
  // ------------------------------------------------------------------
  function soundSVG(pattern = ".") {
    const p = String(pattern).replace(/[^.\-=]/g, "");
    const unit = 14, gap = 9;
    let x = 12, bars = "";
    for (const ch of p) {
      const w = ch === "=" ? unit * 14 : ch === "-" ? unit * 4 : unit;
      bars += `<rect x="${x}" y="22" width="${w}" height="16" rx="8" class="fig-sound-bar ${ch === "." ? "is-short" : "is-long"}"/>`;
      x += w + gap;
    }
    const W = Math.max(x + 4, 80);
    const label = [...p].map((c) => (c === "=" ? "son continu" : c === "-" ? "son prolongé" : "son bref")).join(", ");
    return `<svg viewBox="0 0 ${W} 60" class="svg-sound" role="img" aria-label="${label}">${bars}</svg>`;
  }

  // ------------------------------------------------------------------
  // SIGNAUX DE TRAFIC PORTUAIRE (3 feux verticaux)
  // ------------------------------------------------------------------
  // flash : false (fixes), true (à éclats / clignotants) ou "occ" (à occultations : allumés, brièvement éteints)
  function portSVG(lights = "RRR", flash = false) {
    const anim = flash === "occ" ? "fig-occult" : flash ? "fig-blink" : "";
    const id = nextId("pt");
    const ls = String(lights).toUpperCase().split("").slice(0, 3);
    let g = "";
    ls.forEach((t, i) => {
      const col = LIGHT_COLORS[t] || C.lightW;
      const cy = 34 + i * 40;
      g += `<circle cx="60" cy="${cy}" r="22" fill="url(#${id}${t})" class="${anim}"/><circle cx="60" cy="${cy}" r="9" fill="${col}" class="${anim}"/>${flash ? `<circle cx="60" cy="${cy}" r="15" class="${flash === "occ" ? "fig-occ-ring" : "fig-flash-ring"}"/>` : ""}`;
    });
    const grads = Object.keys(LIGHT_COLORS).map((k) => `<radialGradient id="${id}${k}"><stop offset="0" stop-color="${LIGHT_COLORS[k]}" stop-opacity=".85"/><stop offset=".4" stop-color="${LIGHT_COLORS[k]}" stop-opacity=".3"/><stop offset="1" stop-color="${LIGHT_COLORS[k]}" stop-opacity="0"/></radialGradient>`).join("");
    return `<svg viewBox="0 0 120 160" class="svg-port" role="img" aria-label="Signal portuaire : ${ls.map((t) => LIGHT_NAMES[t]).join(", ")}${flash === "occ" ? " (à occultations)" : flash ? " (clignotants)" : ""}">
      <defs>${grads}</defs>
      <rect x="30" y="6" width="60" height="122" rx="14" fill="#0a1322"/>
      <rect x="54" y="128" width="12" height="28" fill="#0a1322"/>
      ${g}
    </svg>`;
  }

  // ------------------------------------------------------------------
  // BATEAU (vue de dessus) — utilisé par les schémas
  // ------------------------------------------------------------------
  function boat(x, y, angle, cls = "fig-boat", scale = 1) {
    return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
      <path d="M0 -26 C10 -14 11 6 9 22 L-9 22 C-11 6 -10 -14 0 -26 Z" class="${cls}"/>
      <rect x="-5" y="-4" width="10" height="11" rx="2" class="fig-boat-cabin"/>
      <circle cx="-9.5" cy="-3" r="2.6" fill="${C.lightR}"/><circle cx="9.5" cy="-3" r="2.6" fill="${C.lightG}"/>
    </g>`;
  }

  const arrowDefs = (id) => `<marker id="${id}a" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="fig-arrowhead"/></marker>
    <marker id="${id}b" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="fig-arrowhead-accent"/></marker>`;

  function encounterSVG(kind = "crossing") {
    const id = nextId("en");
    const W = 300, H = 220;
    let body = "", caption = "";
    const mA = `marker-end="url(#${id}a)"`, mB = `marker-end="url(#${id}b)"`;
    const S = 1.3;
    if (kind === "head-on") {
      body = `${boat(150, 182, 0, "fig-boat is-me", S)}${boat(150, 40, 180, "fig-boat is-other", S)}
        <path d="M150 146 C150 120 176 112 184 92" class="fig-route is-accent" ${mB}/>
        <path d="M150 76 C150 102 124 110 116 130" class="fig-route is-accent" ${mB}/>
        <text x="172" y="196" class="fig-label">Vous</text>
        <text x="172" y="34" class="fig-label">Autre navire</text>
        <text x="20" y="112" class="fig-label-sub">chacun sur tribord</text>`;
      caption = "Routes opposées : chacun vient sur tribord.";
    } else if (kind === "crossing") {
      body = `${boat(86, 182, 0, "fig-boat is-me", S)}${boat(196, 96, -90, "fig-boat is-other", S)}
        <path d="M86 148 L86 52" class="fig-route is-ghost" ${mA}/>
        <path d="M162 96 L30 96" class="fig-route is-ghost" ${mA}/>
        <path d="M86 148 C88 128 130 126 190 134 C246 142 268 128 270 44" class="fig-route is-accent" ${mB}/>
        <text x="112" y="200" class="fig-label">Vous : je m’écarte</text>
        <text x="150" y="56" class="fig-label">Privilégié</text>
        <text x="150" y="70" class="fig-label-sub">sur votre tribord</text>`;
      caption = "Routes croisées : celui qui voit l’autre sur son tribord s’écarte, en passant derrière lui.";
    } else if (kind === "overtaking") {
      body = `${boat(130, 70, 0, "fig-boat is-other", S)}${boat(130, 182, 0, "fig-boat is-me", S)}
        <path d="M130 146 C130 124 210 124 214 86 L214 16" class="fig-route is-accent" ${mB}/>
        <text x="156" y="200" class="fig-label">Rattrapant : s’écarte</text>
        <text x="24" y="74" class="fig-label">Rattrapé</text>`;
      caption = "Dépassement : le navire rattrapant s’écarte, quel que soit son type.";
    } else if (kind === "channel") {
      body = `<path d="M70 0 C60 70 60 150 70 220 L0 220 L0 0 Z" class="fig-land"/><path d="M230 0 C240 70 240 150 230 220 L300 220 L300 0 Z" class="fig-land"/>
        <line x1="150" y1="6" x2="150" y2="214" class="fig-axis"/>
        ${boat(188, 176, 0, "fig-boat is-me", S)}${boat(112, 48, 180, "fig-boat is-other", S)}
        <path d="M188 140 L188 70" class="fig-route is-accent" ${mB}/>
        <path d="M112 84 L112 154" class="fig-route is-accent" ${mB}/>
        <text x="150" y="212" text-anchor="middle" class="fig-label">Serrez la droite</text>`;
      caption = "Chenal étroit : naviguez sur le côté tribord du chenal.";
    }
    return `<svg viewBox="0 0 ${W} ${H}" class="svg-encounter" role="img" aria-label="${esc(caption)}">
      <defs>${arrowDefs(id)}</defs>
      <rect width="${W}" height="${H}" rx="12" class="fig-sea"/>
      ${body}
    </svg>`;
  }

  // ------------------------------------------------------------------
  // SECTEURS DES FEUX DE NAVIGATION
  // ------------------------------------------------------------------
  function sectorsSVG() {
    const cx = 150, cy = 150, R = 118;
    const pt = (deg, r = R) => { const a = ((deg - 90) * Math.PI) / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
    const wedge = (a0, a1, r, cls) => { const [x0, y0] = pt(a0, r), [x1, y1] = pt(a1, r); const large = (a1 - a0 + 360) % 360 > 180 ? 1 : 0; return `<path d="M${cx} ${cy} L${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" class="${cls}"/>`; };
    return `<svg viewBox="0 0 300 300" class="svg-sectors" role="img" aria-label="Secteurs des feux : tête de mât 225°, feux de côté 112,5° chacun, poupe 135°">
      <rect width="300" height="300" rx="14" class="fig-night"/>
      ${wedge(-112.5, 112.5, R, "fig-sector-white")}
      ${wedge(0, 112.5, R - 22, "fig-sector-green")}
      ${wedge(-112.5, 0, R - 22, "fig-sector-red")}
      ${wedge(112.5, 247.5, R - 6, "fig-sector-stern")}
      <path d="M${cx} ${cy - 30} C${cx + 12} ${cy - 16} ${cx + 13} ${cy + 8} ${cx + 10} ${cy + 26} L${cx - 10} ${cy + 26} C${cx - 13} ${cy + 8} ${cx - 12} ${cy - 16} ${cx} ${cy - 30} Z" fill="#e9eef7" stroke="#0d1420" stroke-width="1.5"/>
      <text x="${cx}" y="22" text-anchor="middle" class="fig-sector-label">Tête de mât · 225°</text>
      <text x="262" y="112" text-anchor="middle" class="fig-sector-label is-green">Tribord</text><text x="262" y="126" text-anchor="middle" class="fig-sector-label is-green">112,5°</text>
      <text x="38" y="112" text-anchor="middle" class="fig-sector-label is-red">Bâbord</text><text x="38" y="126" text-anchor="middle" class="fig-sector-label is-red">112,5°</text>
      <text x="${cx}" y="290" text-anchor="middle" class="fig-sector-label">Poupe · 135°</text>
    </svg>`;
  }

  // ------------------------------------------------------------------
  // ROSE DES CARDINALES
  // ------------------------------------------------------------------
  function cardinalRoseSVG() {
    const id = nextId("cr");
    const mini = (type, x, y, label, rh) => `<g transform="translate(${x - 24} ${y - 40}) scale(.4)">${markSVG(type).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "")}</g>
      <text x="${x}" y="${y + 52}" text-anchor="middle" class="fig-rose-label">${label}</text>
      <text x="${x}" y="${y + 67}" text-anchor="middle" class="fig-rose-sub">${rh}</text>`;
    return `<svg viewBox="-6 0 352 370" class="svg-rose" role="img" aria-label="Position des quatre cardinales autour d’un danger">
      <rect width="340" height="360" rx="14" class="fig-sea"/>
      <g class="fig-rose-lines"><line x1="170" y1="60" x2="170" y2="300"/><line x1="50" y1="180" x2="290" y2="180"/>
      <line x1="85" y1="95" x2="255" y2="265"/><line x1="255" y1="95" x2="85" y2="265"/></g>
      <circle cx="170" cy="180" r="34" class="fig-danger-zone"/>
      <path d="M156 186 l6 -14 l6 6 l8 -12 l8 20 z" class="fig-rock"/>
      <text x="170" y="206" text-anchor="middle" class="fig-label-sub">danger</text>
      ${mini("card-n", 170, 62, "Nord", "Q / VQ continu")}
      ${mini("card-e", 292, 160, "Est", "Q(3) / VQ(3)")}
      ${mini("card-s", 170, 262, "Sud", "Q(6)+LFl")}
      ${mini("card-w", 48, 160, "Ouest", "Q(9) / VQ(9)")}
    </svg>`;
  }

  // ------------------------------------------------------------------
  // SIGNAUX DE DÉTRESSE (pyrotechnie, gestes, radio)
  // ------------------------------------------------------------------
  function distressSVG(kind = "hand-flare") {
    const id = nextId("ds");
    const glow = `<radialGradient id="${id}g"><stop offset="0" stop-color="#ff5a4a" stop-opacity=".95"/><stop offset=".35" stop-color="#ff3b30" stop-opacity=".45"/><stop offset="1" stop-color="#ff3b30" stop-opacity="0"/></radialGradient>`;
    const sea = (y) => `<path d="M0 ${y} q15 -4 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0" stroke="#2a4a7a" stroke-width="1.4" fill="none" opacity=".8"/>`;
    const night = (W, H) => `<rect width="${W}" height="${H}" rx="12" fill="#081325"/><g fill="#fff" opacity=".35"><circle cx="20" cy="16" r=".9"/><circle cx="150" cy="24" r="1"/><circle cx="182" cy="70" r=".7"/><circle cx="34" cy="70" r=".6"/></g>`;
    const hull = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 0 L34 0 L26 14 L-28 14 Z" fill="#e9eef7" stroke="#0d1420" stroke-width="1.5" stroke-linejoin="round"/><rect x="-12" y="-12" width="22" height="12" rx="2" fill="#c9d6e6" stroke="#0d1420" stroke-width="1.3"/></g>`;
    let body = "", label = "", W = 200, H = 160;
    if (kind === "hand-flare") {
      label = "Feu à main : un bâton tenu à bout de bras qui brûle d’une lueur rouge vive";
      body = `${night(W, H)}<defs>${glow}</defs>
        <circle cx="96" cy="46" r="46" fill="url(#${id}g)"/>
        <path d="M86 52 C88 40 92 36 96 26 C100 36 106 40 106 52 Z" fill="#ffd7c2"/><path d="M90 52 C92 44 95 40 96 34 C98 40 102 44 102 52 Z" fill="#fff4ec"/>
        <rect x="90" y="52" width="12" height="44" rx="2" fill="#d8343a" stroke="#0d1420" stroke-width="1.3"/>
        <path d="M84 96 h24 v10 a6 6 0 0 1 -6 6 h-12 a6 6 0 0 1 -6 -6 Z" fill="#c98a5a" stroke="#0d1420" stroke-width="1.3"/>
        <path d="M108 104 C130 112 150 124 176 150 L150 160 C132 140 116 128 98 118 Z" fill="#c98a5a" stroke="#0d1420" stroke-width="1.3" stroke-linejoin="round"/>
        ${sea(150)}`;
    } else if (kind === "smoke") {
      label = "Fumigène : une épaisse fumée orange qui s’élève de la surface, près d’un bateau";
      body = `<rect width="${W}" height="${H}" rx="12" class="fig-sea"/>
        <path d="M120 122 C108 110 120 98 112 86 C100 74 116 60 106 48 C96 36 112 22 104 10" fill="none" stroke="#ff8a2a" stroke-width="26" stroke-linecap="round" opacity=".55"/>
        <path d="M120 122 C110 110 122 98 114 86 C104 74 118 60 110 48 C102 36 114 22 108 12" fill="none" stroke="#ff7a1a" stroke-width="13" stroke-linecap="round" opacity=".9"/>
        <ellipse cx="121" cy="126" rx="9" ry="4" fill="#ff7a1a"/>
        ${hull(62, 120, 0.9)}
        <path d="M0 138 q15 -4 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0" class="fig-wave" stroke-width="2" fill="none"/>`;
    } else if (kind === "parachute") {
      label = "Fusée à parachute : une lueur rouge qui descend lentement sous son parachute, haut dans le ciel";
      body = `${night(W, H)}<defs>${glow}</defs>
        <path d="M50 150 C56 100 70 60 92 30" fill="none" stroke="#ffb3a8" stroke-width="1.4" stroke-dasharray="3 5" opacity=".6"/>
        <path d="M84 40 a26 18 0 0 1 52 0 Z" fill="#f2f5fa" opacity=".9"/>
        <path d="M84 40 L110 72 M97 40 L110 72 M110 40 L110 72 M123 40 L110 72 M136 40 L110 72" stroke="#f2f5fa" stroke-width=".9" opacity=".8"/>
        <circle cx="110" cy="78" r="30" fill="url(#${id}g)"/><circle cx="110" cy="76" r="6" fill="#fff1ec"/>
        <path d="M150 72 L150 112" stroke="#9fb3cc" stroke-width="1.6"/><path d="M144 104 L150 114 L156 104" fill="none" stroke="#9fb3cc" stroke-width="1.6"/>
        <text x="160" y="96" class="fig-sector-label">lent</text>
        ${hull(46, 136, 0.7)}${sea(152)}`;
    } else if (kind === "arms") {
      label = "Bras tendus de chaque côté du corps, levés puis abaissés lentement et de façon répétée";
      body = `<rect width="${W}" height="${H}" rx="12" class="fig-sea"/>
        <g stroke="var(--ink)" stroke-width="5" stroke-linecap="round" fill="none">
          <circle cx="100" cy="36" r="11" fill="var(--ink)" stroke="none"/>
          <path d="M100 48 L100 96"/><path d="M100 96 L90 124 M100 96 L110 124"/>
          <path d="M100 58 L60 36 M100 58 L140 36"/>
        </g>
        <path d="M100 58 L60 82 M100 58 L140 82" stroke="var(--ink)" stroke-width="5" stroke-linecap="round" opacity=".28"/>
        <path d="M50 40 Q40 60 50 80" fill="none" stroke="var(--coral)" stroke-width="2.4" marker-end="url(#${id}a)" marker-start="url(#${id}a)"/>
        <path d="M150 40 Q160 60 150 80" fill="none" stroke="var(--coral)" stroke-width="2.4" marker-end="url(#${id}a)" marker-start="url(#${id}a)"/>
        <defs><marker id="${id}a" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="fig-arrowhead-accent"/></marker></defs>
        ${hull(100, 132, 1.1)}
        <path d="M0 148 q15 -4 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0" class="fig-wave" stroke-width="2" fill="none"/>`;
    } else if (kind === "vhf") {
      label = "VHF réglée sur le canal 16 : « MAYDAY, MAYDAY, MAYDAY »";
      body = `<rect width="${W}" height="${H}" rx="12" class="fig-sea"/>
        <rect x="40" y="34" width="120" height="84" rx="10" fill="#1b2230" stroke="#0d1420" stroke-width="1.5"/>
        <rect x="52" y="46" width="62" height="34" rx="4" fill="#bfe8c8"/>
        <text x="83" y="73" text-anchor="middle" font-family="ui-monospace, Menlo, monospace" font-size="26" font-weight="700" fill="#0d3b1c">16</text>
        <circle cx="136" cy="62" r="11" fill="#3a4558" stroke="#0d1420"/>
        <rect x="52" y="90" width="20" height="14" rx="3" fill="#3a4558"/><rect x="78" y="90" width="20" height="14" rx="3" fill="#3a4558"/>
        <rect x="112" y="88" width="38" height="18" rx="4" fill="${C.red}"/>
        <rect x="60" y="118" width="16" height="22" rx="3" fill="#1b2230"/>
        <path d="M166 54 q10 22 0 44 M176 46 q16 30 0 60" fill="none" stroke="var(--coral)" stroke-width="2.4" stroke-linecap="round"/>
        <text x="100" y="24" text-anchor="middle" class="fig-label">MAYDAY ×3</text>`;
    }
    return `<svg viewBox="0 0 ${W} ${H}" class="svg-distress" role="img" aria-label="${esc(label)}">${body}</svg>`;
  }

  // ------------------------------------------------------------------
  // BOUÉES JAUNES (marques spéciales occasionnelles, plages)
  // ------------------------------------------------------------------
  function buoyShape(kind, cx, base, s = 1) {
    const st = 'stroke="#0d1420" stroke-width="1.6" stroke-linejoin="round"';
    const g = (inner) => `<g transform="translate(${cx} ${base}) scale(${s})">${inner}</g>`;
    if (kind === "can") return g(`<rect x="-15" y="-38" width="30" height="40" rx="2" fill="${C.yellow}" ${st}/><ellipse cx="0" cy="-38" rx="15" ry="4" fill="#ffe066" ${st}/>`);
    if (kind === "cone") return g(`<path d="M0 -44 L18 2 L-18 2 Z" fill="${C.yellow}" ${st}/>`);
    return g(`<circle cx="0" cy="-16" r="19" fill="${C.yellow}" ${st}/><path d="M-12 -26 a14 14 0 0 1 10 -6" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".6"/>`);
  }

  function buoySVG(spec = "sphere") {
    const list = String(spec).split(",").map((t) => t.trim()).filter(Boolean);
    const names = { sphere: "sphère", can: "cylindre", cone: "cône" };
    const W = Math.max(120, list.length * 70 + 20), H = 92;
    let g = "";
    list.forEach((k, i) => { g += buoyShape(k, 45 + i * 70 + (W - (list.length * 70 + 20)) / 2, 70); });
    return `<svg viewBox="0 0 ${W} ${H}" class="svg-buoy" role="img" aria-label="Bouées jaunes : ${esc(list.map((k) => names[k] || k).join(", "))}">
      ${g}
      <path d="M4 74 q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" class="fig-wave" stroke-width="2"/>
    </svg>`;
  }

  // ------------------------------------------------------------------
  // PLAGE : BANDE DES 300 M ET CHENAL TRAVERSIER (vue de dessus)
  // ------------------------------------------------------------------
  function beachSVG() {
    const id = nextId("bh");
    const W = 340, H = 290;
    let dots = "", big = "", lane = "";
    for (let x = 18; x <= 160; x += 11) dots += `<circle cx="${x}" cy="74" r="3" fill="${C.yellow}" stroke="#0d1420" stroke-width=".8"/>`;
    for (let x = 18; x <= 330; x += 38) if (x < 200 || x > 300) big += `<circle cx="${x}" cy="184" r="6.5" fill="${C.yellow}" stroke="#0d1420" stroke-width="1.2"/>`;
    for (let y = 62; y <= 186; y += 31) {
      lane += `<rect x="216" y="${y - 6}" width="11" height="12" rx="1.5" fill="${C.yellow}" stroke="#0d1420" stroke-width="1"/>`;
      lane += `<path d="M283 ${y - 7} L290 ${y + 6} L276 ${y + 6} Z" fill="${C.yellow}" stroke="#0d1420" stroke-width="1"/>`;
    }
    return `<svg viewBox="0 0 ${W} ${H}" class="svg-beach" role="img" aria-label="Vue de dessus d’une plage : zone de baignade bordée d’un cordon de petites bouées, limite des 300 m marquée par de grosses sphères jaunes, et chenal traversier balisé par des cylindres jaunes à gauche et des cônes jaunes à droite en venant du large">
      <defs>${arrowDefs(id)}</defs>
      <rect width="${W}" height="${H}" rx="12" class="fig-sea"/>
      <path d="M0 0 H${W} V40 C280 52 220 34 160 44 C100 54 50 38 0 46 Z" class="fig-land"/>
      <text x="16" y="26" class="fig-label">Plage</text>
      <rect x="10" y="50" width="158" height="24" fill="${C.yellow}" opacity=".14"/>
      ${dots}
      <text x="18" y="96" class="fig-label-sub">zone de baignade (cordon)</text>
      <text x="18" y="140" class="fig-label-sub">bande des 300 m :</text>
      <text x="18" y="153" class="fig-label-sub">5 nœuds maximum</text>
      <line x1="0" y1="184" x2="${W}" y2="184" stroke="${C.yellowDark}" stroke-width="1.2" stroke-dasharray="4 6" opacity=".8"/>
      ${big}
      <text x="18" y="208" class="fig-label">Limite des 300 m</text>
      <text x="18" y="222" class="fig-label-sub">grosses sphères jaunes</text>
      ${lane}
      <text x="210" y="128" text-anchor="end" class="fig-label-sub">cylindres</text>
      <text x="296" y="128" class="fig-label-sub">cônes</text>
      <path d="M253 250 L253 58" class="fig-route is-accent" marker-end="url(#${id}b)"/>
      ${boat(253, 250, 0, "fig-boat is-me", 0.8)}
      <text x="250" y="282" text-anchor="middle" class="fig-label">Chenal traversier</text>
      <text x="200" y="252" text-anchor="end" class="fig-label-sub">en venant du large</text>
    </svg>`;
  }

  // ------------------------------------------------------------------
  // MANŒUVRES DE L’ÉPREUVE PRATIQUE (vue de dessus)
  // ------------------------------------------------------------------
  function manoeuvreSVG(kind = "accostage") {
    const id = nextId("mv");
    const W = 300, H = 230;
    const wind = (x, y) => `<g><path d="M${x} ${y} L${x} ${y + 36}" stroke="var(--ink-2)" stroke-width="2.4" marker-end="url(#${id}a)"/><path d="M${x + 14} ${y + 4} L${x + 14} ${y + 32}" stroke="var(--ink-2)" stroke-width="1.6" marker-end="url(#${id}a)"/><text x="${x + 24}" y="${y + 22}" class="fig-label-sub">vent</text></g>`;
    let body = "", label = "";
    if (kind === "accostage") {
      label = "Accostage : arrivée à 30° du quai en petite marche avant ; à 3 ou 4 m, point mort, barre vers le quai et marche arrière, l’arrière vient se plaquer le long du quai";
      body = `<rect x="0" y="0" width="${W}" height="44" class="fig-land"/><text x="14" y="28" class="fig-label">Quai</text>
        ${boat(240, 57, 90, "fig-boat is-other", 1.05).replace("<g ", '<g opacity=".45" ')}
        <text x="286" y="84" text-anchor="end" class="fig-label-sub">arrivée</text>
        <path d="M36 168 L128 115" class="fig-route is-ghost" marker-end="url(#${id}a)"/>
        ${boat(150, 102, 60, "fig-boat is-me", 1.2)}
        <path d="M178 86 L249 45" stroke="var(--coral)" stroke-width="1.4" stroke-dasharray="3 4"/>
        <path d="M197 74 A60 60 0 0 1 189 44" fill="none" stroke="var(--coral)" stroke-width="2"/>
        <text x="160" y="64" class="fig-label">30°</text>
        <text x="150" y="150" class="fig-label">À 3 – 4 m du quai :</text>
        <text x="150" y="164" class="fig-label-sub">point mort, barre vers</text>
        <text x="150" y="176" class="fig-label-sub">le quai, marche arrière</text>
        <text x="20" y="200" class="fig-label-sub">petite marche avant</text>`;
    } else if (kind === "homme-mer") {
      label = "Homme à la mer : revenir perpendiculairement au vent en passant juste au vent de la personne, point mort dès qu’elle passe l’étrave, s’arrêter quand elle est au milieu du bateau";
      body = `${wind(24, 14)}
        <path d="M262 200 C292 150 270 40 196 40 C130 40 56 52 50 92 C46 116 66 124 96 124 L166 124" class="fig-route is-ghost" marker-end="url(#${id}a)"/>
        ${boat(200, 124, 90, "fig-boat is-me", 1.15)}
        <circle cx="200" cy="152" r="7" fill="#ff7a1a" stroke="#0d1420" stroke-width="1.2"/><circle cx="200" cy="152" r="3" fill="#f5d0b0"/>
        <text x="96" y="114" class="fig-label-sub">perpendiculaire au vent</text>
        <text x="186" y="176" text-anchor="end" class="fig-label">Personne au milieu</text>
        <text x="20" y="200" class="fig-label-sub">le bateau, au vent de la personne,</text>
        <text x="20" y="213" class="fig-label-sub">dérive vers elle et l’abrite</text>
        <text x="200" y="32" class="fig-label-sub">s’éloigner</text>`;
    } else if (kind === "coffre") {
      label = "Prise de coffre : arriver face au vent et face au coffre, au pas ; à 3 m, point mort puis marche arrière ; s’arrêter à 1 m du coffre";
      body = `${wind(24, 14)}
        <circle cx="150" cy="44" r="12" fill="#f2f5fa" stroke="#0d1420" stroke-width="1.5"/><circle cx="150" cy="44" r="3" fill="#0d1420"/>
        <text x="170" y="40" class="fig-label">Coffre</text>
        ${boat(150, 96, 0, "fig-boat is-me", 1.25)}
        <text x="126" y="64" text-anchor="end" class="fig-label">arrêt à 1 m</text>
        <path d="M150 212 L150 134" class="fig-route is-accent" marker-end="url(#${id}b)"/>
        <path d="M140 170 h20" stroke="var(--ink)" stroke-width="2"/>
        <text x="168" y="166" class="fig-label">à 3 m :</text>
        <text x="168" y="180" class="fig-label-sub">point mort, puis</text>
        <text x="168" y="192" class="fig-label-sub">marche arrière</text>
        <text x="36" y="206" class="fig-label-sub">au pas, face au vent</text>`;
    }
    return `<svg viewBox="0 0 ${W} ${H}" class="svg-encounter" role="img" aria-label="${esc(label)}">
      <defs>${arrowDefs(id)}</defs>
      <rect width="${W}" height="${H}" rx="12" class="fig-sea"/>
      ${body}
    </svg>`;
  }

  // ------------------------------------------------------------------
  // NŒUDS
  // ------------------------------------------------------------------
  function knotSVG(kind = "cabestan") {
    const rope = (d, extra = "") => `<path d="${d}" fill="none" stroke="#0d1420" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" ${extra}/><path d="${d}" fill="none" stroke="#e6c27a" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" ${extra}/><path d="${d}" fill="none" stroke="#b8893a" stroke-width="10" stroke-dasharray="2 5" stroke-linecap="butt" opacity=".55" ${extra}/>`;
    const W = 300, H = 200;
    let body = "", label = "";
    if (kind === "cabestan") {
      label = "Nœud de cabestan sur une barre, vu de face : les deux tours forment un X sur la barre, et les deux brins sortent au milieu, sous le croisement, en sens opposés";
      body = `<rect x="10" y="80" width="${W - 20}" height="36" rx="18" fill="#aab6c6" stroke="#0d1420" stroke-width="1.5"/>
        <rect x="16" y="85" width="${W - 32}" height="8" rx="4" fill="#fff" opacity=".35"/>
        ${rope("M150 98 L150 18")}
        ${rope("M150 98 L150 182")}
        ${rope("M118 80 L182 116")}
        ${rope("M118 116 L182 80")}
        <text x="164" y="32" class="fig-label">brin 1</text>
        <text x="164" y="176" class="fig-label">brin 2</text>
        <text x="196" y="70" class="fig-label-sub">X sur la barre</text>
        <text x="20" y="146" class="fig-label-sub">les brins sortent sous le</text>
        <text x="20" y="158" class="fig-label-sub">croisement, en sens opposés</text>`;
    } else if (kind === "taquet") {
      label = "Nœud de taquet vu de dessus : 1. un tour mort autour de la base, 2. un huit en croisant d’une corne à l’autre, 3. une demi-clé retournée sur la corne";
      body = `<path d="M50 100 Q50 86 66 86 L234 86 Q250 86 250 100 Q250 114 234 114 L66 114 Q50 114 50 100 Z" fill="#aab6c6" stroke="#0d1420" stroke-width="1.5"/>
        <rect x="122" y="80" width="56" height="40" rx="10" fill="#8e9bad" stroke="#0d1420" stroke-width="1.3"/>
        ${rope("M8 192 C60 176 120 150 176 132 C214 120 214 80 176 72 C140 66 112 76 112 96")}
        ${rope("M112 96 C112 112 128 126 150 126 L232 78 C262 70 268 124 236 122 L70 78 C40 72 34 126 66 122")}
        ${rope("M66 122 C84 120 92 112 86 104 C80 96 66 100 64 110 L28 150")}
        <circle cx="30" cy="172" r="11" fill="var(--ink)"/><text x="30" y="176" text-anchor="middle" font-size="12" font-weight="700" fill="var(--paper)">1</text>
        <circle cx="150" cy="44" r="11" fill="var(--ink)"/><text x="150" y="48" text-anchor="middle" font-size="12" font-weight="700" fill="var(--paper)">2</text>
        <circle cx="40" cy="62" r="11" fill="var(--ink)"/><text x="40" y="66" text-anchor="middle" font-size="12" font-weight="700" fill="var(--paper)">3</text>
        <text x="46" y="190" class="fig-label-sub">tour mort</text>
        <text x="166" y="48" class="fig-label-sub">huit</text>
        <text x="56" y="66" class="fig-label-sub">demi-clé</text>`;
    }
    return `<svg viewBox="0 0 ${W} ${H}" class="svg-knot" role="img" aria-label="${esc(label)}">
      <rect width="${W}" height="${H}" rx="12" class="fig-sea"/>
      ${body}
    </svg>`;
  }

  // ------------------------------------------------------------------
  // API
  // ------------------------------------------------------------------
  function render(spec) {
    if (!spec) return "";
    switch (spec.fig) {
      case "mark": return markSVG(spec.type, { light: spec.light === true || spec.light === "1", num: spec.num, noTop: spec.notop === true || spec.notop === "1" });
      case "rhythm": return rhythmSVG(spec.code, spec.color);
      case "lights": return lightsSVG(spec.rows);
      case "shapes": return shapesSVG(spec.shapes, spec.layout);
      case "flag": return flagSVG(spec.flag);
      case "sound": return soundSVG(spec.pattern);
      case "port": return portSVG(spec.lights, spec.flash === "occ" ? "occ" : spec.flash === true || spec.flash === "1");
      case "encounter": return encounterSVG(spec.case || spec.type);
      case "sectors": return sectorsSVG();
      case "cardinal-rose": return cardinalRoseSVG();
      case "distress": return distressSVG(spec.type);
      case "buoy": return buoySVG(spec.shapes);
      case "beach": return beachSVG();
      case "manoeuvre": return manoeuvreSVG(spec.type);
      case "knot": return knotSVG(spec.type);
    }
    return "";
  }

  /** Remplace toutes les <figure class="fig" data-fig=...> du conteneur par leur dessin. */
  function hydrate(root) {
    if (!root) return;
    root.querySelectorAll("figure.fig[data-fig]:not([data-ready])").forEach((el) => {
      const d = el.dataset;
      const spec = { fig: d.fig, type: d.type, light: d.light, num: d.num, code: d.code, color: d.color, rows: d.rows, shapes: d.shapes, flag: d.flag, pattern: d.pattern, lights: d.lights, flash: d.flash, case: d.case, layout: d.layout, notop: d.notop };
      let svg = render(spec);
      if (!svg) return;
      if (d.neutral) svg = svg.replace(/aria-label="[^"]*"/, 'aria-label="Illustration de la question"');
      const cap = el.querySelector("figcaption");
      const holder = document.createElement("div");
      holder.className = "fig-art fig-" + d.fig;
      holder.innerHTML = svg;
      el.insertBefore(holder, el.firstChild);
      if (d.fig === "sound") {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "fig-play";
        b.setAttribute("aria-label", "Écouter le signal");
        b.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg><span>Écouter</span>`;
        b.addEventListener("click", () => window.soundEngine && window.soundEngine.playPattern(d.pattern));
        holder.appendChild(b);
      }
      if (d.fig === "lights" && d.view && !cap) {
        const fc = document.createElement("figcaption");
        fc.textContent = d.view;
        el.appendChild(fc);
      }
      if (d.fig === "rhythm" && !cap && RHYTHMS[d.code]) {
        const fc = document.createElement("figcaption");
        fc.textContent = RHYTHMS[d.code].name + (d.color && LIGHT_NAMES[d.color] ? " — feu " + LIGHT_NAMES[d.color] : "");
        el.appendChild(fc);
      }
      el.dataset.ready = "1";
    });
  }

  window.Figures = { render, hydrate, markSVG, MARKS, RHYTHMS };
})();
