// Nine hangar upgrades, every one a real flight-model effect. Land a valley,
// pick 1 of 3 offered. Effects stack through state.mods.
TP.upgrades = [
  { id: 'tank',    name: 'Long-Range Tank',   desc: '+26 L fuel capacity, refilled now', apply: function (m) { m.fuelCap += 26; } },
  { id: 'wings',   name: 'Wide Thermal Wings', desc: 'Thermal lift x1.35 - climb free, faster', apply: function (m) { m.thermalMul *= 1.35; } },
  { id: 'frame',   name: 'Light Spruce Frame', desc: 'Sink rate -0.9 m/s everywhere', apply: function (m) { m.sinkCut += 0.9; } },
  { id: 'carb',    name: 'Lean Carburettor',   desc: 'Fuel burn x0.78 at every throttle', apply: function (m) { m.burnMul *= 0.78; } },
  { id: 'engine',  name: 'Bristol Engine',     desc: 'Thrust +30%, punch through sink', apply: function (m) { m.thrustMul *= 1.3; } },
  { id: 'fins',    name: 'Parcel Fins',        desc: 'Parcels drift 55% less in wind', apply: function (m) { m.parcelDrift *= 0.45; } },
  { id: 'rudder',  name: 'Big Rudder',         desc: 'Turn rate +35% in banked turns', apply: function (m) { m.turnMul *= 1.35; } },
  { id: 'glide',   name: 'Glider Tips',        desc: 'Stall speed -6 m/s, gentler nose-drop', apply: function (m) { m.stallCut += 6; } },
  { id: 'patch',   name: 'Canvas Patch Kit',   desc: 'Hull +45 now, scrape damage halved', apply: function (m) { m.hullBonus += 45; m.scrapeMul *= 0.5; } }
];
TP.freshMods = function () {
  return { fuelCap: TP.config.startFuel, thermalMul: 1, sinkCut: 0, burnMul: 1,
    thrustMul: 1, parcelDrift: 1, turnMul: 1, stallCut: 0, hullBonus: 0, scrapeMul: 1 };
};
TP.offerUpgrades = function (state) {
  var rnd = TP.rng(9000 + state.valleyIndex * 37 + state.score);
  var pool = TP.upgrades.filter(function (u) { return state.owned.indexOf(u.id) < 0; });
  var offer = [];
  while (offer.length < 3 && pool.length) {
    offer.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
  }
  return offer;
};
