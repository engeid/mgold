// Fetches today's spot gold price (USD per troy ounce) and updates prices.json.
// Runs daily from .github/workflows/update-prices.yml. Needs Node 18+ (built-in fetch).
//
// Price source, pick one by adding a repository secret:
//   GOLDAPI_KEY     -> https://www.goldapi.io   (free plan)
//   METALS_DEV_KEY  -> https://metals.dev       (free plan)

import { readFile, writeFile } from "node:fs/promises";

const FILE = new URL("../prices.json", import.meta.url);
const KEEP_MONTHS = 36;

async function fromGoldApi(key) {
  const res = await fetch("https://www.goldapi.io/api/XAU/USD", {
    headers: { "x-access-token": key, "Content-Type": "application/json" },
  });
  if (!res.ok) throw new Error(`goldapi.io HTTP ${res.status}`);
  const j = await res.json();
  return { price: Number(j.price), source: "goldapi.io" };
}

async function fromMetalsDev(key) {
  const url = `https://api.metals.dev/v1/latest?api_key=${encodeURIComponent(key)}&currency=USD&unit=toz`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`metals.dev HTTP ${res.status}`);
  const j = await res.json();
  return { price: Number(j?.metals?.gold), source: "metals.dev" };
}

async function getPrice() {
  if (process.env.GOLDAPI_KEY) return fromGoldApi(process.env.GOLDAPI_KEY);
  if (process.env.METALS_DEV_KEY) return fromMetalsDev(process.env.METALS_DEV_KEY);
  throw new Error("No API key. Add GOLDAPI_KEY or METALS_DEV_KEY as a repository secret.");
}

// Today's date in Saudi Arabia, YYYY-MM-DD
function todayRiyadh() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Riyadh" });
}

const { price, source } = await getPrice();
if (!Number.isFinite(price) || price < 500 || price > 20000) {
  console.error(`Price looks wrong (${price}), nothing written.`);
  process.exit(1);
}
const spot = Math.round(price);
const date = todayRiyadh();
const month = date.slice(0, 7);

const data = JSON.parse(await readFile(FILE, "utf8"));
const h = data.history ?? (data.history = { months: {}, peakUSD: 0, peakDate: date, daysInCurrentMonth: 0 });
const sameDay = data.latest?.date === date;

// monthly running average: one sample per day
if (!sameDay) {
  if (h.months[month] > 0) {
    const n = Math.max(1, Number(h.daysInCurrentMonth) || 1);
    h.months[month] = Math.round((h.months[month] * n + spot) / (n + 1));
    h.daysInCurrentMonth = n + 1;
  } else {
    h.months[month] = spot;
    h.daysInCurrentMonth = 1;
  }
}

// keep the latest KEEP_MONTHS months
const keys = Object.keys(h.months).sort();
for (const k of keys.slice(0, Math.max(0, keys.length - KEEP_MONTHS))) delete h.months[k];

if (spot > (h.peakUSD || 0)) {
  h.peakUSD = spot;
  h.peakDate = date;
}

data.latest = { date, spotUSD: spot, source: `${source} ${new Date().toISOString()}` };

await writeFile(FILE, JSON.stringify(data, null, 2) + "\n", "utf8");
console.log(`${date}: gold ${spot} USD/oz from ${source}${sameDay ? " (same day, latest only)" : ""}`);
