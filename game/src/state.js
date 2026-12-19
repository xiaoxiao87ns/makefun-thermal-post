// Whole-game state and the sortie loop: rings, parcels, landing, upgrade, next
// valley. Win after 6 valleys; crash or dry tanks end the run with a ledger.
TP.newGame = function () {
  var state = {
    mode: 'title', time: 0, valleyIndex: 0, valley: null,
    plane: null, prevPlane: null, air: { lift: 0, sink: 0, net: 0 }, wind: { x: 0, gust: 0 },
    fuel: TP.config.startFuel, fuelUsed: 0, hull: TP.config.startHull,
    mods: TP.freshMods(), owned: [], score: 0,
    ledger: { ringsHit: 0, ringPoints: 0, parcelsHit: 0, parcelPoints: 0, landings: 0, landingPoints: 0 },
    falling: [], parcelsAboard: 2, message: '', messageUntil: 0,
    camera: 'chase', offer: [], lastLanding: null, endReason: '', shake: 0
  };
  TP.startValley(state, 0);
  return state;
};
TP.startValley = function (state, index) {
  state.valleyIndex = index;
  state.valley = TP.buildValley(index);
  state.plane = { x: -60, y: 150, z: 60, heading: 0.04, pitch: 0.06, roll: 0,
    speed: 56, vs: 0, throttle: 0.62, stalled: false };
  state.prevPlane = { x: -60, y: 150, z: 0 };
  state.falling = [];
  state.parcelsAboard = 2;
  state.fuel = state.mods.fuelCap;
  state.message = state.valley.name + ' - ' + state.valley.def.note;
  state.messageUntil = state.time + 5;
};
TP.nextRing = function (state) {
  for (var i = 0; i < state.valley.rings.length; i++) {
    if (!state.valley.rings[i].done) return state.valley.rings[i];
  }
  return null;
};
TP.objectivesDone = function (state) {
  return state.valley.rings.every(function (r) { return r.done; }) &&
    state.valley.drops.every(function (d) { return d.done; });
};
TP.say = function (state, text, secs) {
  state.message = text; state.messageUntil = state.time + (secs || 3.5);
};
// Advance the sortie one tick. Returns event strings for sound and banners.
TP.stepGame = function (state, input, dt) {
  var events = [];
  if (state.mode !== 'fly') return events;
  state.time += dt;
  var p = state.plane;
  TP.flight.step(state, input, dt);

  // Rings: crossing the ring plane inside the hoop scores; sailing 260 m past
  // marks it missed and moves on - friendly, never a dead end.
  var ring = TP.nextRing(state);
  if (ring) {
    var crossed = state.prevPlane.z < ring.z && p.z >= ring.z;
    if (crossed) {
      var d = Math.sqrt(Math.pow(p.x - ring.x, 2) + Math.pow(p.y - ring.y, 2));
      if (d <= ring.r) {
        var rs = TP.ringScore(d, ring.r);
        ring.done = true; ring.hit = true; ring.bonus = rs.bonus;
        state.ledger.ringsHit += 1; state.ledger.ringPoints += rs.total;
        TP.say(state, rs.line + '  (ring ' + (ring.id + 1) + '/6)');
        events.push('ring');
      }
    } else if (p.z > ring.z + 260) {
      ring.done = true; ring.hit = false;
      TP.say(state, 'Ring ' + (ring.id + 1) + ' missed - the post still flies on');
      events.push('miss');
    }
  }

  TP.stepParcels(state, dt).forEach(function (ev) {
    state.ledger.parcelsHit += 1; state.ledger.parcelPoints += ev.score;
    TP.say(state, 'PARCEL +' + ev.score + ' - landed ' + TP.fmt(ev.miss) + ' m from the bullseye');
    events.push('parcel');
  });

  // Ground contact.
  if (p.y <= 2) {
    if (TP.onRunway(p, state.valley.runway) && TP.objectivesDone(state)) {
      var grade = TP.gradeLanding(p, state.valley.runway);
      state.lastLanding = grade;
      state.ledger.landings += 1; state.ledger.landingPoints += grade.total;
      state.hull = Math.max(0, state.hull - grade.hullDamage * state.mods.scrapeMul);
      p.y = 2; p.vs = 0;
      events.push('landed');
      if (state.valleyIndex >= 5) {
        state.mode = 'win'; state.score = TP.finalScore(state);
      } else {
        state.offer = TP.offerUpgrades(state);
        state.mode = 'upgrade';
      }
    } else if (p.vs < -9 || p.speed > 78) {
      state.hull = 0; state.mode = 'loss';
      state.endReason = 'The airframe folded on arrival at ' + TP.fmt(p.speed) + ' m/s.';
      state.score = TP.finalScore(state);
      events.push('crash');
    } else {
      // Terrain scrape: costly, loud, survivable once or twice.
      var dmg = Math.round(14 * state.mods.scrapeMul);
      state.hull -= dmg; state.shake = 1;
      p.y = 16; p.pitch = 0.18; p.speed = Math.max(38, p.speed * 0.82);
      TP.say(state, TP.onRunway(p, state.valley.runway)
        ? 'Too soon - finish the rings and parcels, then land'
        : 'TERRAIN SCRAPE - hull -' + dmg + '% - climb, climb');
      events.push('scrape');
      if (state.hull <= 0) {
        state.mode = 'loss'; state.endReason = 'The canvas gave up over ' + state.valley.name + '.';
        state.score = TP.finalScore(state);
      }
    }
  }
  if (state.mode === 'fly' && state.fuel <= 0 && p.y <= 3) {
    state.mode = 'loss'; state.endReason = 'Dry tanks and no thermal under the wings.';
    state.score = TP.finalScore(state);
  }
  state.score = TP.finalScore(state);
  return events;
};
TP.chooseUpgrade = function (state, i) {
  var up = state.offer[i];
  if (!up) return null;
  up.apply(state.mods);
  state.owned.push(up.id);
  if (up.id === 'patch') state.hull = Math.min(100, state.hull + 45);
  if (up.id === 'tank') state.fuel = state.mods.fuelCap;
  TP.startValley(state, state.valleyIndex + 1);
  state.mode = 'fly';
  return up;
};
