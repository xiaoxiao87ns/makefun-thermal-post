// The mail biplane, drawn big from rear three-quarter: two cream wings with red
// tips, struts and rigging, teal fuselage, pilot, parcel rack, spinning prop.
// It fills roughly a third of the frame width so the thumbnail reads instantly.
TP.drawBiplane = function (ctx, cx, cy, scale, state) {
  var p = state.plane;
  ctx.save();
  ctx.translate(cx, cy + Math.sin(state.time * 2.1) * 3 * scale);
  ctx.rotate(p.roll * 0.62);
  ctx.scale(scale, scale);
  var wing = '#f3e2b8', wingShade = '#dfc491', red = '#d64533', teal = '#17616b', dark = '#22303a';

  // Soft shadow blob far below is drawn by terrain; here the airframe itself.
  // Tailplane and fin (nearest the camera, drawn first).
  ctx.fillStyle = red;
  ctx.beginPath(); ctx.moveTo(-118, 92); ctx.lineTo(118, 92); ctx.lineTo(92, 116); ctx.lineTo(-92, 116); ctx.closePath(); ctx.fill();
  ctx.fillStyle = wing;
  ctx.beginPath(); ctx.moveTo(-14, 118); ctx.lineTo(0, 44); ctx.lineTo(20, 118); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = dark; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = red; ctx.beginPath(); ctx.arc(2, 92, 11, 0, Math.PI * 2); ctx.fill();

  // Fuselage tapering away to the nose.
  var body = ctx.createLinearGradient(-34, 0, 34, 0);
  body.addColorStop(0, '#0f454f'); body.addColorStop(0.5, teal); body.addColorStop(1, '#0d3a42');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-17, 112); ctx.quadraticCurveTo(-36, 30, -27, -38);
  ctx.quadraticCurveTo(-20, -82, 0, -92);
  ctx.quadraticCurveTo(20, -82, 27, -38);
  ctx.quadraticCurveTo(36, 30, 17, 112);
  ctx.quadraticCurveTo(0, 124, -17, 112);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = dark; ctx.lineWidth = 3; ctx.stroke();
  // Cream cheatline.
  ctx.strokeStyle = '#f3e2b8'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-24, 60); ctx.quadraticCurveTo(0, 74, 24, 60); ctx.stroke();

  // Lower wing.
  TP.wingShape(ctx, -232, 26, 464, 40, wing, wingShade, red, dark);
  // Parcel rack with two mail sacks under the lower wing.
  if (state.parcelsAboard > 0) {
    for (var i = 0; i < state.parcelsAboard; i++) {
      var px = i === 0 ? -58 : 34;
      ctx.fillStyle = '#b5763a'; ctx.fillRect(px, 68, 34, 26);
      ctx.strokeStyle = dark; ctx.lineWidth = 2.5; ctx.strokeRect(px, 68, 34, 26);
      ctx.strokeStyle = '#7a4a22'; ctx.beginPath();
      ctx.moveTo(px, 68); ctx.lineTo(px + 34, 94); ctx.moveTo(px + 34, 68); ctx.lineTo(px, 94); ctx.stroke();
      ctx.fillStyle = '#f6ead0'; ctx.fillRect(px + 9, 76, 16, 9);
    }
  }
  // Fixed gear.
  ctx.strokeStyle = dark; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-30, 62); ctx.lineTo(-56, 104); ctx.moveTo(30, 62); ctx.lineTo(56, 104); ctx.stroke();
  [-62, 62].forEach(function (wx) {
    ctx.fillStyle = '#1d262e'; ctx.beginPath(); ctx.ellipse(wx, 110, 15, 19, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c9b458'; ctx.beginPath(); ctx.arc(wx, 110, 6, 0, Math.PI * 2); ctx.fill();
  });

  // Struts and rigging between the wings.
  ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 6;
  [-168, -92, 92, 168].forEach(function (sx) {
    ctx.beginPath(); ctx.moveTo(sx, 30); ctx.lineTo(sx * 0.94, -58); ctx.stroke();
  });
  ctx.strokeStyle = 'rgba(34,48,58,0.55)'; ctx.lineWidth = 1.6;
  [-168, -92, 92, 168].forEach(function (sx) {
    ctx.beginPath(); ctx.moveTo(sx, 30); ctx.lineTo(sx * 0.94 + (sx < 0 ? 60 : -60), -58); ctx.stroke();
  });

  // Upper wing, slightly narrower, with roundels.
  TP.wingShape(ctx, -218, -84, 436, 38, wing, wingShade, red, dark);
  [-150, 150].forEach(function (rx) {
    ctx.fillStyle = red; ctx.beginPath(); ctx.ellipse(rx, -65, 27, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f6ead0'; ctx.beginPath(); ctx.ellipse(rx, -65, 17, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = teal; ctx.beginPath(); ctx.ellipse(rx, -65, 8, 4, 0, 0, Math.PI * 2); ctx.fill();
  });

  // Cockpit, pilot with scarf streaming in the slipstream.
  ctx.fillStyle = '#10222b';
  ctx.beginPath(); ctx.ellipse(0, -6, 24, 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a3a'; ctx.beginPath(); ctx.arc(0, -22, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a3a22'; ctx.beginPath(); ctx.ellipse(0, -30, 16, 10, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#f0c8a0'; ctx.beginPath(); ctx.arc(0, -18, 10, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = red; ctx.lineWidth = 7; ctx.lineCap = 'round';
  var flutter = Math.sin(state.time * 11) * 7;
  ctx.beginPath(); ctx.moveTo(8, -12);
  ctx.quadraticCurveTo(34, -2 + flutter, 58, 10 - flutter); ctx.stroke();
  ctx.lineCap = 'butt';

  // Engine cowl and prop blur at the far end.
  ctx.fillStyle = '#8c2f22';
  ctx.beginPath(); ctx.ellipse(0, -88, 25, 17, 0, 0, Math.PI * 2); ctx.fill();
  var blur = 0.16 + p.throttle * 0.30;
  ctx.fillStyle = 'rgba(240,230,210,' + blur + ')';
  ctx.beginPath(); ctx.ellipse(0, -94, 88, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(90,58,34,0.85)'; ctx.lineWidth = 7;
  var ang = state.time * (14 + p.throttle * 40);
  ctx.beginPath();
  ctx.moveTo(Math.cos(ang) * -80, -94 + Math.sin(ang) * -14);
  ctx.lineTo(Math.cos(ang) * 80, -94 + Math.sin(ang) * 14);
  ctx.stroke();
  ctx.fillStyle = '#c9b458'; ctx.beginPath(); ctx.arc(0, -94, 8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
};
TP.wingShape = function (ctx, x, y, w, h, top, shade, tip, dark) {
  ctx.fillStyle = top;
  ctx.beginPath();
  ctx.moveTo(x + 18, y); ctx.lineTo(x + w - 18, y);
  ctx.quadraticCurveTo(x + w + 8, y + h / 2, x + w - 18, y + h);
  ctx.lineTo(x + 18, y + h);
  ctx.quadraticCurveTo(x - 8, y + h / 2, x + 18, y);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = dark; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = shade; ctx.fillRect(x + 18, y + h - 9, w - 36, 7);
  ctx.fillStyle = tip;
  ctx.fillRect(x + 4, y + 3, 44, h - 6);
  ctx.fillRect(x + w - 48, y + 3, 44, h - 6);
  ctx.strokeStyle = 'rgba(107,74,44,0.5)'; ctx.lineWidth = 2;
  for (var i = 1; i < 9; i++) {
    ctx.beginPath(); ctx.moveTo(x + (w / 9) * i, y + 3); ctx.lineTo(x + (w / 9) * i, y + h - 3); ctx.stroke();
  }
};
