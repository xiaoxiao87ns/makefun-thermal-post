// Title, pause, route chart, hangar upgrade choice and win/loss ledgers.
TP.drawTitle = function (ctx, state, w, h) {
  ctx.fillStyle = 'rgba(8,22,32,0.42)'; ctx.fillRect(0, 0, w, h);
  var pw = Math.min(660, w - 80), px = 44, py = h * 0.13;
  TP.plate(ctx, px, py, pw, 430);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ff7a1a'; ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText('THERMAL POST', px + 34, py + 78);
  ctx.fillStyle = '#ffd98c'; ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(TP.config.countsLine, px + 34, py + 116);
  ctx.fillStyle = '#ffffff'; ctx.font = '19px system-ui, sans-serif';
  var lines = [
    'Ride the rising air to climb FREE - or burn fuel',
    'to punch through the sinking side. Your call,',
    'priced in litres on the forecast line.',
    '',
    'Thread 6 rings, drop 2 parcels on the bullseyes,',
    'then land on the lit runway. Six valleys, dusk',
    'to dark. Pick a hangar upgrade after each landing.'
  ];
  lines.forEach(function (line, i) { ctx.fillText(line, px + 34, py + 158 + i * 27); });
  ctx.fillStyle = '#a8e6a1'; ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('PRESS ENTER TO FLY', px + 34, py + 392);
};
TP.drawPause = function (ctx, state, w, h) {
  ctx.fillStyle = 'rgba(8,22,32,0.55)'; ctx.fillRect(0, 0, w, h);
  TP.plate(ctx, w / 2 - 240, h / 2 - 110, 480, 220);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 44px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('PAUSED', w / 2, h / 2 - 28);
  ctx.font = '19px system-ui, sans-serif'; ctx.fillStyle = '#bcd9e8';
  ctx.fillText(TP.controlsLegend, w / 2, h / 2 + 22);
  ctx.fillText('P or Enter to resume', w / 2, h / 2 + 58);
};
TP.drawChart = function (ctx, state, w, h) {
  // Route chart over the live valley: all six valleys, their furniture counted.
  var pw = Math.min(980, w - 120), ph = Math.min(512, h - 190);
  var px = (w - pw) / 2, py = 34;
  ctx.fillStyle = 'rgba(8,22,32,0.35)'; ctx.fillRect(0, 0, w, h);
  TP.plate(ctx, px, py, pw, ph);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ff7a1a'; ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText('ROUTE CHART - SIX VALLEYS', px + 30, py + 48);
  ctx.fillStyle = '#ffd98c'; ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText(TP.config.countsLine, px + 30, py + 78);
  var colW = (pw - 60) / 6;
  for (var i = 0; i < 6; i++) {
    var b = TP.buildValley(i);
    var cx = px + 30 + colW * i + colW / 2;
    var top = py + 108, bot = py + ph - 92;
    var toY = function (z) { return bot - (z / TP.config.valleyLength) * (bot - top); };
    var toX = function (x) { return cx + (x / 760) * (colW / 2 - 12); };
    ctx.fillStyle = i === state.valleyIndex ? '#ffffff' : '#8fb6c6';
    ctx.font = 'bold 15px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText((i + 1) + '. ' + b.name, cx, py + ph - 58);
    ctx.font = '13px system-ui, sans-serif'; ctx.fillStyle = '#bcd9e8';
    ctx.fillText('wind ' + TP.fmt(b.def.wind, 1) + ' - lift +' + TP.fmt(b.def.thermalPower, 1), cx, py + ph - 36);
    ctx.strokeStyle = 'rgba(188,217,232,0.45)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(toX(-640), top); ctx.lineTo(toX(-640), bot);
    ctx.moveTo(toX(640), top); ctx.lineTo(toX(640), bot); ctx.stroke();
    // Winding course line through the rings.
    ctx.strokeStyle = i === state.valleyIndex ? '#ff7a1a' : 'rgba(255,214,140,0.7)';
    ctx.lineWidth = 2.5; ctx.beginPath();
    ctx.moveTo(cx, bot);
    b.rings.forEach(function (r) { ctx.lineTo(toX(r.x), toY(r.z)); });
    b.drops.forEach(function (d) { ctx.lineTo(toX(d.x), toY(d.z)); });
    ctx.lineTo(cx, toY(b.runway.z0)); ctx.stroke();
    b.thermals.forEach(function (t) {
      ctx.strokeStyle = '#ffbe5a'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(toX(t.x), toY(t.z), 10, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(toX(t.x), toY(t.z), 5, 0, Math.PI * 2); ctx.stroke();
    });
    b.sinks.forEach(function (s) {
      ctx.fillStyle = 'rgba(90,150,230,0.6)';
      ctx.fillRect(toX(s.x - s.width / 2), toY(s.z + 200), (s.width / 1520) * (colW - 24), 10);
    });
    b.rings.forEach(function (r) {
      ctx.strokeStyle = '#ffd98c'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(toX(r.x), toY(r.z), 7, 0, Math.PI * 2); ctx.stroke();
    });
    b.drops.forEach(function (d) {
      ctx.fillStyle = '#ff7a1a'; ctx.beginPath(); ctx.arc(toX(d.x), toY(d.z), 5.5, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = '#f6ead0'; ctx.fillRect(cx - 4, toY(b.runway.z1), 8, toY(b.runway.z0) - toY(b.runway.z1));
    if (i === state.valleyIndex) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(toX(state.plane.x), toY(state.plane.z), 6, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.fillStyle = '#bcd9e8'; ctx.font = '15px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('Gold spirals = thermals (free lift) - blue = sink - orange dots = parcel bullseyes - M to close', px + 30, py + ph - 12);
};
TP.drawUpgrade = function (ctx, state, w, h) {
  // Landed settlement: ledger arithmetic left, three hangar cards right.
  var pw = 430, px = 36, py = 96;
  TP.plate(ctx, px, py, pw, 470);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#a8e6a1'; ctx.font = 'bold 32px system-ui, sans-serif';
  ctx.fillText('LANDED - ' + state.valley.name, px + 26, py + 48);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 17px system-ui, sans-serif';
  if (state.lastLanding) {
    var gl = state.lastLanding;
    ctx.fillText('Touchdown ' + gl.grade + ' +' + gl.total, px + 26, py + 82);
    ctx.fillStyle = '#bcd9e8'; ctx.font = '15.5px system-ui, sans-serif';
    ctx.fillText('sink ' + TP.fmt(gl.sink, 1) + ' m/s = ' + gl.sinkPts + ' - centreline ' +
      TP.fmt(gl.offset) + ' m = ' + gl.linePts, px + 26, py + 108);
    ctx.fillText('speed ' + TP.fmt(gl.speed) + ' m/s = ' + gl.speedPts +
      ' - hull ' + TP.fmt(state.hull) + '% - fuel used ' + TP.fmt(state.fuelUsed, 1) + ' L', px + 26, py + 132);
  }
  ctx.fillStyle = '#ffd98c'; ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('SETTLEMENT LEDGER', px + 26, py + 176);
  ctx.fillStyle = '#ffffff'; ctx.font = '17px ui-monospace, monospace';
  TP.ledgerLines(state).forEach(function (line, i) { ctx.fillText(line, px + 26, py + 208 + i * 28); });
  ctx.fillStyle = '#bcd9e8'; ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('Refuelled and patched at the strip.', px + 26, py + 400);
  ctx.font = '13.5px system-ui, sans-serif';
  ctx.fillText('36 rings - 6 valleys - 18 thermals - 12 drops - 9 upgrades', px + 26, py + 428);

  TP.plate(ctx, w * 0.68 - 290, 92, 580, 44);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 24px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('CHOOSE 1 HANGAR UPGRADE (keys 1-3)', w * 0.68, 122);
  state.offer.forEach(function (up, i) {
    var cw = 252, ch = 300, cx = w * 0.68 - (cw * 3 + 36) / 2 + i * (cw + 18), cy = 152;
    TP.plate(ctx, cx, cy, cw, ch);
    ctx.fillStyle = '#ff7a1a'; ctx.beginPath(); ctx.arc(cx + cw / 2, cy + 62, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 36px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), cx + cw / 2, cy + 75);
    ctx.font = 'bold 21px system-ui, sans-serif';
    TP.wrapText(ctx, up.name, cx + cw / 2, cy + 138, cw - 36, 26);
    ctx.fillStyle = '#bcd9e8'; ctx.font = '16.5px system-ui, sans-serif';
    TP.wrapText(ctx, up.desc, cx + cw / 2, cy + 196, cw - 40, 23);
    ctx.fillStyle = '#a8e6a1'; ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText('PRESS ' + (i + 1), cx + cw / 2, cy + ch - 24);
  });
};
TP.wrapText = function (ctx, text, cx, y, maxW, lineH) {
  var words = text.split(' '), line = '', yy = y;
  words.forEach(function (word) {
    var trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxW && line) {
      ctx.fillText(line, cx, yy); yy += lineH; line = word;
    } else line = trial;
  });
  if (line) ctx.fillText(line, cx, yy);
  return yy;
};
TP.drawEnd = function (ctx, state, w, h) {
  ctx.fillStyle = 'rgba(8,22,32,0.45)'; ctx.fillRect(0, 0, w, h);
  var pw = 560, px = (w - pw) / 2, py = h * 0.14;
  TP.plate(ctx, px, py, pw, 470);
  ctx.textAlign = 'center';
  ctx.fillStyle = state.mode === 'win' ? '#a8e6a1' : '#ff8c6a';
  ctx.font = 'bold 46px system-ui, sans-serif';
  ctx.fillText(state.mode === 'win' ? 'ALL SIX VALLEYS DELIVERED' : 'THE POST COMES DOWN', w / 2, py + 66);
  ctx.fillStyle = '#ffffff'; ctx.font = '18px system-ui, sans-serif';
  TP.wrapText(ctx, state.mode === 'win'
    ? 'Every ring, parcel and landing is in the ledger below.'
    : state.endReason, w / 2, py + 104, pw - 80, 25);
  ctx.textAlign = 'left'; ctx.font = '18px ui-monospace, monospace';
  TP.ledgerLines(state).forEach(function (line, i) { ctx.fillText(line, px + 70, py + 176 + i * 32); });
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffd98c'; ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText(TP.config.countsLine, w / 2, py + 396);
  ctx.fillStyle = '#a8e6a1'; ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('PRESS ENTER TO FLY AGAIN', w / 2, py + 434);
};
