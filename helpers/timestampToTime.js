const timestampToTime = (timestamp) => {
  const date = new Date(timestamp);
  return date.toISOString().split('T')[1].split('.')[0]; // "HH:MM:SS"
};


module.exports = timestampToTime;