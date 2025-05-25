const secondsToHHMMSS = require("./secondsToTime");

const sumOfAllTimeRange = (ranges) => {
  const toSeconds = (timeStr) => {
    const [h, m, s] = timeStr.split(':').map(Number);
    return h * 3600 + m * 60 + s;
  };

  const totalSeconds = ranges.reduce((sum, range) => {
    const start = toSeconds(range.start);
    const end = toSeconds(range.end);
    return sum + (end - start);
  }, 0);

  return secondsToHHMMSS(totalSeconds);
};

module.exports = sumOfAllTimeRange;