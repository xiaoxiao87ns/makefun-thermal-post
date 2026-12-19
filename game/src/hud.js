// Flight HUD: objective plate, the priced forecast line, fuel/hull arithmetic,
// lit gauges, throttle quadrant, route strip and the counts strip.
TP.drawHud = function (ctx, state, w, h) {
  var p = state.plane;
  var ring = TP.nextRing(state);
  var dropsLeft = state.valley.drops.filter(function (d) { return !d.done; }).length;

  // Objective plate, top left.
  TP.plate(ctx, 16, 14, 318, 104);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98c'; ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText('VALLEY ' + (state.valleyIndex + 1) + '/6 - ' + state.valley.name, 30, 42);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 17px system-ui, sans-serif';
  var objective;
  if (ring) {
    var d = Math.round(TP.dist2d(p.x, p.z, ring.x, ring.z));
    objective = 'RING ' + (ring.id + 1) + '/6 at ' + TP.fmt(ring.y) + ' m - ' + d + ' m ahead';
  } else if (dropsLeft) {
    objective = 'DROP ' + dropsLeft + ' PARCEL' + (dropsLeft > 1 ? 'S' : '') + ' - SPACE over the marker';
  } else {
    objective = 'LAND ON THE LIT RUNWAY';
  }
  ctx.fillText(objective, 30, 70);
  ctx.fillStyle = '#bcd9e8'; ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('Parcels aboard ' + state.parcelsAboard + ' - ' + TP.windLabel(state.valley, p.z, state.time), 30, 94);

  // Forecast arithmetic, top centre: the choice, priced in litres.
  var fc = TP.forecast(state);
  var fw = Math.min(680, w - 616);
  if (fw > 420) {
    TP.plate(ctx, w / 2 - fw / 2, 14, fw, 46);
    ctx.fillStyle = state.air.lift > 0.4 ? '#a8e6a1' : '#ffd98c';
    ctx.font = 'bold 15px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(state.air.lift > 0.4
      ? 'RIDING THERMAL +' + TP.fmt(state.air.lift, 1) + ' m/s - THROTTLE IDLE, CLIMB FREE'
      : fc.line, w / 2, 43);
    TP.drawCompass(ctx, state, w / 2, 68, 340);
  }

  // Score, fuel and hull, top right.
  TP.plate(ctx, w - 272, 14, 256, 104);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.fillText('SCORE ' + state.score, w - 254, 44);
  TP.bar(ctx, w - 254, 56, 220, 15, state.fuel / state.mods.fuelCap, state.fuel < 12 ? '#ff5a3c' : '#ffbe5a',
    'FUEL ' + TP.fmt(state.fuel) + '/' + TP.fmt(state.mods.fuelCap) + ' L');
  TP.bar(ctx, w - 254, 86, 220, 15, state.hull / 100, state.hull < 35 ? '#ff5a3c' : '#7ed491',
    'HULL ' + TP.fmt(state.hull) + '%');

  // Banner message.
  if (state.time < state.messageUntil && state.message) {
    ctx.font = 'bold 24px system-ui, sans-serif';
    var tw = ctx.measureText(state.message).width + 44;
    TP.plate(ctx, w / 2 - tw / 2, 116, tw, 42);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.fillText(state.message, w / 2, 145);
  }
  if (p.stalled) {
    ctx.fillStyle = '#ff5a3c'; ctx.font = 'bold 30px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('STALL - PUSH THE NOSE DOWN (S)', w / 2, 196);
  }

  // Gauges bottom left (chase view; cockpit has its own panel).
  if (state.camera !== 'cockpit') {
    TP.drawGauge(ctx, 86, h - 118, 58, 'SPD', p.speed * 3.6, 0, 360, 'km/h', 105);
    TP.drawGauge(ctx, 224, h - 118, 58, 'ALT', p.y, 0, 500, 'm', null);
    TP.drawGauge(ctx, 362, h - 118, 58, 'CLIMB', p.vs, -15, 15, '', null);
  }

  // Throttle quadrant bottom centre (cockpit dash carries its own gauges).
  if (state.camera !== 'cockpit') {
  var qx = w / 2 - 150, qy = h - 92;
  TP.plate(ctx, qx, qy, 300, 52);
  ctx.fillStyle = '#bcd9e8'; ctx.font = 'bold 13px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('THROTTLE ' + TP.fmt(p.throttle * 100) + '% - BURN ' +
    TP.fmt(TP.burnPerMinute(p.throttle, state.mods), 1) + ' L/min', qx + 14, qy + 21);
  ctx.fillStyle = '#24343f'; TP.roundRect(ctx, qx + 14, qy + 29, 272, 13, 6); ctx.fill();
  ctx.fillStyle = '#ff7a1a'; TP.roundRect(ctx, qx + 14, qy + 29, 272 * p.throttle, 13, 6); ctx.fill();

  }
  // Route strip bottom right.
  if (state.camera !== 'cockpit') TP.drawMinimap(ctx, state, w - 216, h - 348, 200, 308);

  // Bottom strip: controls left, headline counts right.
  ctx.fillStyle = 'rgba(9,26,36,0.88)'; ctx.fillRect(0, h - 32, w, 32);
  ctx.fillStyle = '#bcd9e8'; ctx.font = '14px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(TP.controlsLegend, 14, h - 11);
  ctx.fillStyle = '#ffd98c'; ctx.font = 'bold 14.5px system-ui, sans-serif'; ctx.textAlign = 'right';
  ctx.fillText(TP.config.countsLine, w - 14, h - 11);
};
TP.bar = function (ctx, x, y, w, h, frac, colour, label) {
  ctx.fillStyle = '#24343f'; TP.roundRect(ctx, x, y, w, h, 6); ctx.fill();
  ctx.fillStyle = colour; TP.roundRect(ctx, x, y, Math.max(8, w * TP.clamp(frac, 0, 1)), h, 6); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 12.5px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(label, x + 8, y + h - 3);
};
