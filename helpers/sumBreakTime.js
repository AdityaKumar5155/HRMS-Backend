const secondsToHHMMSS = require("./secondsToTime");

const sumBreakTime = (events, breakType) => {
  const startType = `${breakType}_START`;
  const endType = `${breakType}_END`;

  let total = 0;
  let startTime = null;
  let unclosedStart = false;
  events.forEach(event => {
    if (event.event_type === startType) {
      startTime = new Date(event.createdAt);
      unclosedStart = true;
    } else if (event.event_type === endType && startTime) {
      const endTime = new Date(event.createdAt);
      total += endTime - startTime;
      startTime = null;
      unclosedStart = false;
    }
  });

  if (unclosedStart){
    const endTime = new Date();
    total += endTime - startTime;
  }

  const seconds = parseInt(total/1000)

  return secondsToHHMMSS(seconds);
};

module.exports = sumBreakTime;