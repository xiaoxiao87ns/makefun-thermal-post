// Frame composition: sky, valley, airframe or cockpit, HUD, then screens.
TP.render = function (ctx, state, w, h) {
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * 14 * state.shake, (Math.random() - 0.5) * 10 * state.shake);
  }
  TP.drawSky(ctx, state, w, h);
  var cam = TP.camera.make(state, w, h);
  TP.drawTerrain(ctx, state, cam);
  if (state.camera === 'cockpit' && state.mode !== 'upgrade') {
    TP.drawCockpit(ctx, state, w, h);
  } else if (state.mode !== 'upgrade') {
    // Big biplane, lower centre, roughly a third of the frame wide.
    var scale = Math.min(w, h * 1.6) / 1280 * 1.02;
    TP.drawBiplane(ctx, w / 2, h * 0.66 - state.plane.pitch * 60, scale, state);
  } else {
    // Parked on the strip for the settlement: smaller, left of the cards.
    TP.drawBiplane(ctx, w * 0.68, h * 0.78, Math.min(w, h * 1.6) / 1280 * 0.72, state);
  }
  ctx.restore();

  if (state.mode === 'title') { TP.drawHud(ctx, state, w, h); TP.drawTitle(ctx, state, w, h); return; }
  if (state.mode === 'upgrade') { TP.drawUpgrade(ctx, state, w, h); return; }
  if (state.mode === 'win' || state.mode === 'loss') { TP.drawHud(ctx, state, w, h); TP.drawEnd(ctx, state, w, h); return; }
  if (state.chartOpen) { TP.drawChart(ctx, state, w, h); return; }
  TP.drawHud(ctx, state, w, h);
  if (state.mode === 'paused') TP.drawPause(ctx, state, w, h);
};
