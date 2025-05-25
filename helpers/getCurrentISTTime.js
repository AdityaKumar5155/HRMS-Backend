const getCurrentISTTime = () => {
  const options = {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  };

  const formatter = new Intl.DateTimeFormat('en-GB', options);
  return formatter.format(new Date()); // returns HH:MM:SS
}

module.exports = getCurrentISTTime;
