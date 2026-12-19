// Route strip: the whole valley at a glance - rings, thermals, parcel targets,
// runway and the plane - so the detour-or-burn choice is planned, not guessed.
TP.drawMinimap = function (ctx, state, x, y, w, h) {
  TP.plate(ctx, x, y, w, h);
  ctx.fillStyle = '#ffd98c'; ctx.font = 'bold 13px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(state.valley.name.toUpperCase() + ' ROUTE', x + 12, y + 20);
  var mapY = y + 32, mapH = h - 44;
  var toX = function (wx) { return x + w / 2 + (wx / 760) * (w / 2 - 16); };
  var toY = function (wz) { return mapY + mapH - (wz / TP.config.valleyLength) * mapH; };
  // Valley walls.
  ctx.strokeStyle = 'rgba(188,217,232,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(toX(-640), mapY); ctx.lineTo(toX(-640), mapY + mapH);
  ctx.moveTo(toX(640), mapY); ctx.lineTo(toX(640), mapY + mapH); ctx.stroke();
  // Thermals as gold spirals, sink as blue blocks.
  state.valley.thermals.forEach(function (t) {
    ctx.strokeStyle = '#ffbe5a'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(toX(t.x), toY(t.z), 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(toX(t.x), toY(t.z), 4.5, 0, Math.PI * 2); ctx.stroke();
  });
  state.valley.sinks.forEach(function (s) {
    ctx.fillStyle = 'rgba(90,150,230,0.55)';
    ctx.fillRect(toX(s.x - s.width / 2), toY(s.z + 200), (s.width / 1520) * (w - 32), 12);
  });
  var next = TP.nextRing(state);
  state.valley.rings.forEach(function (r) {
    ctx.strokeStyle = r.done ? (r.hit ? '#7ed491' : '#9aa5ab') : (next && r.id === next.id ? '#ff7a1a' : '#ffd98c');
    ctx.lineWidth = next && r.id === next.id ? 4 : 2.5;
    ctx.beginPath(); ctx.arc(toX(r.x), toY(r.z), next && r.id === next.id ? 9 : 6, 0, Math.PI * 2); ctx.stroke();
  });
  state.valley.drops.forEach(function (d) {
    ctx.fillStyle = d.done ? '#7ed491' : '#ff7a1a';
    ctx.beginPath(); ctx.arc(toX(d.x), toY(d.z), 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.stroke();
  });
  var rw = state.valley.runway;
  ctx.fillStyle = '#f6ead0';
  ctx.fillRect(toX(rw.x) - 4, toY(rw.z1), 8, toY(rw.z0) - toY(rw.z1));
  // Plane marker with heading.
  var px = toX(state.plane.x), py = toY(state.plane.z);
  ctx.save(); ctx.translate(px, py); ctx.rotate(state.plane.heading);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(7, 8); ctx.lineTo(0, 4); ctx.lineTo(-7, 8); ctx.closePath(); ctx.fill();
  ctx.restore();
};
