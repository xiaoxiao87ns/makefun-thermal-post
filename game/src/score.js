// Score ledger: every point is a visible line of arithmetic, never a mystery.
TP.ringScore = function (centreDist, radius) {
  var bonus = Math.round(TP.clamp(60 * (1 - centreDist / radius), 0, 60));
  return { base: 100, bonus: bonus, total: 100 + bonus,
    line: 'RING +100 + centre bonus ' + bonus + ' = ' + (100 + bonus) };
};
TP.ledgerLines = function (state) {
  var L = state.ledger;
  return [
    'Rings threaded   ' + L.ringsHit + '/36   +' + L.ringPoints,
    'Parcels delivered ' + L.parcelsHit + '/12   +' + L.parcelPoints,
    'Landings graded   ' + L.landings + '/6    +' + L.landingPoints,
    'Fuel burned       ' + TP.fmt(state.fuelUsed, 1) + ' L   -' + Math.round(state.fuelUsed * 2),
    'Hull remaining    ' + TP.fmt(state.hull) + '%',
    'TOTAL             ' + state.score
  ];
};
TP.finalScore = function (state) {
  var L = state.ledger;
  return L.ringPoints + L.parcelPoints + L.landingPoints - Math.round(state.fuelUsed * 2);
};
