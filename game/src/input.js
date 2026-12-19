// Keyboard + mouse steering. W/S or arrows pitch, A/D roll, Q/E rudder,
// R/F or Shift/Ctrl throttle, Space parcel, C camera, M chart, P pause.
TP.input = {
  keys: {}, mouseX: 0, mouseY: 0, mouseOn: false, queued: [],
  attach: function (win, canvas) {
    var self = this;
    win.addEventListener('keydown', function (e) {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(e.code) >= 0) e.preventDefault();
      if (!e.repeat) self.queued.push(e.code);
      self.keys[e.code] = true;
    });
    win.addEventListener('keyup', function (e) { self.keys[e.code] = false; });
    canvas.addEventListener('mousemove', function (e) {
      var r = canvas.getBoundingClientRect();
      self.mouseX = ((e.clientX - r.left) / r.width) * 2 - 1;
      self.mouseY = ((e.clientY - r.top) / r.height) * 2 - 1;
      self.mouseOn = true;
    });
    canvas.addEventListener('mousedown', function () { self.queued.push('MouseDown'); });
  },
  take: function () { var q = this.queued; this.queued = []; return q; },
  read: function () {
    var k = this.keys;
    var pitch = 0, roll = 0;
    if (k.KeyW || k.ArrowUp) pitch += 0.34;
    if (k.KeyS || k.ArrowDown) pitch -= 0.34;
    if (k.KeyA || k.ArrowLeft) roll -= 0.85;
    if (k.KeyD || k.ArrowRight) roll += 0.85;
    if (this.mouseOn && pitch === 0 && roll === 0) {
      pitch = TP.clamp(-this.mouseY * 0.42, -0.42, 0.42);
      roll = TP.clamp(this.mouseX * 1.05, -1, 1);
    }
    var throttleDelta = 0;
    if (k.KeyR || k.ShiftLeft || k.ShiftRight) throttleDelta += 0.55;
    if (k.KeyF || k.ControlLeft || k.ControlRight) throttleDelta -= 0.55;
    return {
      pitch: pitch, roll: roll,
      yaw: (k.KeyE ? 1 : 0) - (k.KeyQ ? 1 : 0),
      throttleDelta: throttleDelta, throttleSet: null
    };
  }
};
TP.controlsLegend = 'W/S pitch - A/D roll - Q/E rudder - R/F throttle - SPACE drop parcel - C camera - M chart - P pause';
