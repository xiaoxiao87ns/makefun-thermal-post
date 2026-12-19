// Dusk sky: deep teal above, saturated amber at the horizon, low sun, drifting
// clouds and birds. The orange horizon is the one warm focus behind the rings.
TP.drawSky = function (ctx, state, w, h) {
  var def = state.valley.def;
  var g = ctx.createLinearGradient(0, 0, 0, h * 0.62);
  g.addColorStop(0, def.skyTop); g.addColorStop(0.55, def.skyMid); g.addColorStop(1, def.skyLow);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // Ground base so low cameras never see sky below the horizon.
  ctx.fillStyle = def.field[2]; ctx.fillRect(0, h * 0.40, w, h * 0.60);
  // Sun low over the ridge, sliding with heading.
  var sunX = w * 0.72 - Math.sin(state.plane.heading) * w * 0.35;
  var sunY = h * 0.30 + state.plane.pitch * h * 0.25;
  var glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 190);
  glow.addColorStop(0, 'rgba(255,214,140,0.95)');
  glow.addColorStop(0.25, 'rgba(255,150,70,0.55)');
  glow.addColorStop(1, 'rgba(255,120,60,0)');
  ctx.fillStyle = glow; ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = '#ffd98c';
  ctx.beginPath(); ctx.arc(sunX, sunY, 30, 0, Math.PI * 2); ctx.fill();
  // Clouds: seeded puffs drifting past.
  ctx.fillStyle = 'rgba(255,238,220,0.66)';
  for (var i = 0; i < 14; i++) {
    var seed = TP.hash2(i, state.valleyIndex * 9 + 3);
    var cz = ((i * 613 + state.time * 6 - state.plane.z * 0.55) % 2600 + 2600) % 2600;
    var cx = (seed - 0.5) * w * 1.7 + w / 2 - state.plane.x * 0.12;
    var cy = h * (0.05 + seed * 0.20) - cz * 0.010;
    var s = 20 + seed * 42 + (2600 - cz) * 0.007;
    if (cy < -60 || cy > h * 0.5) continue;
    ctx.beginPath();
    ctx.ellipse(cx, cy, s * 1.7, s * 0.42, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - s * 0.7, cy + s * 0.14, s, s * 0.34, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + s * 0.75, cy + s * 0.12, s * 1.05, s * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Birds: tiny double arcs wheeling in a thermal.
  ctx.strokeStyle = 'rgba(20,34,44,0.8)'; ctx.lineWidth = 2;
  for (var b = 0; b < 7; b++) {
    var bx = w * 0.24 + Math.sin(state.time * 0.7 + b * 1.7) * 90 + b * 26;
    var by = h * 0.24 + Math.cos(state.time * 0.9 + b) * 26 + b * 9;
    var flap = Math.sin(state.time * 9 + b * 2) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 11, by + flap); ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 11, by + flap);
    ctx.stroke();
  }
};
