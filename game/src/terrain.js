// Recognisable valley: patchwork fields, winding river and road, villages with
// a church, pine forest, snow-capped ridges both sides, thermals, sink sheets,
// delivery rings, parcel targets and the lit runway. Painter order far to near.
TP.poly = function (ctx, pts, fill) {
  if (pts.some(function (p) { return !p; })) return;
  ctx.fillStyle = fill; ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath(); ctx.fill();
};
TP.riverX = function (state, z) { return Math.sin(z * 0.0011 + state.valley.def.seed) * 270 - 120; };
TP.roadX = function (state, z) { return Math.sin(z * 0.0009 + state.valley.def.seed + 2) * 240 + 210; };

TP.drawTerrain = function (ctx, state, cam) {
  var def = state.valley.def, p = state.plane;
  var zFar = Math.floor((p.z + 3000) / 200) * 200;
  var zNear = Math.floor((p.z - 200) / 200) * 200;
  // Patchwork fields.
  for (var z = zFar; z >= zNear; z -= 200) {
    for (var x = -700; x < 700; x += 175) {
      var pts = [TP.camera.project(cam, x, 0, z), TP.camera.project(cam, x + 175, 0, z),
                 TP.camera.project(cam, x + 175, 0, z + 200), TP.camera.project(cam, x, 0, z + 200)];
      var pick = Math.floor(TP.hash2(x * 0.01 + state.valleyIndex * 31, z * 0.01) * def.field.length);
      TP.poly(ctx, pts, def.field[pick]);
    }
    // River and road ribbons across this band.
    var r0 = TP.riverX(state, z), r1 = TP.riverX(state, z + 200);
    TP.poly(ctx, [TP.camera.project(cam, r0 - 26, 1, z), TP.camera.project(cam, r0 + 26, 1, z),
                  TP.camera.project(cam, r1 + 26, 1, z + 200), TP.camera.project(cam, r1 - 26, 1, z + 200)], '#3f8ea6');
    var d0 = TP.roadX(state, z), d1 = TP.roadX(state, z + 200);
    TP.poly(ctx, [TP.camera.project(cam, d0 - 11, 1, z), TP.camera.project(cam, d0 + 11, 1, z),
                  TP.camera.project(cam, d1 + 11, 1, z + 200), TP.camera.project(cam, d1 - 11, 1, z + 200)], '#8a7a5c');
  }
  TP.drawRidges(ctx, state, cam, zFar, zNear);
  TP.drawRunway(ctx, state, cam);
  TP.drawTargets(ctx, state, cam);
  TP.drawVillagesAndTrees(ctx, state, cam);
  TP.drawAirColumns(ctx, state, cam);
  TP.drawRings(ctx, state, cam);
  // Falling parcels with little canopies.
  state.falling.forEach(function (parcel) {
    var pt = TP.camera.project(cam, parcel.x, parcel.y, parcel.z);
    if (!pt) return;
    var s = Math.max(4, 26 * pt.scale * 0.14);
    ctx.fillStyle = '#e8e0c8';
    ctx.beginPath(); ctx.ellipse(pt.x, pt.y - s, s * 1.5, s * 0.55, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#b5763a'; ctx.fillRect(pt.x - s * 0.5, pt.y, s, s * 0.8);
  });
};
TP.drawRidges = function (ctx, state, cam, zFar, zNear) {
  var def = state.valley.def;
  [-1, 1].forEach(function (side) {
    for (var z = zFar; z >= zNear; z -= 260) {
      var h0 = 210 + TP.hash2(z * 0.01, side * 7 + state.valleyIndex) * 210;
      var h1 = 210 + TP.hash2((z + 260) * 0.01, side * 7 + state.valleyIndex) * 210;
      var base = side * 640, peak = side * 940;
      TP.poly(ctx, [TP.camera.project(cam, base, 0, z), TP.camera.project(cam, peak, h0, z),
                    TP.camera.project(cam, peak, h1, z + 260), TP.camera.project(cam, base, 0, z + 260)], def.ridge);
      // Snow cap on the upper slope.
      TP.poly(ctx, [TP.camera.project(cam, side * 845, h0 * 0.72, z), TP.camera.project(cam, peak, h0, z),
                    TP.camera.project(cam, peak, h1, z + 260), TP.camera.project(cam, side * 845, h1 * 0.72, z + 260)], def.snow);
    }
  });
};
TP.drawRunway = function (ctx, state, cam) {
  var rw = state.valley.runway;
  var pts = [TP.camera.project(cam, rw.x - rw.width / 2, 1, rw.z0), TP.camera.project(cam, rw.x + rw.width / 2, 1, rw.z0),
             TP.camera.project(cam, rw.x + rw.width / 2, 1, rw.z1), TP.camera.project(cam, rw.x - rw.width / 2, 1, rw.z1)];
  if (pts.some(function (q) { return !q; })) return;
  TP.poly(ctx, pts, '#3c4148');
  ctx.strokeStyle = '#f4ecd8'; ctx.lineWidth = Math.max(1.5, pts[0].scale * 1.4);
  ctx.setLineDash([14, 12]);
  ctx.beginPath();
  var a = TP.camera.project(cam, rw.x, 2, rw.z0 + 30), b = TP.camera.project(cam, rw.x, 2, rw.z1 - 30);
  if (a && b) { ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  ctx.setLineDash([]);
  // Saturated orange approach + edge lights: the landing focus at thumbnail size.
  for (var i = 0; i <= 10; i++) {
    var z = rw.z0 + (rw.z1 - rw.z0) * i / 10;
    [-1, 1].forEach(function (side) {
      var pt = TP.camera.project(cam, rw.x + side * (rw.width / 2 + 7), 3, z);
      if (!pt) return;
      var r = Math.max(2, pt.scale * 2.6);
      ctx.fillStyle = 'rgba(255,122,26,0.35)';
      ctx.beginPath(); ctx.arc(pt.x, pt.y, r * 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff7a1a';
      ctx.beginPath(); ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2); ctx.fill();
    });
  }
};
TP.drawTargets = function (ctx, state, cam) {
  state.valley.drops.forEach(function (d) {
    var c = TP.camera.project(cam, d.x, 1, d.z);
    if (!c) return;
    [1, 0.66, 0.33].forEach(function (f, i) {
      ctx.fillStyle = d.done ? 'rgba(120,200,120,0.75)' : (i % 2 ? '#f6ead0' : '#ff7a1a');
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, d.r * f * c.scale, d.r * f * c.scale * 0.30, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#17303c'; ctx.font = 'bold ' + Math.max(11, 15 * c.scale * 0.12) + 'px system-ui, sans-serif';
    ctx.textAlign = 'center';
    if (c.fwd < 1500) ctx.fillText(d.done ? 'DELIVERED +' + d.score : 'PARCEL DROP', c.x, c.y - d.r * c.scale * 0.34 - 6);
  });
  // Forecast drop marker: where a parcel released NOW would land.
  if (state.mode === 'fly' && state.parcelsAboard > 0) {
    var sim = TP.parcelSim(state);
    var m = TP.camera.project(cam, sim.x, 2, sim.z);
    if (m && m.fwd < 2200) {
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
      var r = Math.max(8, 34 * m.scale * 0.16);
      ctx.beginPath(); ctx.ellipse(m.x, m.y, r, r * 0.34, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 13px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('DROP MARKER', m.x, m.y - r * 0.5 - 5);
    }
  }
};
TP.drawVillagesAndTrees = function (ctx, state, cam) {
  var items = [];
  state.valley.trees.forEach(function (t) { items.push({ kind: 'tree', x: t.x, z: t.z, s: t.s }); });
  state.valley.villages.forEach(function (v) {
    v.houses.forEach(function (hh) { items.push({ kind: 'house', x: v.x + hh.dx, z: v.z + hh.dz, s: hh.s, hue: hh.hue }); });
    if (v.church) items.push({ kind: 'church', x: v.x, z: v.z, s: 1.4 });
  });
  items.forEach(function (it) { it.pt = TP.camera.project(cam, it.x, 0, it.z); });
  items.filter(function (it) { return it.pt && it.pt.fwd < 2600; })
    .sort(function (a, b) { return b.pt.fwd - a.pt.fwd; })
    .forEach(function (it) {
      var pt = it.pt, s = it.s * pt.scale;
      if (s < 1.2) return;
      if (it.kind === 'tree') {
        ctx.fillStyle = '#5a4230'; ctx.fillRect(pt.x - s * 0.5, pt.y - s * 4, s, s * 4);
        ctx.fillStyle = '#2e5d3a';
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y - s * 17); ctx.lineTo(pt.x - s * 4.6, pt.y - s * 3); ctx.lineTo(pt.x + s * 4.6, pt.y - s * 3);
        ctx.closePath(); ctx.fill();
      } else if (it.kind === 'house') {
        var wall = ['#f0e2c4', '#e8cfa8', '#f4ead2', '#dfb98e'][Math.floor(it.hue * 4) % 4];
        ctx.fillStyle = wall; ctx.fillRect(pt.x - s * 5, pt.y - s * 6, s * 10, s * 6);
        ctx.fillStyle = '#a8432f';
        ctx.beginPath(); ctx.moveTo(pt.x - s * 6, pt.y - s * 6); ctx.lineTo(pt.x, pt.y - s * 11); ctx.lineTo(pt.x + s * 6, pt.y - s * 6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffd98c'; ctx.fillRect(pt.x - s * 2.6, pt.y - s * 4.4, s * 1.8, s * 2.2);
        ctx.fillRect(pt.x + s * 1.2, pt.y - s * 4.4, s * 1.8, s * 2.2);
      } else {
        ctx.fillStyle = '#f4ead2'; ctx.fillRect(pt.x - s * 4, pt.y - s * 16, s * 8, s * 16);
        ctx.fillStyle = '#33566b';
        ctx.beginPath(); ctx.moveTo(pt.x - s * 5, pt.y - s * 16); ctx.lineTo(pt.x, pt.y - s * 27); ctx.lineTo(pt.x + s * 5, pt.y - s * 16); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffd98c'; ctx.fillRect(pt.x - s * 1.4, pt.y - s * 12, s * 2.8, s * 5);
      }
    });
};
TP.drawAirColumns = function (ctx, state, cam) {
  // Downdraft sheets first (cool blue), then thermal columns (warm rising gold).
  state.valley.sinks.forEach(function (s) {
    var base = TP.camera.project(cam, s.x, 0, s.z);
    var top = TP.camera.project(cam, s.x, 340, s.z);
    if (!base || !top || base.fwd > 2800) return;
    var wpx = s.width * base.scale * 0.5;
    var g = ctx.createLinearGradient(0, top.y, 0, base.y);
    g.addColorStop(0, 'rgba(70,140,220,0.05)'); g.addColorStop(1, 'rgba(70,140,220,0.34)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(base.x - wpx, base.y); ctx.lineTo(top.x - wpx * 0.72, top.y);
    ctx.lineTo(top.x + wpx * 0.72, top.y); ctx.lineTo(base.x + wpx, base.y);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(150,200,255,0.85)'; ctx.lineWidth = 3;
    for (var i = 0; i < 4; i++) {
      var t = ((state.time * 0.35 + i * 0.25) % 1);
      var y = top.y + (base.y - top.y) * t;
      var hw = wpx * (0.3 + t * 0.35);
      ctx.beginPath(); ctx.moveTo(base.x - hw, y); ctx.lineTo(base.x, y + 16); ctx.lineTo(base.x + hw, y); ctx.stroke();
    }
    if (base.fwd < 1700) {
      ctx.fillStyle = '#bcd9ff'; ctx.font = 'bold 15px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('SINK -' + TP.fmt(s.sink, 1) + ' m/s', base.x, top.y - 10);
    }
  });
  state.valley.thermals.forEach(function (t) {
    var base = TP.camera.project(cam, t.x, 0, t.z);
    var top = TP.camera.project(cam, t.x, t.top, t.z);
    if (!base || !top || base.fwd > 3000) return;
    var wpx = t.radius * base.scale;
    var g = ctx.createLinearGradient(0, top.y, 0, base.y);
    g.addColorStop(0, 'rgba(255,190,90,0.04)'); g.addColorStop(1, 'rgba(255,170,70,0.30)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(base.x - wpx, base.y); ctx.lineTo(top.x - wpx * 0.55, top.y);
    ctx.lineTo(top.x + wpx * 0.55, top.y); ctx.lineTo(base.x + wpx, base.y);
    ctx.closePath(); ctx.fill();
    // Rising spiral rings make the free lift visible, not just labelled.
    for (var i = 0; i < 6; i++) {
      var f = ((state.time * 0.16 + i / 6) % 1);
      var y = base.y + (top.y - base.y) * f;
      var rx = wpx * (1 - f * 0.42);
      ctx.strokeStyle = 'rgba(255,214,140,' + (0.25 + f * 0.55) + ')';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.ellipse(base.x, y, rx, rx * 0.20, 0, 0, Math.PI * 2); ctx.stroke();
    }
    if (base.fwd < 1900) {
      ctx.fillStyle = '#ffd98c'; ctx.font = 'bold 16px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('THERMAL +' + TP.fmt(t.lift * state.mods.thermalMul, 1) + ' m/s FREE', base.x, top.y - 12);
    }
  });
};
TP.drawRings = function (ctx, state, cam) {
  var next = TP.nextRing(state);
  var sorted = state.valley.rings.slice().sort(function (a, b) { return b.z - a.z; });
  sorted.forEach(function (ring) {
    var c = TP.camera.project(cam, ring.x, ring.y, ring.z);
    if (!c || c.fwd > 3200) return;
    var isNext = next && ring.id === next.id;
    var r = ring.r * c.scale;
    if (r < 3) return;
    // Support posts down to the fields.
    var foot = TP.camera.project(cam, ring.x, 0, ring.z);
    if (foot) {
      ctx.strokeStyle = 'rgba(60,44,30,0.75)'; ctx.lineWidth = Math.max(1.5, c.scale * 1.6);
      ctx.beginPath();
      ctx.moveTo(c.x - r * 0.82, c.y + r * 0.55); ctx.lineTo(foot.x - r * 0.5, foot.y);
      ctx.moveTo(c.x + r * 0.82, c.y + r * 0.55); ctx.lineTo(foot.x + r * 0.5, foot.y);
      ctx.stroke();
    }
    if (isNext) {
      ctx.strokeStyle = 'rgba(255,122,26,0.35)'; ctx.lineWidth = Math.max(8, r * 0.30);
      ctx.beginPath(); ctx.ellipse(c.x, c.y, r, r * 0.96, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.strokeStyle = ring.done ? (ring.hit ? '#7ed491' : 'rgba(200,200,200,0.5)') : (isNext ? '#ff7a1a' : 'rgba(255,214,140,0.85)');
    ctx.lineWidth = isNext ? Math.max(6, r * 0.14) : Math.max(3, r * 0.07);
    ctx.beginPath(); ctx.ellipse(c.x, c.y, r, r * 0.96, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = Math.max(1.5, r * 0.035);
    ctx.beginPath(); ctx.ellipse(c.x, c.y, r * 0.88, r * 0.845, 0, 0, Math.PI * 2); ctx.stroke();
    if (isNext && c.fwd < 2200) {
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold ' + Math.max(14, Math.min(30, r * 0.34)) + 'px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('RING ' + (ring.id + 1) + '/6 - ' + TP.fmt(c.fwd) + ' m', c.x, c.y - r - 14);
    }
  });
};
