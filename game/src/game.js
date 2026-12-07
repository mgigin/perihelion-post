// Perihelion Post — deliver nine parcels before the window closes.
// Pick a route (1/2/3), launch with SPACE, answer the flare, stamp
// Vesper, then fly the final leg to Frost. Click any planet to
// inspect it in the discovery log. R restarts the route.

import { START, WORLDS, ROUTES, FLARE, VESPER_PAY, FINAL_LEG } from "./world.js";
import {
  drawPaper, drawMasthead, drawSun, drawOrbits, drawWorld, drawRouteArc,
  drawShip, drawRoutePlanner, drawManifest, drawBottomBar, drawSavingStamp,
  drawFlare, drawDeliveredStamp, drawLedger, text, INK, RED, TEAL, GOLD,
} from "./render.js";

const canvas = document.getElementById("post-canvas");
const ctx = canvas.getContext("2d");

// Frame presets double as screenshot scenes (?frame=1..4); the
// numbers in each preset are the same ledger the playable run
// produces, so screenshots never contradict the game.
const FRAMES = {
  1: { phase: "plan", fuel: 61, days: 18, hull: 92, credits: 1240, delivered: 7, route: 1 },
  2: { phase: "flare", fuel: 45, days: 13, hull: 92, credits: 1240, delivered: 7, route: 1 },
  3: { phase: "vesper", fuel: 65, days: 9, hull: 74, credits: 3120, delivered: 8, route: 1 },
  4: { phase: "ledger", fuel: 37, days: 2, hull: 74, credits: 4020, delivered: 9, route: 1 },
};

let state;
let ship = { x: 738, y: 402, angle: -0.7 };
let flight = null;
let inspectNote = null;

function freshState() {
  return { phase: "plan", fuel: START.fuel, days: START.daysToPerihelion,
    hull: START.hull, credits: START.credits, delivered: START.delivered, route: 1 };
}

function logFor() {
  if (inspectNote) return [inspectNote, "", ""];
  switch (state.phase) {
    case "flare":
      return [
        "SOL 219  Flare class X2.1 rising off the limb — sail at 1,315 K.",
        "SOL 218  Slingshot burn complete: −16 fuel, gravity paid 38.",
        "SOL 214  Departed BRINE with parcels #8 + #9. Tank 61.",
      ];
    case "vesper": {
      const arrivalSol = START.sol + ROUTES[state.route].days;
      return [
        `SOL ${arrivalSol}  VESPER stamped parcel #8. Ring-ice scoop +20 fuel.`,
        `SOL 219  Flare answered: hull now ${state.hull}.`,
        "SOL 214  DISCOVERY: Vesper ring-ice is scoopable — route unlocked.",
      ];
    }
    case "stranded":
      return [
        "VESPER  Final leg refused: fuel or window is short.",
        "Route choice matters — gravity pays what burns cannot.",
        "Press R to fly the route again.",
      ];
    case "ledger":
    case "won": {
      const arrivalSol = START.sol + ROUTES[state.route].days;
      return [
        `SOL ${arrivalSol + FINAL_LEG.days}  FROST stamped parcel #9. Payday +900 cr banked.`,
        `SOL ${arrivalSol}  VESPER stamped parcel #8. Ring-ice scoop +20 fuel.`,
        "SOL 214  Departed BRINE with parcels #8 + #9. Tank 61.",
      ];
    }
    default:
      return [
        "SOL 214  Departed BRINE with parcels #8 + #9. Tank 61.",
        "SOL 214  DISCOVERY: Vesper ring-ice is scoopable → drift route unlocked.",
        "SOL 213  Kite Station stamped parcel #5. Perihelion window: 18 days.",
      ];
  }
}

function endgameFor() {
  if (state.phase === "stranded") {
    return { title: "STRANDED AT VESPER", line1: `8/9 delivered · fuel ${state.fuel} · window ${state.days}d`, line2: "Press R — pick the slingshot" };
  }
  if (state.delivered >= 9) {
    return { title: "ROUTE COMPLETE ★", line1: `9/9 delivered · fuel ${state.fuel} left`, line2: `Payday banked: ${state.credits.toLocaleString("en-US")} cr` };
  }
  if (state.delivered === 8) {
    return { title: "ENDGAME: 1 STOP LEFT", line1: "8/9 delivered · −28 fuel · 7 days", line2: "Deliver #9 before perihelion!" };
  }
  return { title: "ENDGAME: 2 STOPS LEFT", line1: "7/9 delivered · −16 fuel · 9 days", line2: "Deliver #9 before perihelion!" };
}

function drawScene() {
  drawPaper(ctx);
  drawMasthead(ctx, state);
  drawOrbits(ctx);
  drawRouteArc(ctx, state);
  drawSun(ctx, state);
  for (const w of WORLDS) drawWorld(ctx, w, state);
  if (state.phase === "flare") drawFlare(ctx, state);
  drawShip(ctx, ship.x, ship.y, ship.angle, 1.05);
  if (state.phase === "plan") {
    drawSavingStamp(ctx);
    // ship name tag
    ctx.fillStyle = "#17263b";
    ctx.beginPath();
    ctx.roundRect(724, 452, 196, 32, 16);
    ctx.fill();
    text(ctx, `"KESTREL" +4.2 km/s`, 822, 474, 16, "#ffffff", 800, "center");
  }
  if (state.phase === "vesper") {
    drawDeliveredStamp(ctx, 852, 258, "DELIVERED", `SOL ${START.sol + ROUTES[state.route].days}`);
    text(ctx, "+20 FUEL SCOOPED", 905, 150, 22, TEAL, 900, "center");
    text(ctx, "PARCEL #8 STAMPED · +680cr", 880, 408, 19, RED, 900, "center");
  }
  if (state.phase === "stranded") {
    text(ctx, "STRANDED — FINAL LEG SHORT", 852, 408, 22, RED, 900, "center");
    text(ctx, "Press R to fly again", 852, 438, 17, INK, 800, "center");
  }
  if (state.phase === "ledger" || state.phase === "won") {
    drawLedger(ctx, state);
    drawDeliveredStamp(ctx, 852, 472, "DELIVERED", `SOL ${START.sol + ROUTES[state.route].days + FINAL_LEG.days}`);
  }
  drawRoutePlanner(ctx, state);
  drawManifest(ctx, state);
  drawBottomBar(ctx, state, logFor(), endgameFor());
}

function flyTo(x, y, angle, done) {
  flight = { x0: ship.x, y0: ship.y, x1: x, y1: y, a0: ship.angle, a1: angle, t: 0, done };
}

function tick() {
  if (flight) {
    flight.t += 0.016;
    const k = Math.min(1, flight.t);
    const ease = 1 - Math.pow(1 - k, 3);
    ship.x = flight.x0 + (flight.x1 - flight.x0) * ease;
    ship.y = flight.y0 + (flight.y1 - flight.y0) * ease - Math.sin(ease * Math.PI) * 60;
    ship.angle = flight.a0 + (flight.a1 - flight.a0) * ease;
    if (k >= 1) { const d = flight.done; flight = null; if (d) d(); }
  }
  drawScene();
  requestAnimationFrame(tick);
}

function launch() {
  if (state.phase === "plan") {
    const route = ROUTES[state.route];
    state.fuel += route.fuel;
    state.phase = "flare";
    state.days = 13; // flare catches the ship mid-leg, sol 219
    ship = { x: 738, y: 402, angle: -0.7 };
    flyTo(700, 372, -0.35, null);
  } else if (state.phase === "vesper") {
    if (state.fuel < -FINAL_LEG.fuel || state.days < FINAL_LEG.days) {
      state.phase = "stranded";
      return;
    }
    state.fuel += FINAL_LEG.fuel;
    state.days -= FINAL_LEG.days;
    state.credits += FINAL_LEG.payCredits;
    state.delivered = 9;
    state.phase = "won";
    flyTo(790, 452, 0.5, null);
  }
}

function answerFlare(ride) {
  if (state.phase !== "flare") return;
  const d = ride ? FLARE.ride : FLARE.reef;
  const route = ROUTES[state.route];
  state.hull += d.hull;
  state.credits += d.credits;
  state.days = START.daysToPerihelion - route.days;
  state.delivered = 8;
  state.fuel += VESPER_PAY.scoopFuel;
  state.credits += VESPER_PAY.credits;
  state.phase = "vesper";
  flyTo(766, 330, -0.2, null);
}

function reset() {
  state = freshState();
  ship = { x: 738, y: 402, angle: -0.7 };
  flight = null;
  inspectNote = null;
}

window.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (k === "r") reset();
  if (state.phase === "plan" && ["1", "2", "3"].includes(k)) state.route = Number(k) - 1;
  if (state.phase === "flare" && k === "1") answerFlare(true);
  if (state.phase === "flare" && k === "2") answerFlare(false);
  if (k === " ") { e.preventDefault(); launch(); }
});

canvas.addEventListener("click", (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (1280 / rect.width);
  const y = (e.clientY - rect.top) * (800 / rect.height);
  for (const w of WORLDS) {
    if (Math.hypot(x - w.x, y - w.y) <= w.r + 14) {
      inspectNote = `${w.name} — ${w.note}`;
      return;
    }
  }
  if (state.phase === "plan" && x > 30 && x < 228) {
    ROUTES.forEach((route, i) => {
      const ry = 172 + i * 118;
      if (y > ry && y < ry + 104) state.route = i;
    });
  }
  if (state.phase === "flare" && x > 772 && x < 1038) {
    if (y > 470 && y < 540) answerFlare(true);
    if (y > 552 && y < 622) answerFlare(false);
  }
});

// boot: a ?frame=N preset for screenshots, else a fresh route
const frame = new URLSearchParams(location.search).get("frame");
if (frame && FRAMES[frame]) {
  state = { ...FRAMES[frame] };
  if (state.phase === "flare") ship = { x: 700, y: 372, angle: -0.35 };
  if (state.phase === "vesper") ship = { x: 766, y: 330, angle: -0.2 };
  if (state.phase === "ledger") ship = { x: 790, y: 452, angle: 0.5 };
} else {
  reset();
}
tick();
