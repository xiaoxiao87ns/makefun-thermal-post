# THERMAL POST — 36 delivery rings · 6 valleys · 18 thermals · 12 parcel drops · 9 upgrades

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/xiaoxiao87ns/makefun-thermal-post/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/xiaoxiao87ns/makefun-thermal-post/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

**Ride the rising air to climb free, or burn fuel to punch through the sinking side.**

You fly the dusk mail biplane through six valleys. The air itself moves:
translucent gold **thermal columns** lift you for free — throttle to idle and
climb on sunshine — while blue **downdraft sheets** sink you and crosswind
gusts shove the airframe sideways. Every high ring forces the choice, and the
HUD forecast line prices it before you commit:

> `THERMAL +6.2 m/s FREE (310 m)  vs  CLIMB BURN 4.2 L/min — FUEL 38 L = 9.0 min`

Detour to the thermal for free altitude on a longer line, or stay direct and
pay litres to climb through sinking air. The forecast uses the exact burn
formula the tank pays, so the arithmetic never lies.

## How to play

Each valley: thread **6 glowing rings** in order (next ring is huge saturated
orange, with distance), drop **2 parcels** onto ground bullseyes (the white
drop marker runs the same physics the parcel will — velocity inheritance,
gravity, wind drift), then **land on the lit runway**. Touchdown is graded
with shown arithmetic: sink rate + centreline offset + speed = up to 300.
Land, refuel, and pick **1 of 3 hangar upgrades** from a pool of 9, then fly
the next valley. Finish all 6 valleys to win; crash or run dry and the run
ends with a settlement ledger either way.

Score is always visible arithmetic: ring 100 + centre bonus, parcel accuracy
150 fading to the rim, landing grade, minus 2 points per litre burned.

The six valleys — Dawn Vale, Ember Gorge, Mistral Flats, Pinefall, Sirocco
Bend, Lastlight — each have their own palette, wind character, thermal power
and sink strength. Press **M** for the route chart: all six valleys with
rings, thermals, sink sheets and parcel bullseyes marked.

## Controls

| Key | Action |
|---|---|
| W / S or ↑ / ↓ | Pitch (climb / descend) |
| A / D or ← / → | Roll — banked turns turn the heading |
| Q / E | Rudder yaw |
| R / F or Shift / Ctrl | Throttle up / down |
| Mouse move | Steer (pitch + roll target) |
| Space | Drop parcel |
| C | Camera: chase ↔ cockpit |
| M | Route chart |
| P | Pause |
| 1–3 | Choose hangar upgrade |
| Enter | Start / restart |

Slow flight stalls with a friendly nose-drop — push the nose down and dive to
recover. Ground effect cushions the last metres over the strip.

## Content counts (true in code)

- **36 delivery rings** — 6 per valley × 6 valleys
- **6 valleys** — distinct palette, seed, wind and lift character
- **18 thermals** — 3 per valley, plus 18 downdraft sheets
- **12 parcel drops** — 2 bullseyes per valley
- **9 upgrades** — Long-Range Tank, Wide Thermal Wings, Light Spruce Frame,
  Lean Carburettor, Bristol Engine, Parcel Fins, Big Rudder, Glider Tips,
  Canvas Patch Kit — every one a real flight-model effect

## Tech notes

Plain static files, no libraries, no network: open `game/index.html` from
`file://` or any static host. A custom canvas renderer projects the valley
(patchwork fields, winding river and road, villages with a church, pine
forest, snow-capped ridges), the moving air, and a big hand-drawn biplane;
cockpit view adds a lit-gauge dashboard and yoke. WebAudio engine hum tracks
throttle, with ring chimes, parcel whistle and touchdown thud. Source is 25
single-job classic scripts under `game/src/` (flight model, thermals, wind,
parcels, landing, upgrades, score, terrain, cockpit, HUD, screens, …).

`node test-drive.mjs` runs headless logic tests, including a full autopilot
6-valley win. `node main.ts` packages `game/` + `screenshots/` into
`MAKEFUN_OUTPUT_DIR` (or `./output`) and writes `dossier.json`.
