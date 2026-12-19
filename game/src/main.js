// Boot, fixed-step loop and mode keys. Classic scripts only, so the game runs
// from file:// with no network, no modules and no build step.
(function () {
  if (typeof document === 'undefined') return;
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var state = TP.newGame();
  TP.input.attach(window, canvas);

  var params = new URLSearchParams(window.location.search);
  var shot = params.get('shot');
  if (shot) TP.applyShot(state, shot);

  function resize() {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  function restart() {
    var camera = state.camera;
    state = TP.newGame();
    state.camera = camera;
    state.mode = 'fly';
  }
  function handleKeys() {
    TP.input.take().forEach(function (code) {
      TP.audio.start();
      if (code === 'Enter' || code === 'MouseDown') {
        if (state.mode === 'title') state.mode = 'fly';
        else if (state.mode === 'win' || state.mode === 'loss') restart();
        else if (state.mode === 'paused') state.mode = 'fly';
        else if (state.mode === 'upgrade' && code === 'Enter') TP.chooseUpgrade(state, 0);
      }
      if (code === 'KeyP' && (state.mode === 'fly' || state.mode === 'paused')) {
        state.mode = state.mode === 'fly' ? 'paused' : 'fly';
      }
      if (code === 'KeyC' && state.mode === 'fly') {
        state.camera = state.camera === 'chase' ? 'cockpit' : 'chase';
      }
      if (code === 'KeyM' && state.mode === 'fly') state.chartOpen = !state.chartOpen;
      if (code === 'Space' && state.mode === 'fly' && !state.chartOpen) {
        if (TP.dropParcel(state)) TP.audio.event('drop');
        else TP.say(state, 'No parcels aboard - land to reload');
      }
      if (state.mode === 'upgrade') {
        if (code === 'Digit1') TP.chooseUpgrade(state, 0);
        if (code === 'Digit2') TP.chooseUpgrade(state, 1);
        if (code === 'Digit3') TP.chooseUpgrade(state, 2);
      }
    });
  }

  var last = performance.now(), acc = 0;
  var STEP = 1 / 60;
  function frame(now) {
    var dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    handleKeys();
    if (state.mode === 'fly' && !state.chartOpen && !shot) {
      acc += dt;
      while (acc >= STEP) {
        var events = TP.stepGame(state, TP.input.read(), STEP);
        events.forEach(function (e) { TP.audio.event(e); });
        acc -= STEP;
      }
    } else if (state.mode === 'title') {
      // Gentle attract flight behind the title plate.
      state.time += dt;
      state.plane.z += 26 * dt;
      if (state.plane.z > 2600) state.plane.z = 60;
      state.plane.roll = Math.sin(state.time * 0.5) * 0.3;
      state.plane.x = Math.sin(state.time * 0.35) * 120;
      state.plane.y = 170 + Math.sin(state.time * 0.6) * 26;
    }
    state.shake = Math.max(0, state.shake - dt * 2.2);
    TP.audio.setEngine(state.plane.throttle, state.mode === 'fly');
    TP.render(ctx, state, window.innerWidth, window.innerHeight);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
