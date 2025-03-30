const moment = require('moment-timezone')

const dateParser = (formattedDate) => {
    return moment(formattedDate, "DD:MM:YYYY hh:mm:ss A").toDate();
};

module.exports = {
    dateParser
};

