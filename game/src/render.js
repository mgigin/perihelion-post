// All drawing for Perihelion Post: a bright postal chart, not a
// navy star map. Cream paper, red masthead, stamp planets, and a
// HUD on all four sides so any single frame reads as a whole game.

import { START, WORLDS, MANIFEST, ROUTES, FLARE, VESPER_PAY, FINAL_LEG, fuelAfter, marginAfter } from "./world.js";

export const INK = "#17263b";
export const PAPER = "#f7ead0";
export const RED = "#c1272d";
export const TEAL = "#0e7c7b";
export const GOLD = "#f2b33d";
export const NAVY = "#14213d";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, fill = "#fff8e8") {
  rr(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

export function text(ctx, s, x, y, size, color = INK, weight = 800, align = "left") {
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(s, x, y);
}

export function drawPaper(ctx) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, 1280, 800);
  // perforated stamp border
  ctx.fillStyle = "#e8cf9f";
  for (let x = 8; x < 1280; x += 26) {
    ctx.beginPath(); ctx.arc(x, 6, 5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x, 794, 5, 0, 7); ctx.fill();
  }
  for (let y = 8; y < 800; y += 26) {
    ctx.beginPath(); ctx.arc(6, y, 5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(1274, y, 5, 0, 7); ctx.fill();
  }
  // faint chart grid + stars
  ctx.strokeStyle = "rgba(23,38,59,.07)";
  ctx.lineWidth = 1;
  for (let x = 260; x < 1040; x += 52) { ctx.beginPath(); ctx.moveTo(x, 96); ctx.lineTo(x, 640); ctx.stroke(); }
  for (let y = 110; y < 640; y += 52) { ctx.beginPath(); ctx.moveTo(252, y); ctx.lineTo(1040, y); ctx.stroke(); }
  ctx.fillStyle = "rgba(23,38,59,.35)";
  let seed = 7;
  for (let i = 0; i < 90; i++) {
    seed = (seed * 16807) % 2147483647;
    const x = 260 + (seed % 770);
    seed = (seed * 16807) % 2147483647;
    const y = 104 + (seed % 520);
    ctx.fillRect(x, y, 2.4, 2.4);
  }
}

export function drawMasthead(ctx, state) {
  ctx.fillStyle = RED;
  ctx.fillRect(0, 0, 1280, 88);
  text(ctx, "PERIHELION POST", 26, 52, 46, "#ffffff", 900);
  text(ctx, `ORRERY POST · GRAVITY-ASSIST MAIL ROUTE · SOL ${START.sol}`, 28, 76, 15, "#ffd9a0", 800);
  const chips = [
    ["FUEL", `${state.fuel}/${START.fuelCap}`, GOLD],
    ["DAYS", `${state.days}`, "#39c2d7"],
    ["HULL", `${state.hull}%`, "#58b368"],
    ["CR", state.credits.toLocaleString("en-US"), GOLD],
  ];
  chips.forEach(([label, value, dot], i) => {
    const x = 692 + i * 146;
    rr(ctx, x, 16, 134, 56, 28);
    ctx.fillStyle = "#fff8e8"; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 28, 44, 13, 0, 7);
    ctx.fillStyle = dot; ctx.fill(); ctx.stroke();
    text(ctx, label, x + 48, 38, 12, "#5a6b80", 800);
    text(ctx, value, x + 48, 62, 21, INK, 900);
  });
}

export function drawSun(ctx, state) {
  const x = 630, y = 368, r = 104;
  const g = ctx.createRadialGradient(x - 30, y - 34, 12, x, y, r);
  g.addColorStop(0, "#ffe9a8");
  g.addColorStop(0.55, "#ffb52e");
  g.addColorStop(1, "#f07d18");
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = "#b85c0e"; ctx.stroke();
  // corona ticks
  ctx.strokeStyle = "#f2a13d";
  ctx.lineWidth = 6;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r + 8), y + Math.sin(a) * (r + 8));
    ctx.lineTo(x + Math.cos(a) * (r + 24), y + Math.sin(a) * (r + 24));
    ctx.stroke();
  }
  const labelX = state.phase === "flare" ? x - 56 : x;
  text(ctx, "SOL", labelX, y - 2, 44, INK, 900, "center");
  text(ctx, `PERIHELION IN ${state.days} DAYS`, labelX, y + 26, 13, INK, 800, "center");
  text(ctx, "★ SOL POST ✓", labelX, y + 48, 13, "#7a4a08", 800, "center");
}

export function drawOrbits(ctx) {
  ctx.strokeStyle = "rgba(23,38,59,.45)";
  ctx.lineWidth = 2;
  for (const r of [150, 212, 272]) {
    ctx.beginPath(); ctx.arc(630, 368, r, 0, 7); ctx.stroke();
  }
  // postmark
  ctx.save();
  ctx.translate(352, 158); ctx.rotate(-0.16);
  ctx.beginPath(); ctx.arc(0, 0, 52, 0, 7);
  ctx.lineWidth = 3; ctx.strokeStyle = "rgba(23,38,59,.55)"; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 42, 0, 7); ctx.stroke();
  text(ctx, "POSTMARKED", 0, -12, 12, "rgba(23,38,59,.65)", 800, "center");
  text(ctx, "SOL 214", 0, 6, 15, "rgba(23,38,59,.65)", 900, "center");
  text(ctx, "ORRERY POST", 0, 24, 11, "rgba(23,38,59,.65)", 800, "center");
  ctx.restore();
}

export function drawWorld(ctx, w, state) {
  // stamp perforation halo
  ctx.save();
  ctx.translate(w.x, w.y);
  ctx.fillStyle = "#fffdf4";
  const s = w.r + 13;
  rr(ctx, -s, -s, s * 2, s * 2, 6); ctx.fill();
  ctx.fillStyle = PAPER;
  for (let i = -s; i <= s; i += 11) {
    ctx.beginPath(); ctx.arc(i, -s, 3.4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(i, s, 3.4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(-s, i, 3.4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(s, i, 3.4, 0, 7); ctx.fill();
  }
  ctx.restore();

  const g = ctx.createRadialGradient(w.x - w.r * 0.35, w.y - w.r * 0.4, 4, w.x, w.y, w.r);
  g.addColorStop(0, w.band);
  g.addColorStop(1, w.color);
  ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, 7);
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  // bands
  ctx.save();
  ctx.beginPath(); ctx.arc(w.x, w.y, w.r - 2, 0, 7); ctx.clip();
  ctx.fillStyle = "rgba(255,255,255,.28)";
  for (const dy of [-0.45, -0.05, 0.38]) ctx.fillRect(w.x - w.r, w.y + dy * w.r, w.r * 2, w.r * 0.2);
  ctx.restore();
  if (w.ring) {
    ctx.beginPath();
    ctx.ellipse(w.x, w.y + 6, w.r * 1.55, w.r * 0.42, -0.28, 0, 7);
    ctx.lineWidth = 7; ctx.strokeStyle = GOLD; ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
  }
  text(ctx, `${w.stamp}¢`, w.x + w.r - 2, w.y - w.r + 4, 15, "#ffffff", 900, "right");
  // name + state chip, kept clear of panels
  const labelY = w.y + w.r + 30;
  text(ctx, w.name, w.x, labelY, 19, INK, 900, "center");
  let chip = null, chipFill = TEAL;
  if (w.state === "delivered") chip = "✓ DELIVERED";
  if (w.state === "departed") chip = "✓ DEPARTED";
  if (w.state === "final") { chip = "☆ #9 FINAL STOP"; chipFill = "#2e7fc2"; }
  if (w.id === "vesper" && state.delivered >= 8) chip = "✓ DELIVERED";
  if (chip) {
    const tw = chip.length * 9 + 34;
    rr(ctx, w.x - tw / 2, labelY + 8, tw, 24, 12);
    ctx.fillStyle = chipFill; ctx.fill();
    text(ctx, chip, w.x, labelY + 25, 13, "#ffffff", 800, "center");
  }
  if (w.id === "vesper" && state.delivered < 8) {
    rr(ctx, w.x - 76, w.y - w.r - 46, 152, 28, 14);
    ctx.fillStyle = RED; ctx.fill();
    text(ctx, "#8 DUE SOL 223", w.x, w.y - w.r - 27, 15, "#ffffff", 900, "center");
    ctx.beginPath(); ctx.arc(w.x, w.y, w.r + 22, 0, 7);
    ctx.setLineDash([8, 7]); ctx.lineWidth = 3; ctx.strokeStyle = RED; ctx.stroke();
    ctx.setLineDash([]);
  }
}

export function drawRouteArc(ctx, state) {
  // dashed slingshot path Brine -> around Sol -> Vesper, then Frost
  ctx.save();
  ctx.setLineDash([10, 8]);
  ctx.lineWidth = 5;
  ctx.strokeStyle = TEAL;
  ctx.beginPath();
  ctx.moveTo(446, 500);
  ctx.quadraticCurveTo(700, 560, 806, 402);
  ctx.quadraticCurveTo(884, 300, 852, 258);
  ctx.stroke();
  ctx.strokeStyle = "rgba(193,39,45,.75)";
  ctx.beginPath();
  ctx.moveTo(852, 310);
  ctx.quadraticCurveTo(906, 392, 852, 472);
  ctx.stroke();
  ctx.restore();
  rr(ctx, 896, 356, 92, 30, 15);
  ctx.fillStyle = TEAL; ctx.fill();
  text(ctx, "−16 FUEL", 942, 377, 16, "#ffffff", 900, "center");
}

export function drawShip(ctx, x, y, angle, scale = 1) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle); ctx.scale(scale, scale);
  // exhaust
  ctx.beginPath();
  ctx.moveTo(-52, 0); ctx.lineTo(-96, -13); ctx.lineTo(-84, 0); ctx.lineTo(-96, 13);
  ctx.closePath(); ctx.fillStyle = "#f07d18"; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-52, 0); ctx.lineTo(-78, -7); ctx.lineTo(-70, 0); ctx.lineTo(-78, 7);
  ctx.closePath(); ctx.fillStyle = GOLD; ctx.fill();
  // fins
  ctx.beginPath(); ctx.moveTo(-18, -16); ctx.lineTo(-44, -44); ctx.lineTo(-50, -8); ctx.closePath();
  ctx.fillStyle = RED; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-18, 16); ctx.lineTo(-44, 44); ctx.lineTo(-50, 8); ctx.closePath();
  ctx.fillStyle = RED; ctx.fill(); ctx.stroke();
  // hull
  ctx.beginPath();
  ctx.moveTo(58, 0);
  ctx.quadraticCurveTo(30, -30, -22, -24);
  ctx.quadraticCurveTo(-54, -12, -54, 0);
  ctx.quadraticCurveTo(-54, 12, -22, 24);
  ctx.quadraticCurveTo(30, 30, 58, 0);
  ctx.closePath();
  ctx.fillStyle = "#fff8e8"; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  // nose + window
  ctx.beginPath(); ctx.arc(34, 0, 15, 0, 7);
  ctx.fillStyle = "#8fd0f2"; ctx.fill(); ctx.lineWidth = 3; ctx.stroke();
  // envelope insignia
  rr(ctx, -34, -13, 38, 26, 3);
  ctx.fillStyle = GOLD; ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-34, -13); ctx.lineTo(-15, 2); ctx.lineTo(4, -13);
  ctx.strokeStyle = RED; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
}

export function drawRoutePlanner(ctx, state) {
  panel(ctx, 18, 104, 222, 528);
  text(ctx, "ROUTE PLANNER", 34, 136, 20, INK, 900);
  text(ctx, "BRINE → VESPER → FROST", 34, 158, 13.5, TEAL, 800);
  ROUTES.forEach((route, i) => {
    const y = 172 + i * 118;
    const chosen = state.route === i;
    rr(ctx, 30, y, 198, 104, 12);
    ctx.fillStyle = chosen ? "#d9f2ef" : "#ffffff"; ctx.fill();
    ctx.lineWidth = chosen ? 5 : 2.5;
    ctx.strokeStyle = chosen ? TEAL : "#9db3c8"; ctx.stroke();
    text(ctx, `${route.key}  ${route.name}`, 42, y + 28, 15.5, INK, 900);
    text(ctx, `${route.fuel} FUEL`, 42, y + 62, 27, RED, 900);
    text(ctx, `${route.days} DAYS`, 226, y + 62, 16, INK, 900, "right");
    text(ctx, route.blurb, 42, y + 88, 14, "#43566b", 700);
    rr(ctx, 150, y + 70, 66, 24, 12);
    ctx.fillStyle = route.tagColor; ctx.fill();
    text(ctx, route.tag, 183, y + 87, 13, "#ffffff", 900, "center");
  });
  const route = ROUTES[state.route];
  const planning = state.phase === "plan";
  rr(ctx, 30, 532, 198, 84, 12);
  ctx.fillStyle = NAVY; ctx.fill();
  text(ctx, planning ? "IF YOU FLY THIS:" : "ROUTE LEDGER NOW:", 42, 558, 13, GOLD, 900);
  text(ctx, planning
    ? `Fuel left: ${fuelAfter(route)}  ·  Margin: ${marginAfter(route)}d`
    : `Fuel ${state.fuel}  ·  Window ${state.days}d`, 42, 582, 15, "#ffffff", 800);
  text(ctx, state.delivered >= 9 ? "Route complete ★" : "Then: parcel #9 → FROST ☆", 42, 604, 14, "#8fd0f2", 800);
}

export function drawManifest(ctx, state) {
  panel(ctx, 1046, 104, 216, 528);
  text(ctx, "MAIL MANIFEST", 1062, 136, 19, INK, 900);
  text(ctx, "DELIVERED", 1062, 162, 13, "#5a6b80", 800);
  text(ctx, `${state.delivered}/9`, 1246, 168, 42, RED, 900, "right");
  for (let i = 0; i < 9; i++) {
    ctx.beginPath(); ctx.arc(1072 + i * 21, 188, 8, 0, 7);
    ctx.fillStyle = i < state.delivered ? TEAL : (i === state.delivered ? RED : "#ffffff");
    ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.stroke();
  }
  MANIFEST.forEach(([num, name, kind], i) => {
    const y = 226 + i * 34;
    const done = i < state.delivered;
    if (i === state.delivered) {
      rr(ctx, 1058, y - 20, 192, 30, 8);
      ctx.fillStyle = "#ffe3e0"; ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = RED; ctx.stroke();
    }
    text(ctx, num, 1066, y, 14, "#5a6b80", 800);
    text(ctx, name, 1106, y, 15, INK, 800);
    text(ctx, done ? "✓" : (kind === "final" ? "☆ FINAL" : "▶ NOW"), 1244, y, 13,
      done ? TEAL : (kind === "final" ? "#2e7fc2" : RED), 900, "right");
  });
  rr(ctx, 1058, 540, 192, 76, 12);
  ctx.fillStyle = "#ffffff"; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = "#9db3c8"; ctx.stroke();
  text(ctx, "PERIHELION WINDOW", 1070, 564, 13, INK, 900);
  rr(ctx, 1070, 574, 168, 16, 8);
  ctx.fillStyle = "#f3e2ba"; ctx.fill();
  rr(ctx, 1070, 574, 168 * (1 - state.days / 30), 16, 8);
  ctx.fillStyle = RED; ctx.fill();
  text(ctx, `${state.days} days to closest approach`, 1070, 608, 12.5, "#43566b", 700);
}

export function drawBottomBar(ctx, state, logLines, endgame) {
  rr(ctx, 18, 648, 1244, 134, 16);
  ctx.fillStyle = NAVY; ctx.fill();
  text(ctx, "DISCOVERY LOG", 38, 678, 16, GOLD, 900);
  logLines.forEach((line, i) => {
    text(ctx, line, 38, 704 + i * 26, 15.5, "#ffffff", 700);
  });
  ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(742, 664); ctx.lineTo(742, 766); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1052, 664); ctx.lineTo(1052, 766); ctx.stroke();
  text(ctx, endgame.title, 762, 678, 17, "#ffffff", 900);
  rr(ctx, 762, 690, 270, 20, 10);
  ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fill();
  rr(ctx, 762, 690, 270 * (state.delivered / 9), 20, 10);
  ctx.fillStyle = "#2ec4b6"; ctx.fill();
  text(ctx, endgame.line1, 762, 736, 15, "#8fd0f2", 800);
  text(ctx, endgame.line2, 762, 762, 15, GOLD, 900);
  text(ctx, "CONTROLS", 1072, 678, 15, GOLD, 900);
  text(ctx, "1 / 2 / 3  pick route", 1072, 704, 14.5, "#ffffff", 700);
  text(ctx, "SPACE  launch", 1072, 730, 14.5, "#ffffff", 700);
  text(ctx, "Click a planet to inspect", 1072, 756, 14.5, "#ffffff", 700);
}

export function drawSavingStamp(ctx) {
  ctx.save();
  ctx.translate(500, 592); ctx.rotate(-0.09); ctx.scale(0.88, 0.88);
  rr(ctx, -168, -52, 336, 104, 10);
  ctx.fillStyle = "rgba(255,248,232,.94)"; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = RED; ctx.stroke();
  rr(ctx, -156, -40, 312, 80, 8);
  ctx.lineWidth = 2; ctx.stroke();
  text(ctx, "−38 FUEL", 0, 12, 58, RED, 900, "center");
  text(ctx, "SLINGSHOT SAVING ★", 0, 38, 17, INK, 900, "center");
  ctx.restore();
}

export function drawFlare(ctx, state) {
  // flare wall sweeping in from the sun side
  const g = ctx.createLinearGradient(240, 0, 760, 0);
  g.addColorStop(0, "rgba(240,125,24,.85)");
  g.addColorStop(0.6, "rgba(242,179,61,.45)");
  g.addColorStop(1, "rgba(242,179,61,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(252, 96);
  ctx.quadraticCurveTo(620, 300, 560, 648);
  ctx.lineTo(252, 648);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#f07d18"; ctx.lineWidth = 5;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(280, 170 + i * 96);
    ctx.quadraticCurveTo(520, 210 + i * 92, 660, 160 + i * 100);
    ctx.stroke();
  }
  // crisis banner, readable at thumbnail size
  rr(ctx, 300, 118, 470, 128, 16);
  ctx.fillStyle = "#5e1a12"; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = GOLD; ctx.stroke();
  text(ctx, "☀ FLARE SURGE — FREE THRUST", 326, 152, 21, "#ffd9a0", 900);
  text(ctx, FLARE.velocityGain, 326, 212, 62, "#ffffff", 900);
  text(ctx, `SAIL ${FLARE.sailTempK} · DECIDE IN 00:${FLARE.decideSeconds}`, 326, 238, 17, "#ffb59d", 800);
  // decision cards
  const cards = [
    { d: FLARE.ride, y: 470, fill: RED, sub: `${FLARE.ride.eta} · +1,200cr · HULL ${START.hull + FLARE.ride.hull}` },
    { d: FLARE.reef, y: 552, fill: TEAL, sub: `${FLARE.reef.eta} · −400cr · HULL ${START.hull + FLARE.reef.hull}` },
  ];
  cards.forEach(({ d, y, fill, sub }, i) => {
    rr(ctx, 772, y, 266, 70, 14);
    ctx.fillStyle = fill; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.arc(806, y + 35, 19, 0, 7);
    ctx.fillStyle = "#ffffff"; ctx.fill();
    text(ctx, `${i + 1}`, 806, y + 43, 22, INK, 900, "center");
    text(ctx, d.name, 836, y + 32, 19, "#ffffff", 900);
    text(ctx, sub, 836, y + 56, 13.5, "#ffe9c9", 800);
  });
}

export function drawDeliveredStamp(ctx, x, y, label, sol) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(-0.22);
  ctx.beginPath(); ctx.arc(0, 0, 74, 0, 7);
  ctx.lineWidth = 6; ctx.strokeStyle = "rgba(193,39,45,.85)"; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 60, 0, 7);
  ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, label, 0, 2, 24, "rgba(193,39,45,.9)", 900, "center");
  text(ctx, sol, 0, 28, 15, "rgba(193,39,45,.9)", 800, "center");
  ctx.restore();
}

export function drawLedger(ctx, state) {
  const route = ROUTES[state.route];
  const afterLeg = START.fuel + route.fuel;
  const afterScoop = afterLeg + VESPER_PAY.scoopFuel;
  panel(ctx, 252, 190, 430, 390, "#fffdf4");
  text(ctx, "ROUTE LEDGER — FINAL LEG", 282, 232, 23, INK, 900);
  const rows = [
    ["Fuel at Brine", `${START.fuel}`],
    [`${route.name} leg`, `${route.fuel}  →  ${afterLeg}`],
    ["Ring-ice scoop at Vesper", `+${VESPER_PAY.scoopFuel}  →  ${afterScoop}`],
    ["Final leg to Frost", `${FINAL_LEG.fuel}  →  ${state.fuel}`],
    [`Days: 18 − ${route.days} − 7`, `${state.days} to spare`],
    ["Credits banked", `${state.credits.toLocaleString("en-US")} cr`],
    ["Parcels", "9 / 9 DELIVERED"],
  ];
  rows.forEach(([k, v], i) => {
    const y = 272 + i * 38;
    text(ctx, k, 282, y, 16, "#43566b", 700);
    text(ctx, v, 652, y, 18, INK, 900, "right");
    ctx.strokeStyle = "rgba(23,38,59,.15)"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(282, y + 11); ctx.lineTo(652, y + 11); ctx.stroke();
  });
  text(ctx, "PAYDAY AT FROST: +900 cr", 467, 552, 21, RED, 900, "center");
}
