const isNotPastISTDate = (dateStr) => {
  if (!dateStr) return false;

  const inputDate = new Date(dateStr);
  if (isNaN(inputDate)) return false; // Invalid date

  // Get current IST date
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const istNow = new Date(utc + 5.5 * 60 * 60 * 1000);

  // Normalize both to midnight
  inputDate.setHours(0, 0, 0, 0);
  istNow.setHours(0, 0, 0, 0);

  return inputDate >= istNow;
};

module.exports = isNotPastISTDate;
