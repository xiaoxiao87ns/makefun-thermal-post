// Arcade-honest flight model: pitch climbs and bleeds speed, banked turns turn
// the heading, slow flight stalls with a friendly nose-drop, thermals lift for
// free, downdrafts sink, and the tank pays for every powered climb.
TP.flight = {
  step: function (state, input, dt) {
    var p = state.plane, mods = state.mods;
    var stallSpeed = TP.config.stallSpeed - mods.stallCut;

    // Attitude chases the pilot's targets; a stall overrides the nose and
    // pushes it down no matter how hard the pilot pulls.
    p.stalled = p.speed < stallSpeed;
    var pitchTarget = p.stalled ? -0.38 : input.pitch;
    p.pitch += TP.clamp(pitchTarget - p.pitch, -1.6 * dt, 1.6 * dt);
    p.roll += TP.clamp(input.roll - p.roll, -2.4 * dt, 2.4 * dt);
    p.throttle = TP.clamp(p.throttle + input.throttleDelta * dt, 0, 1);
    if (input.throttleSet != null) p.throttle = TP.clamp(input.throttleSet, 0, 1);

    // Speed: thrust against drag and gravity along the flight path.
    var thrust = p.throttle * 21 * mods.thrustMul;
    var drag = 0.0038 * p.speed * p.speed + 1.2;
    var gravityAlong = Math.sin(p.pitch) * 17;
    p.speed = TP.clamp(p.speed + (thrust - drag - gravityAlong) * dt, 12, TP.config.maxSpeed);

    // Banked turn plus rudder.
    var turn = Math.sin(p.roll) * 0.80 * mods.turnMul * TP.clamp(58 / p.speed, 0.55, 1.5);
    p.heading += (turn + input.yaw * 0.35) * dt;
    while (p.heading > Math.PI) p.heading -= Math.PI * 2;
    while (p.heading < -Math.PI) p.heading += Math.PI * 2;

    // Moving air.
    var air = TP.airAt(state.valley, p.x, p.y, p.z, mods);
    var wind = TP.windAt(state.valley, p.z, state.time);
    state.air = air; state.wind = wind;

    // Vertical: flight path, free lift, sink, stall drop, ground effect cushion.
    var glideSink = Math.max(0.6, 2.6 - p.speed * 0.022) - mods.sinkCut;
    var vs = Math.sin(p.pitch) * p.speed * 0.52 + air.lift - air.sink - Math.max(0.2, glideSink);
    if (p.stalled) vs -= 5.5;
    if (p.y < 14 && vs < 0) vs *= 0.55; // ground effect over the strip
    p.vs = vs;

    // Fuel pays for power, never for thermals.
    var burn = TP.burnPerMinute(p.throttle, mods) / 60 * dt;
    if (state.fuel > 0) {
      state.fuel = Math.max(0, state.fuel - burn);
      state.fuelUsed += burn;
    } else {
      p.throttle = 0;
    }

    var prev = { x: p.x, y: p.y, z: p.z };
    p.x += (Math.sin(p.heading) * p.speed + wind.x * 0.55) * dt;
    p.z += Math.cos(p.heading) * p.speed * dt;
    p.y += vs * dt;
    p.x = TP.clamp(p.x, -900, 900);
    if (p.y > 460) { p.y = 460; p.vs = Math.min(p.vs, 0); }
    state.prevPlane = prev;
    return p;
  }
};
