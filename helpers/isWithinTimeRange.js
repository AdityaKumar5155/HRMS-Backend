const parseTimeToSeconds = (timeStr) => {
    const [hours, minutes = 0, seconds = 0] = timeStr.split(":").map(Number);
    return hours * 3600 + minutes * 60 + seconds;
};

/**
 * Checks if a given `startTime` is within the [rangeStart, rangeEnd) time window,
 * accounting for overnight ranges (e.g., 22:00:00 - 06:00:00).
 */
const isWithinTimeRange = (time, rangeStart, rangeEnd) => {
    const t = parseTimeToSeconds(time);
    const start = parseTimeToSeconds(rangeStart);
    const end = parseTimeToSeconds(rangeEnd);

    if (start === end) return false; // invalid range
    if (start < end) {
        return t >= start && t <= end;
    } else {
        // Overnight range
        return t >= start || t <= end;
    }
};

module.exports = isWithinTimeRange;
