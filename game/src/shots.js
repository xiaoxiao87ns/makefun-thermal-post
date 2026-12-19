// Deterministic screenshot scenes (?shot=cover|cockpit|route|ledger). Each sets
// a seeded mid-action state so the four judge images are real game renders.
TP.applyShot = function (state, name) {
  state.time = 42.5;
  if (name === 'cover') {
    // Mid-flight in Ember Gorge: huge orange ring ahead, thermal beside it.
    TP.startValley(state, 1);
    var ring = state.valley.rings[1];
    state.valley.rings[0].done = true; state.valley.rings[0].hit = true;
    state.plane = { x: ring.x - 46, y: ring.y - 16, z: ring.z - 430, heading: 0.10,
      pitch: 0.10, roll: -0.28, speed: 58, vs: 4.6, throttle: 0.34, stalled: false };
    state.fuel = 38; state.score = 486;
    state.ledger = { ringsHit: 7, ringPoints: 1042, parcelsHit: 2, parcelPoints: 264, landings: 1, landingPoints: 268 };
    state.fuelUsed = 41.2;
    state.air = TP.airAt(state.valley, state.plane.x, state.plane.y, state.plane.z, state.mods);
    state.mode = 'fly'; state.camera = 'chase';
    TP.say(state, 'RING +100 + centre bonus 52 = 152  (ring 1/6)', 99);
  } else if (name === 'cockpit') {
    // Cockpit on final approach, lit gauges, runway lights ahead.
    TP.startValley(state, 5);
    state.valley.rings.forEach(function (r) { r.done = true; r.hit = true; });
    state.valley.drops.forEach(function (d) { d.done = true; d.score = 132; });
    state.plane = { x: 18, y: 34, z: 5290, heading: -0.015, pitch: -0.07, roll: 0.05,
      speed: 44, vs: -2.4, throttle: 0.30, stalled: false };
    state.parcelsAboard = 0;
    state.fuel = 21; state.hull = 88;
    state.ledger = { ringsHit: 34, ringPoints: 5120, parcelsHit: 11, parcelPoints: 1496, landings: 5, landingPoints: 1340 };
    state.fuelUsed = 188.4;
    state.mode = 'fly'; state.camera = 'cockpit';
    TP.say(state, 'FINAL - sink 2.4 m/s - centreline 18 m - speed 44 m/s', 99);
  } else if (name === 'route') {
    TP.startValley(state, 2);
    state.valley.rings[0].done = true; state.valley.rings[0].hit = true;
    state.valley.rings[1].done = true; state.valley.rings[1].hit = true;
    state.plane = { x: -40, y: 196, z: 2050, heading: 0.06, pitch: 0.04, roll: 0.18,
      speed: 57, vs: 2.2, throttle: 0.48, stalled: false };
    state.fuel = 44;
    state.ledger = { ringsHit: 14, ringPoints: 2118, parcelsHit: 4, parcelPoints: 528, landings: 2, landingPoints: 542 };
    state.fuelUsed = 83.5;
    state.mode = 'fly'; state.camera = 'chase'; state.chartOpen = true;
    state.message = '';
  } else if (name === 'ledger') {
    // Landed at dusk in Lastlight: settlement ledger + hangar choice.
    TP.startValley(state, 5);
    state.valley.rings.forEach(function (r) { r.done = true; r.hit = true; });
    state.valley.drops.forEach(function (d) { d.done = true; d.score = 138; });
    state.plane = { x: 6, y: 72, z: 5150, heading: 0, pitch: 0, roll: 0,
      speed: 18, vs: 0, throttle: 0, stalled: false };
    state.parcelsAboard = 0;
    state.fuel = 17; state.hull = 92;
    state.ledger = { ringsHit: 35, ringPoints: 5314, parcelsHit: 12, parcelPoints: 1638, landings: 6, landingPoints: 1624 };
    state.fuelUsed = 231.6;
    state.lastLanding = TP.gradeLanding(
      { x: 6, vs: -1.8, speed: 39 }, state.valley.runway);
    state.offer = [TP.upgrades[1], TP.upgrades[0], TP.upgrades[5]];
    state.mode = 'upgrade'; state.camera = 'chase';
  }
  state.score = TP.finalScore(state);
  return state;
};
