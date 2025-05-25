const parseTimeToSeconds = (timeStr) => {
    const [hours, minutes = 0, seconds = 0] = timeStr.split(":").map(Number);
    return hours * 3600 + minutes * 60 + seconds;
};

/**
 * Checks if the time range [innerStart, innerEnd) is fully within the [outerStart, outerEnd) range,
 * accounting for overnight windows (e.g., 22:00:00 - 06:00:00).
 */
const isTimeRangeWithinAnotherRange = (innerStart, innerEnd, outerStart, outerEnd) => {
    const innerStartSec = parseTimeToSeconds(innerStart);
    const innerEndSec = parseTimeToSeconds(innerEnd);
    const outerStartSec = parseTimeToSeconds(outerStart);
    const outerEndSec = parseTimeToSeconds(outerEnd);

    if (outerStartSec === outerEndSec) return false; // invalid outer range

    // Normalize function to test point within range
    const isWithin = (t) => {
        if (outerStartSec < outerEndSec) {
            return t >= outerStartSec && t <= outerEndSec;
        } else {
            // Overnight range
            return t >= outerStartSec || t <= outerEndSec;
        }
    };

    return isWithin(innerStartSec) && isWithin(innerEndSec);
};

module.exports = isTimeRangeWithinAnotherRange;