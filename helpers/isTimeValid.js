const isTimeValid = (timeStr) => {
  // Matches HH:MM or HH:MM:SS (24-hour format)
  const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)(:([0-5]\d))?$/;
  return timeRegex.test(timeStr);
}

module.exports = isTimeValid;