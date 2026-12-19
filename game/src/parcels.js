// Parcel drops: the parcel inherits the plane's velocity, then gravity and wind
// drift take it. The ground forecast marker runs this same simulation, so where
// the marker sits is where the parcel lands.
TP.parcelSim = function (state, drop) {
  var p = state.plane;
  var sim = {
    x: p.x, y: p.y - 3, z: p.z,
    vx: Math.sin(p.heading) * p.speed, vy: p.vs - 1, vz: Math.cos(p.heading) * p.speed
  };
  var dt = 1 / 30, guard = 0;
  while (sim.y > 0 && guard++ < 900) {
    var wind = TP.windAt(state.valley, sim.z, state.time + guard * dt);
    sim.vx += (wind.x * state.mods.parcelDrift - sim.vx * 0.12) * dt;
    sim.vy -= TP.config.parcelGravity * dt;
    sim.vz -= sim.vz * 0.10 * dt;
    sim.x += sim.vx * dt; sim.y += sim.vy * dt; sim.z += sim.vz * dt;
  }
  return { x: sim.x, z: sim.z, fallTime: guard * dt, target: drop || null };
};
TP.dropParcel = function (state) {
  if (state.parcelsAboard <= 0) return null;
  state.parcelsAboard -= 1;
  var p = state.plane;
  var parcel = {
    x: p.x, y: p.y - 3, z: p.z,
    vx: Math.sin(p.heading) * p.speed, vy: p.vs - 1, vz: Math.cos(p.heading) * p.speed,
    landed: false, score: 0, miss: 0
  };
  state.falling.push(parcel);
  return parcel;
};
TP.stepParcels = function (state, dt) {
  var events = [];
  state.falling.forEach(function (parcel) {
    if (parcel.landed) return;
    var wind = TP.windAt(state.valley, parcel.z, state.time);
    parcel.vx += (wind.x * state.mods.parcelDrift - parcel.vx * 0.12) * dt;
    parcel.vy -= TP.config.parcelGravity * dt;
    parcel.vz -= parcel.vz * 0.10 * dt;
    parcel.x += parcel.vx * dt; parcel.y += parcel.vy * dt; parcel.z += parcel.vz * dt;
    if (parcel.y <= 0) {
      parcel.y = 0; parcel.landed = true;
      var best = null, bd = 1e9;
      state.valley.drops.forEach(function (d) {
        if (d.done) return;
        var dist = TP.dist2d(parcel.x, parcel.z, d.x, d.z);
        if (dist < bd) { bd = dist; best = d; }
      });
      parcel.miss = bd;
      if (best) {
        best.done = true; best.miss = bd;
        // Accuracy arithmetic: 150 in the bullseye, fading to 20 at the rim.
        parcel.score = bd <= best.r ? Math.round(150 - (bd / best.r) * 130) : Math.max(0, Math.round(40 - (bd - best.r) * 0.2));
        best.score = parcel.score;
      }
      events.push({ type: 'parcel-landed', parcel: parcel, miss: bd, score: parcel.score });
    }
  });
  return events;
};
