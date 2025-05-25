const toSeconds = (timeStr) => {
  const [hh, mm, ss] = timeStr.split(':').map(Number);
  return hh * 3600 + mm * 60 + (ss || 0);
}

const expandRange = (start, end) => {
  if (start <= end) {
    return [[start, end]];
  } else {
    return [[start, 86400], [0, end]];
  }
}

const convertStartEndObjectsToArray = (pairs) => {
  return pairs.map(item => [item.start, item.end]);
}

const isTimeRangeOverlaps = (intervalObject, inclusiveBoundaries = false) => {

  const intervals = convertStartEndObjectsToArray(intervalObject);

  const events = [];

  for (const [startStr, endStr] of intervals) {
    const start = toSeconds(startStr);
    const end = toSeconds(endStr);
    const expanded = expandRange(start, end);

    for (const [a, b] of expanded) {
      events.push([a, 1]);   // start of interval
      events.push([b, -1]);  // end of interval
    }
  }

  // Sort events:
  // - By time
  // - If time is equal:
  //    - inclusive: end (-1) before start (+1)
  //    - exclusive: start (+1) before end (-1)
  events.sort((a, b) => {
    if (a[0] !== b[0]) return a[0] - b[0];
    return inclusiveBoundaries ? b[1] - a[1] : a[1] - b[1];
  });

  let active = 0;
  for (const [_, delta] of events) {
    active += delta;
    if (active > 1) return true; // Overlap detected
  }

  return false; // No overlaps
}

module.exports = isTimeRangeOverlaps;