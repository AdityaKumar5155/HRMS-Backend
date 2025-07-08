const addDaysToDate = (dateStr, days) => {
  const date = new Date(dateStr);
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
};

module.exports = {
    addDaysToDate
}
