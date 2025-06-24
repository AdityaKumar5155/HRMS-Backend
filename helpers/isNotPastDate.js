const isNotPastDate = (dateStr) => {
  const inputDate = new Date(dateStr);
  const today = new Date();

  // Normalize both dates to remove time components
  inputDate.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  return inputDate >= today;
};

module.exports = isNotPastDate;