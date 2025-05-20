const { Shifts } = require('../models');
const isTimeRangeOverlaps = require('./isTimeRangeOverlaps');

const isShiftOverlapping = async (start, end, process_id) => {
    const shifts = await Shifts.findAll({
        where: { process_id }
    });

    shifts.push({
        start: start,
        end: end
    })

    if (isTimeRangeOverlaps(shifts, false)) {
        return true;
    }

    return false;
};

module.exports = isShiftOverlapping;
