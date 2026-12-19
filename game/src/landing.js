// Touchdown grading with the arithmetic shown: sink rate, centreline offset and
// speed each earn a share of 300, and the ledger prints all three numbers.
TP.gradeLanding = function (plane, runway) {
  var sink = Math.abs(Math.min(0, plane.vs));
  var offset = Math.abs(plane.x - runway.x);
  var speedOver = Math.max(0, plane.speed - 42);
  var sinkPts = Math.round(TP.clamp(120 - sink * 22, 0, 120));
  var linePts = Math.round(TP.clamp(100 - offset * 2.2, 0, 100));
  var speedPts = Math.round(TP.clamp(80 - speedOver * 3.2, 0, 80));
  var total = sinkPts + linePts + speedPts;
  var grade = total >= 260 ? 'GREASED IT' : total >= 200 ? 'SMOOTH' : total >= 130 ? 'FIRM' : 'HEAVY ARRIVAL';
  var hullDamage = sink > 4.5 ? Math.round((sink - 4.5) * 9) : 0;
  return {
    sink: sink, offset: offset, speed: plane.speed,
    sinkPts: sinkPts, linePts: linePts, speedPts: speedPts,
    total: total, grade: grade, hullDamage: hullDamage,
    line: 'LANDING ' + grade + ' +' + total + ' = sink ' + TP.fmt(sink, 1) + ' m/s (' + sinkPts +
      ') + centreline ' + TP.fmt(offset) + ' m (' + linePts + ') + speed ' + TP.fmt(plane.speed) +
      ' m/s (' + speedPts + ')'
  };
};
TP.onRunway = function (plane, runway) {
  return Math.abs(plane.x - runway.x) < runway.width / 2 + 14 &&
    plane.z > runway.z0 - 40 && plane.z < runway.z1;
};
