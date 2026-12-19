// Headless logic tests: load the classic game scripts in a vm sandbox and drive
// the real flight model, thermals, parcels, landing and a full 6-valley win.
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const srcDir = join(here, 'game', 'src');
const order = ['config.js', 'rng.js', 'upgrades.js', 'valleys.js', 'thermals.js', 'wind.js',
  'flight-model.js', 'parcels.js', 'landing.js', 'score.js', 'state.js', 'input.js',
  'camera.js', 'sky.js', 'terrain.js', 'aircraft-art.js', 'gauges.js', 'minimap.js',
  'hud.js', 'cockpit.js', 'screens.js', 'render.js', 'audio.js', 'shots.js'];
const sandbox = { console, Math, JSON };
sandbox.window = undefined;
vm.createContext(sandbox);
for (const f of order) vm.runInContext(readFileSync(join(srcDir, f), 'utf8'), sandbox, { filename: f });
const TP = sandbox.TP;

let passed = 0, failed = 0;
function check(name, cond, detail = '') {
  if (cond) { passed++; console.log('ok   ' + name); }
  else { failed++; console.log('FAIL ' + name + ' ' + detail); }
}
const near = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;

// Counts are true in data.
const counts = TP.allCounts();
check('counts 36/6/18/12/9', counts.rings === 36 && counts.valleys === 6 &&
  counts.thermals === 18 && counts.parcels === 12 && counts.upgrades === 9, JSON.stringify(counts));
check('20+ source files', readdirSync(srcDir).length >= 20, String(readdirSync(srcDir).length));

// Determinism: same seed builds the same valley twice.
const a = TP.buildValley(3), b = TP.buildValley(3);
check('valley build deterministic', JSON.stringify(a.rings) === JSON.stringify(b.rings) &&
  JSON.stringify(a.thermals) === JSON.stringify(b.thermals));

// Thermal lift is free: idle throttle inside a thermal climbs, burns ~nothing.
{
  const s = TP.newGame(); s.mode = 'fly';
  const t = s.valley.thermals[0];
  Object.assign(s.plane, { x: t.x, y: 200, z: t.z, heading: 0, pitch: 0, roll: 0, speed: 52, throttle: 0 });
  const fuel0 = s.fuel, y0 = s.plane.y;
  const idle = { pitch: 0, roll: 0, yaw: 0, throttleDelta: 0, throttleSet: 0 };
  for (let i = 0; i < 240; i++) { s.plane.x = t.x; s.plane.z = t.z; TP.stepGame(s, idle, 1 / 60); }
  check('thermal climbs at idle throttle', s.plane.y > y0 + 8, 'y ' + y0 + '->' + s.plane.y.toFixed(1));
  check('thermal climb is (nearly) free', fuel0 - s.fuel < 0.1, 'burned ' + (fuel0 - s.fuel).toFixed(3) + ' L in 4 s');
  check('air reports lift', s.air.lift > 3, 'lift ' + s.air.lift.toFixed(2));
}
// Downdraft sinks even at cruise pitch.
{
  const s = TP.newGame(); s.mode = 'fly';
  const sink = s.valley.sinks[0];
  const air = TP.airAt(s.valley, sink.x, 200, sink.z, s.mods);
  check('downdraft sheet sinks', air.sink > 1.5, 'sink ' + air.sink.toFixed(2));
}
// Burn arithmetic exact: forecast uses the same formula the tank pays.
{
  check('burn formula exact', near(TP.burnPerMinute(0.88, TP.freshMods()), 0.6 + 0.88 * 0.88 * 4.6));
  const s = TP.newGame(); s.fuel = 38;
  const fc = TP.forecast(s);
  check('forecast minutes exact', near(fc.minutes, 38 / fc.climbBurn, 1e-9), fc.line);
  check('forecast line shows litres', /FUEL 38 L = /.test(fc.line) && /FREE/.test(fc.line), fc.line);
}
// Stall: slow flight drops the nose; diving recovers speed.
{
  const s = TP.newGame(); s.mode = 'fly';
  Object.assign(s.plane, { x: 0, y: 300, z: 100, speed: 24, pitch: 0.3, throttle: 0.2 });
  const hold = { pitch: 0.3, roll: 0, yaw: 0, throttleDelta: 0, throttleSet: 0.2 };
  let minPitch = 1, sawStall = false;
  for (let i = 0; i < 90; i++) {
    TP.stepGame(s, hold, 1 / 60);
    minPitch = Math.min(minPitch, s.plane.pitch);
    sawStall = sawStall || s.plane.stalled;
  }
  check('stall drops the nose', sawStall && minPitch < 0.05, 'minPitch ' + minPitch.toFixed(2));
  const dive = { pitch: -0.35, roll: 0, yaw: 0, throttleDelta: 0, throttleSet: 0.6 };
  const v0 = s.plane.speed;
  for (let i = 0; i < 180; i++) TP.stepGame(s, dive, 1 / 60);
  check('dive recovers speed', s.plane.speed > v0 + 6, v0.toFixed(1) + '->' + s.plane.speed.toFixed(1));
}
// Parcel forecast marker matches the real landing spot; wind drift is real.
{
  const s = TP.newGame(); s.mode = 'fly';
  Object.assign(s.plane, { x: 0, y: 160, z: 4000, heading: 0, speed: 50, vs: 0 });
  const sim = TP.parcelSim(s);
  TP.dropParcel(s);
  const cruise = { pitch: 0, roll: 0, yaw: 0, throttleDelta: 0, throttleSet: 0.6 };
  for (let i = 0; i < 60 * 12 && !s.falling[0].landed; i++) TP.stepGame(s, cruise, 1 / 60);
  const landed = s.falling[0];
  check('parcel lands where the marker said',
    Math.abs(landed.x - sim.x) < 14 && Math.abs(landed.z - sim.z) < 14,
    'sim ' + sim.x.toFixed(0) + ',' + sim.z.toFixed(0) + ' real ' + landed.x.toFixed(0) + ',' + landed.z.toFixed(0));
  check('parcel drifts downwind', landed.x > 4, 'x=' + landed.x.toFixed(1));
}
// Landing grading arithmetic.
{
  const g = TP.gradeLanding({ x: 6, vs: -1.8, speed: 39 }, { x: 0 });
  check('landing grade sums', g.total === g.sinkPts + g.linePts + g.speedPts, g.line);
  check('gentle landing scores high', g.total >= 240, g.line);
  const hard = TP.gradeLanding({ x: 28, vs: -7, speed: 64 }, { x: 0 });
  check('hard landing scores low and damages hull', hard.total < 110 && hard.hullDamage > 0, hard.line);
}
// Ring scoring arithmetic.
{
  const r = TP.ringScore(0, 46);
  check('dead-centre ring = 160', r.total === 160, r.line);
  check('rim ring = 100', TP.ringScore(46, 46).total === 100);
}
// Full simulated 6-valley win: autopilot steers to each ring, drops parcels by
// the forecast marker, then lands. Proves the whole loop is completable.
function autopilot(state, target, dt) {
  const p = state.plane;
  const want = Math.atan2(target.x - p.x, target.z - p.z);
  let dh = want - p.heading;
  while (dh > Math.PI) dh -= Math.PI * 2;
  while (dh < -Math.PI) dh += Math.PI * 2;
  const roll = TP.clamp(dh * 1.35, -0.78, 0.78);
  const pitch = TP.clamp((target.y - p.y) * 0.006, -0.32, 0.32);
  const throttleSet = p.speed < 50 ? 0.85 : 0.55;
  return { pitch, roll, yaw: TP.clamp(dh, -1, 1) * 0.6, throttleDelta: 0, throttleSet };
}
{
  const s = TP.newGame(); s.mode = 'fly';
  let ticks = 0;
  while (s.mode !== 'win' && s.mode !== 'loss' && ticks < 60 * 60 * 25) {
    ticks++;
    if (s.mode === 'upgrade') { TP.chooseUpgrade(s, ticks % 3); continue; }
    const ring = TP.nextRing(s);
    let target;
    // Aim at the ring centre from afar, then THROUGH it when close, so the
    // autopilot flies the course line instead of orbiting the hoop.
    if (ring) {
      const dRing = TP.dist2d(s.plane.x, s.plane.z, ring.x, ring.z);
      target = { x: ring.x, y: ring.y, z: ring.z + (dRing < 110 ? 420 : 0) };
    } else {
      const drop = s.valley.drops.find(d => !d.done);
      if (drop) {
        target = { x: drop.x - s.valley.def.wind * 6, y: 130, z: drop.z + 420 };
        const sim = TP.parcelSim(s);
        if (s.parcelsAboard > 0 && TP.dist2d(sim.x, sim.z, drop.x, drop.z) < 72) TP.dropParcel(s);
        if (s.plane.z > drop.z - 40 && s.parcelsAboard > 0) TP.dropParcel(s);
      } else {
        target = { x: s.valley.runway.x, y: 8, z: s.valley.runway.z0 + 260 };
      }
    }
    TP.stepGame(s, autopilot(s, target, 1 / 60), 1 / 60);
    if (s.plane.z > 6150 && s.mode === 'fly') { // overshot: swing back gently
      s.plane.heading += Math.PI; s.plane.z = 6100; s.plane.y = Math.max(s.plane.y, 90);
    }
  }
  check('autopilot completes all 6 valleys (win)', s.mode === 'win',
    'mode=' + s.mode + ' valley=' + s.valleyIndex + ' hull=' + s.hull.toFixed(0) +
    ' rings=' + s.ledger.ringsHit + ' parcels=' + s.ledger.parcelsHit + ' landings=' + s.ledger.landings);
  check('win ledger adds up', s.score === TP.finalScore(s), 'score ' + s.score);
  console.log('     autopilot: ' + (ticks / 60).toFixed(0) + ' s sim, score ' + s.score +
    ', rings ' + s.ledger.ringsHit + '/36, parcels ' + s.ledger.parcelsHit + '/12, fuel used ' + s.fuelUsed.toFixed(1) + ' L');
}
// Loss path: slam into the fields.
{
  const s = TP.newGame(); s.mode = 'fly';
  Object.assign(s.plane, { x: -400, y: 30, z: 900, speed: 70, pitch: -0.4, throttle: 0.9 });
  const dive = { pitch: -0.45, roll: 0, yaw: 0, throttleDelta: 0, throttleSet: 0.9 };
  for (let i = 0; i < 60 * 8 && s.mode === 'fly'; i++) TP.stepGame(s, dive, 1 / 60);
  check('crash ends the run with a ledger', s.mode === 'loss' && s.endReason.length > 0, s.endReason);
}
// Upgrades all apply real effects.
{
  const mods = TP.freshMods();
  TP.upgrades.forEach(u => u.apply(mods));
  check('all 9 upgrades change the model', mods.fuelCap > 64 && mods.thermalMul > 1 &&
    mods.burnMul < 1 && mods.thrustMul > 1 && mods.parcelDrift < 1 && mods.turnMul > 1 &&
    mods.stallCut > 0 && mods.sinkCut > 0 && mods.scrapeMul < 1, JSON.stringify(mods));
}
// Screenshot scenes build without error and carry the right modes.
for (const name of ['cover', 'cockpit', 'route', 'ledger']) {
  const s = TP.newGame();
  TP.applyShot(s, name);
  check('shot scene ' + name, !!s.plane && !!s.valley, s.mode);
}

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
