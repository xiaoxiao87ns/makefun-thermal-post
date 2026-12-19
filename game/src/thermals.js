// Moving air: thermal columns lift for free, downdraft sheets sink, and the
// forecast line prices the choice in litres before the pilot commits.
TP.airAt = function (valley, x, y, z, mods) {
  var lift = 0, sink = 0, inThermal = null, inSink = null;
  for (var i = 0; i < valley.thermals.length; i++) {
    var t = valley.thermals[i];
    var d = TP.dist2d(x, z, t.x, t.z);
    if (d < t.radius && y < t.top) {
      var core = 1 - (d / t.radius) * (d / t.radius);
      var v = t.lift * core * (mods ? mods.thermalMul : 1);
      if (v > lift) { lift = v; inThermal = t; }
    }
  }
  for (var j = 0; j < valley.sinks.length; j++) {
    var s = valley.sinks[j];
    if (Math.abs(x - s.x) < s.width / 2 && Math.abs(z - s.z) < 260) {
      var edge = 1 - Math.abs(x - s.x) / (s.width / 2);
      var sv = s.sink * (0.45 + 0.55 * edge);
      if (sv > sink) { sink = sv; inSink = s; }
    }
  }
  return { lift: lift, sink: sink, net: lift - sink, thermal: inThermal, downdraft: inSink };
};
TP.nearestThermal = function (valley, x, z) {
  var best = null, bd = 1e9;
  valley.thermals.forEach(function (t) {
    var d = TP.dist2d(x, z, t.x, t.z);
    if (d < bd) { bd = d; best = t; }
  });
  return { thermal: best, distance: bd };
};
// Fuel burn in litres per minute at a throttle setting. This exact formula is
// what the HUD forecast and the tank both use, so the arithmetic never lies.
TP.burnPerMinute = function (throttle, mods) {
  return (0.6 + throttle * throttle * 4.6) * (mods ? mods.burnMul : 1);
};
// The OR choice, priced: ride the nearest thermal free, or climb on power.
TP.forecast = function (state) {
  var near = TP.nearestThermal(state.valley, state.plane.x, state.plane.z);
  var climbThrottle = 0.88;
  var burn = TP.burnPerMinute(climbThrottle, state.mods);
  var minutes = burn > 0 ? state.fuel / burn : 0;
  return {
    thermalLift: near.thermal.lift * state.mods.thermalMul,
    thermalDistance: near.distance,
    climbBurn: burn,
    fuel: state.fuel,
    minutes: minutes,
    line: 'THERMAL +' + TP.fmt(near.thermal.lift * state.mods.thermalMul, 1) +
      ' m/s FREE (' + TP.fmt(near.distance) + ' m)  vs  CLIMB BURN ' + TP.fmt(burn, 1) +
      ' L/min - FUEL ' + TP.fmt(state.fuel) + ' L = ' + TP.fmt(minutes, 1) + ' min'
  };
};
