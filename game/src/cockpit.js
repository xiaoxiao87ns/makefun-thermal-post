// Cockpit view: windscreen frame, long nose with prop arc, leather dashboard
// with lit gauges and a yoke that moves with the pilot's roll and pitch.
TP.drawCockpit = function (ctx, state, w, h) {
  var p = state.plane;
  // Nose cowl reaching toward the runway.
  var nose = ctx.createLinearGradient(w / 2 - 120, 0, w / 2 + 120, 0);
  nose.addColorStop(0, '#0d3a42'); nose.addColorStop(0.5, '#1d707c'); nose.addColorStop(1, '#0d3a42');
  ctx.fillStyle = nose;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 46, h * 0.52); ctx.lineTo(w / 2 + 46, h * 0.52);
  ctx.lineTo(w / 2 + 150, h * 0.86); ctx.lineTo(w / 2 - 150, h * 0.86);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8c2f22';
  ctx.beginPath(); ctx.ellipse(w / 2, h * 0.52, 52, 22, 0, 0, Math.PI * 2); ctx.fill();
  // Prop blur disc.
  ctx.fillStyle = 'rgba(240,230,210,' + (0.14 + p.throttle * 0.26) + ')';
  ctx.beginPath(); ctx.ellipse(w / 2, h * 0.50, 150, 118, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(90,58,34,0.8)'; ctx.lineWidth = 11;
  var ang = state.time * (16 + p.throttle * 42);
  ctx.beginPath();
  ctx.moveTo(w / 2 + Math.cos(ang) * -140, h * 0.50 + Math.sin(ang) * -108);
  ctx.lineTo(w / 2 + Math.cos(ang) * 140, h * 0.50 + Math.sin(ang) * 108);
  ctx.stroke();
  ctx.fillStyle = '#c9b458'; ctx.beginPath(); ctx.arc(w / 2, h * 0.50, 13, 0, Math.PI * 2); ctx.fill();
  // Wing roots either side.
  ctx.fillStyle = '#f3e2b8';
  ctx.beginPath(); ctx.moveTo(0, h * 0.78); ctx.lineTo(w * 0.30, h * 0.70); ctx.lineTo(w * 0.30, h * 0.80); ctx.lineTo(0, h * 0.92); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(w, h * 0.78); ctx.lineTo(w * 0.70, h * 0.70); ctx.lineTo(w * 0.70, h * 0.80); ctx.lineTo(w, h * 0.92); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d64533';
  ctx.fillRect(0, h * 0.78, 54, h * 0.10); ctx.fillRect(w - 54, h * 0.78, 54, h * 0.10);

  // Windscreen frame.
  ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 26;
  ctx.beginPath(); ctx.moveTo(8, h); ctx.lineTo(w * 0.16, h * 0.16); ctx.lineTo(w * 0.84, h * 0.16); ctx.lineTo(w - 8, h); ctx.stroke();
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(w / 2, h * 0.16); ctx.lineTo(w / 2, h * 0.34); ctx.stroke();
  ctx.fillStyle = 'rgba(190,230,245,0.10)';
  ctx.beginPath(); ctx.moveTo(w * 0.20, h * 0.18); ctx.lineTo(w * 0.44, h * 0.18); ctx.lineTo(w * 0.30, h * 0.62); ctx.lineTo(w * 0.14, h * 0.62); ctx.closePath(); ctx.fill();

  // Dashboard.
  var dashY = h * 0.74;
  var leather = ctx.createLinearGradient(0, dashY, 0, h);
  leather.addColorStop(0, '#4a3423'); leather.addColorStop(1, '#2c1e13');
  ctx.fillStyle = leather;
  ctx.beginPath();
  ctx.moveTo(w * 0.06, h); ctx.lineTo(w * 0.10, dashY);
  ctx.quadraticCurveTo(w / 2, dashY - 44, w * 0.90, dashY);
  ctx.lineTo(w * 0.94, h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c9b458'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffd98c'; ctx.font = 'bold 17px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('THERMAL POST - ' + state.valley.name.toUpperCase(), w / 2, dashY + 16);

  var gy = h * 0.885, gr = Math.min(56, h * 0.072);
  TP.drawGauge(ctx, w * 0.24, gy, gr, 'SPD', p.speed * 3.6, 0, 360, 'km/h', 105);
  TP.drawGauge(ctx, w * 0.375, gy, gr, 'ALT', p.y, 0, 500, 'm', null);
  TP.drawGauge(ctx, w * 0.625, gy, gr, 'CLIMB', p.vs, -15, 15, '', null);
  TP.drawGauge(ctx, w * 0.76, gy, gr, 'FUEL', state.fuel, 0, state.mods.fuelCap, 'L', 12);

  // Yoke between the pilot's knees, tilting with roll.
  ctx.save();
  ctx.translate(w / 2, h * 0.93 + p.pitch * 46);
  ctx.rotate(p.roll * 0.8);
  ctx.strokeStyle = '#1d262e'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-86, -26); ctx.quadraticCurveTo(0, 22, 86, -26); ctx.stroke();
  ctx.lineWidth = 16;
  ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, 62); ctx.stroke();
  ctx.restore(); ctx.lineCap = 'butt';
};
