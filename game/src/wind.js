// Valley wind: a steady crosswind plus slow gusts that shove the airframe.
TP.windAt = function (valley, z, time) {
  var base = valley.def.wind;
  var gust = Math.sin(time * 0.45 + z * 0.0016) * valley.def.gust +
             Math.sin(time * 1.7 + z * 0.004) * valley.def.gust * 0.35;
  return { x: base + gust, gust: gust, base: base };
};
TP.windLabel = function (valley, z, time) {
  var w = TP.windAt(valley, z, time);
  return 'WIND ' + TP.fmt(Math.abs(w.x), 1) + ' m/s ' + (w.x >= 0 ? '->E' : '<-W') +
    (Math.abs(w.gust) > 1.2 ? ' GUSTING' : '');
};
