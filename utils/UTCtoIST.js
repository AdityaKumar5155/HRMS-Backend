const moment = require('moment-timezone')

const UTCtoIST = (date) => {
  return date ? moment(date).tz('UTC').format('YYYY-MM-DD hh:mm:ss A') : null;
};

module.exports = { UTCtoIST };

