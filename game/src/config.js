// THERMAL POST - shared constants. All distances metres, speeds m/s, fuel litres.
var TP = (typeof TP !== 'undefined' && TP) || {};
TP.config = {
  title: 'THERMAL POST',
  tagline: 'Ride the rising air to climb free, or burn fuel to punch through the sinking side',
  counts: { rings: 36, valleys: 6, thermals: 18, parcels: 12, upgrades: 9 },
  countsLine: '36 delivery rings - 6 valleys - 18 thermals - 12 parcel drops - 9 upgrades',
  valleyLength: 6200,
  valleyHalfWidth: 620,
  ringRadius: 52,
  startFuel: 64,
  startHull: 100,
  stallSpeed: 28,
  maxSpeed: 98,
  cruiseSpeed: 56,
  gravity: 9.8,
  parcelGravity: 13.5
};
TP.clamp = function (v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); };
TP.lerp = function (a, b, t) { return a + (b - a) * t; };
TP.fmt = function (v, d) { return Number(v).toFixed(d == null ? 0 : d); };
TP.dist2d = function (ax, az, bx, bz) { var dx = ax - bx, dz = az - bz; return Math.sqrt(dx * dx + dz * dz); };
