const secondsToHHMMSS = (seconds) => {
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  const pad = (n) => n.toString().padStart(2, '0');

  return `${pad(hours)}:${pad(mins)}:${pad(secs)}`;
};

module.exports = secondsToHHMMSS
