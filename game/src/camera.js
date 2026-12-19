// Chase / cockpit projection. World points are rotated into the plane's heading
// frame, then perspective-projected; roll tilts the whole horizon.
TP.camera = {
  make: function (state, w, h) {
    var p = state.plane;
    var cockpit = state.camera === 'cockpit';
    return {
      w: w, h: h, cx: w / 2, horizon: h * (cockpit ? 0.44 : 0.40),
      focal: h * 1.05, heading: p.heading, roll: p.roll * 0.55,
      x: p.x - Math.sin(p.heading) * (cockpit ? 0 : 26),
      y: p.y + (cockpit ? 3 : 9),
      z: p.z - Math.cos(p.heading) * (cockpit ? 0 : 26),
      cockpit: cockpit
    };
  },
  project: function (cam, x, y, z) {
    var dx = x - cam.x, dz = z - cam.z;
    var sin = Math.sin(cam.heading), cos = Math.cos(cam.heading);
    var fwd = dx * sin + dz * cos;
    var right = dx * cos - dz * sin;
    if (fwd < 4) return null;
    var sx = cam.cx + (right / fwd) * cam.focal;
    var sy = cam.horizon - ((y - cam.y) / fwd) * cam.focal;
    // Roll the frame around screen centre.
    var rx = sx - cam.cx, ry = sy - cam.h * 0.5;
    var cr = Math.cos(cam.roll), sr = Math.sin(cam.roll);
    return {
      x: cam.cx + rx * cr - ry * sr,
      y: cam.h * 0.5 + rx * sr + ry * cr,
      fwd: fwd, scale: cam.focal / fwd
    };
  }
};
