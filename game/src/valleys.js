// Six hand-tuned valleys. Each carries exactly 6 rings, 3 thermals and 2 parcel
// targets, which is where the headline counts come from: 6x6=36, 6x3=18, 6x2=12.
TP.valleys = [
  { name: 'Dawn Vale',    seed: 1101, wind: 1.2, thermalPower: 5.6, sinkPower: 2.6, gust: 0.4,
    skyTop: '#123a4d', skyMid: '#2e6b7a', skyLow: '#f2a65a', field: ['#7fae4c', '#c9b458', '#5d8f43', '#a8bf5a'],
    ridge: '#33566b', snow: '#f4f7f5', note: 'Calm dawn air. Learn the rings.' },
  { name: 'Ember Gorge',  seed: 2202, wind: 2.0, thermalPower: 7.4, sinkPower: 3.4, gust: 0.7,
    skyTop: '#1c2b4a', skyMid: '#7a4a63', skyLow: '#ff8c42', field: ['#b5763a', '#8f9a44', '#c99a4a', '#6f7f3e'],
    ridge: '#4a3348', snow: '#ffe9d6', note: 'Hot rock, tall thermals, hungry sink.' },
  { name: 'Mistral Flats', seed: 3303, wind: 6.5, thermalPower: 5.0, sinkPower: 2.8, gust: 2.6,
    skyTop: '#10394f', skyMid: '#3d7f8c', skyLow: '#e8c98a', field: ['#9db85c', '#cbbd6a', '#7aa050', '#b5c46e'],
    ridge: '#2e5468', snow: '#eef6f4', note: 'Crosswind shoves every parcel sideways.' },
  { name: 'Pinefall',     seed: 4404, wind: 2.8, thermalPower: 6.2, sinkPower: 3.8, gust: 1.0,
    skyTop: '#0f3040', skyMid: '#27605e', skyLow: '#d98e5f', field: ['#4e7d3c', '#7fa34c', '#5d8f4a', '#93ad55'],
    ridge: '#24485a', snow: '#f2f8f6', note: 'Forest thermals hide between the ridges.' },
  { name: 'Sirocco Bend', seed: 5505, wind: 4.6, thermalPower: 8.0, sinkPower: 4.4, gust: 1.8,
    skyTop: '#26304f', skyMid: '#8a5a5e', skyLow: '#ffb056', field: ['#c49a4e', '#a8a04e', '#b57f42', '#8f9448'],
    ridge: '#553d4e', snow: '#fff0dc', note: 'The strongest lift and the worst sink.' },
  { name: 'Lastlight',    seed: 6606, wind: 3.4, thermalPower: 6.8, sinkPower: 4.0, gust: 1.4,
    skyTop: '#101f3d', skyMid: '#3c4a72', skyLow: '#ff7e47', field: ['#6f8f46', '#b09a52', '#557a40', '#8aa354'],
    ridge: '#2b3c5c', snow: '#f6ecff', note: 'Dusk delivery. Every litre counts.' }
];

// Build one valley's course furniture from its seed. Ring line weaves across the
// valley; a thermal sits off the direct line before the high rings, so the pilot
// chooses: detour for free lift, or stay direct and burn fuel through the sink.
TP.buildValley = function (index) {
  var v = TP.valleys[index];
  var rnd = TP.rng(v.seed);
  var rings = [], thermals = [], drops = [], sinks = [];
  var sway = [-150, 110, -40, 160, -120, 30];
  var heights = [135, 190, 155, 225, 175, 125];
  for (var i = 0; i < 6; i++) {
    rings.push({
      id: i, x: sway[i] + (rnd() - 0.5) * 40, y: heights[i] + (rnd() - 0.5) * 24,
      z: 760 + i * 560, r: TP.config.ringRadius, done: false, hit: false, bonus: 0
    });
  }
  for (var t = 0; t < 3; t++) {
    var near = rings[t * 2 + 1];
    thermals.push({
      id: t, x: near.x + (t % 2 ? -260 : 260), z: near.z - 330,
      radius: 150, lift: v.thermalPower * (0.9 + rnd() * 0.25), top: 430
    });
    sinks.push({
      id: t, x: near.x * 0.4, z: near.z - 180, width: 330,
      sink: v.sinkPower * (0.9 + rnd() * 0.3)
    });
  }
  drops.push({ id: 0, x: -140, z: 4250, r: 70, done: false, score: 0, miss: 0 });
  drops.push({ id: 1, x: 170, z: 4780, r: 70, done: false, score: 0, miss: 0 });
  return {
    index: index, def: v, name: v.name, rings: rings, thermals: thermals,
    sinks: sinks, drops: drops,
    runway: { x: 0, z0: 5400, z1: 6050, width: 64 },
    villages: TP.makeVillages(v.seed), trees: TP.makeTrees(v.seed)
  };
};
TP.makeVillages = function (seed) {
  var rnd = TP.rng(seed + 77), out = [];
  for (var i = 0; i < 5; i++) {
    var cx = (rnd() - 0.5) * 760, cz = 500 + i * 1080 + rnd() * 300, houses = [];
    for (var h = 0; h < 9; h++) houses.push({ dx: (rnd() - 0.5) * 150, dz: (rnd() - 0.5) * 150, s: 0.8 + rnd() * 0.7, hue: rnd() });
    out.push({ x: cx, z: cz, houses: houses, church: i % 2 === 0 });
  }
  return out;
};
TP.makeTrees = function (seed) {
  var rnd = TP.rng(seed + 131), out = [];
  for (var i = 0; i < 220; i++) {
    var side = rnd() < 0.5 ? -1 : 1;
    out.push({ x: side * (330 + rnd() * 300), z: rnd() * 6200, s: 0.7 + rnd() * 1.1 });
  }
  return out;
};
TP.allCounts = function () {
  var rings = 0, thermals = 0, drops = 0;
  for (var i = 0; i < TP.valleys.length; i++) {
    var b = TP.buildValley(i);
    rings += b.rings.length; thermals += b.thermals.length; drops += b.drops.length;
  }
  return { rings: rings, valleys: TP.valleys.length, thermals: thermals, parcels: drops, upgrades: TP.upgrades.length };
};
