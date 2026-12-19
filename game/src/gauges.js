// Lit round instruments: airspeed, altimeter, vertical speed, compass strip.
TP.drawGauge = function (ctx, x, y, r, label, value, min, max, unit, dangerBelow) {
  ctx.fillStyle = 'rgba(10,24,32,0.88)';
  ctx.beginPath(); ctx.arc(x, y, r + 5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9b458'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#f6ead0'; ctx.textAlign = 'center';
  for (var i = 0; i <= 10; i++) {
    var a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
    ctx.strokeStyle = '#f6ead0'; ctx.lineWidth = i % 5 === 0 ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r - 9), y + Math.sin(a) * (r - 9));
    ctx.lineTo(x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2));
    ctx.stroke();
  }
  var f = TP.clamp((value - min) / (max - min), 0, 1);
  var na = Math.PI * 0.75 + f * Math.PI * 1.5;
  ctx.strokeStyle = dangerBelow != null && value < dangerBelow ? '#ff5a3c' : '#ff7a1a';
  ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(na) * (r - 12), y + Math.sin(na) * (r - 12)); ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.fillStyle = '#ffd98c'; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold ' + Math.round(r * 0.42) + 'px system-ui, sans-serif';
  ctx.fillText(TP.fmt(value), x, y + r * 0.62);
  ctx.fillStyle = '#bcd9e8'; ctx.font = 'bold ' + Math.max(10, Math.round(r * 0.26)) + 'px system-ui, sans-serif';
  ctx.fillText(label + ' ' + unit, x, y - r * 0.42);
};
TP.drawCompass = function (ctx, state, cx, y, w) {
  var headingDeg = ((state.plane.heading * 180 / Math.PI) % 360 + 360) % 360;
  ctx.fillStyle = 'rgba(10,24,32,0.82)';
  TP.roundRect(ctx, cx - w / 2, y, w, 34, 8); ctx.fill();
  ctx.strokeStyle = '#c9b458'; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = 'center'; ctx.font = 'bold 15px system-ui, sans-serif';
  var names = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' };
  for (var d = -60; d <= 60; d += 15) {
    var deg = Math.round(((headingDeg + d) % 360 + 360) % 360);
    var x = cx + (d / 60) * (w / 2 - 18);
    ctx.fillStyle = names[deg] ? '#ffd98c' : '#8fb6c6';
    ctx.fillText(names[deg] || String(deg), x, y + 22);
  }
  ctx.fillStyle = '#ff7a1a';
  ctx.beginPath(); ctx.moveTo(cx - 7, y + 34); ctx.lineTo(cx + 7, y + 34); ctx.lineTo(cx, y + 24); ctx.closePath(); ctx.fill();
};
TP.roundRect = function (ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
};
TP.plate = function (ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(9,26,36,0.86)';
  TP.roundRect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(201,180,88,0.9)'; ctx.lineWidth = 2; ctx.stroke();
};
