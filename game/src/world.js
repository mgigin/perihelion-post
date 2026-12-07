// The postal chart: nine worlds, nine parcels, one closing window.
// Every number the HUD prints is derived from this table plus the
// route ledger below, so the four frames can never disagree.

export const START = {
  fuel: 61,
  fuelCap: 100,
  daysToPerihelion: 18,
  hull: 92,
  credits: 1240,
  sol: 214,
  delivered: 7,
  parcels: 9,
};

// Planet positions are chart coordinates on the 1280x800 canvas.
// ring: draw a Saturn-style ring. stamp: postage value in cents.
export const WORLDS = [
  { id: "ember", name: "EMBER", x: 408, y: 252, r: 27, color: "#e4572e", band: "#f2a65a", stamp: 8, state: "delivered", note: "Ashen post office, parcel #1 stamped." },
  { id: "verdant", name: "VERDANT", x: 712, y: 150, r: 34, color: "#2a9d5c", band: "#7fd08c", stamp: 12, state: "delivered", note: "Canopy dock, parcel #3 stamped." },
  { id: "vesper", name: "VESPER", x: 852, y: 258, r: 52, color: "#7b4bb7", band: "#b388e6", stamp: 50, state: "next", ring: true, note: "Ring-ice is scoopable. Parcel #8 due sol 223." },
  { id: "brine", name: "BRINE", x: 392, y: 482, r: 38, color: "#2e7fc2", band: "#8fd0f2", stamp: 20, state: "departed", note: "Departed sol 214 with parcels #8 and #9." },
  { id: "ochre", name: "OCHRE", x: 700, y: 538, r: 30, color: "#e9a13b", band: "#f7cf7d", stamp: 10, state: "delivered", note: "Dust relay, parcel #2 stamped." },
  { id: "frost", name: "FROST", x: 852, y: 472, r: 42, color: "#7fc4e8", band: "#dff4ff", stamp: 99, state: "final", note: "Final stop. Parcel #9 pays 900 cr on delivery." },
];

export const MANIFEST = [
  ["#1", "EMBER", "done"],
  ["#2", "OCHRE", "done"],
  ["#3", "VERDANT", "done"],
  ["#4", "BRINE", "done"],
  ["#5", "KITE STATION", "done"],
  ["#6", "MOTH MOON", "done"],
  ["#7", "SOL POST", "done"],
  ["#8", "VESPER", "now"],
  ["#9", "FROST", "final"],
];

// Three ways to fly Brine -> Vesper. The slingshot is the twist:
// gravity pays 38 of the 54 fuel a direct burn would cost.
export const ROUTES = [
  { key: "1", name: "DIRECT BURN", fuel: -54, days: 6, tag: "RISKY", tagColor: "#f08c3c", blurb: "Fast, tank dry." },
  { key: "2", name: "SLINGSHOT", fuel: -16, days: 9, tag: "★ BEST", tagColor: "#0e7c7b", blurb: "Gravity pays." },
  { key: "3", name: "DRIFT + SCOOP", fuel: -22, days: 14, tag: "NEW!", tagColor: "#f08c3c", blurb: "Scoop ice +20." },
];

export const SLINGSHOT_SAVING = 38; // 54 direct - 16 slingshot

// The flare decision mid-slingshot. Hull arithmetic must close:
// 92 - 18 = 74 riding, 92 - 3 = 89 reefed.
export const FLARE = {
  velocityGain: "+4.2 km/s",
  sailTempK: "1,315 K",
  decideSeconds: 18,
  ride: { name: "RIDE THE FLARE", hull: -18, credits: 1200, eta: "04:10" },
  reef: { name: "REEF THE SAIL", hull: -3, credits: -400, eta: "11:30" },
};

// Vesper delivery: ring-ice scoop refills the tank, parcel #8 pays.
export const VESPER_PAY = { scoopFuel: 20, credits: 680 };

// Final leg Vesper -> Frost and the payday that closes the route.
export const FINAL_LEG = { fuel: -28, days: 7, payCredits: 900 };

export function fuelAfter(route) {
  return START.fuel + route.fuel;
}

export function marginAfter(route) {
  return START.daysToPerihelion - route.days;
}
