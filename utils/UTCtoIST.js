const moment = require('moment-timezone')

const UTCtoIST = (date) => {
  return date ? moment(date).tz('Asia/Kolkata').format('YYYY-MM-DD hh:mm:ss A') : null;
};

module.exports = { UTCtoIST };

