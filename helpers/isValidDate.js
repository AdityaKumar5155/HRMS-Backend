const isValidDate = (dateStr) => {
  const regex = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
  if (!regex.test(dateStr)) return false;

  const date = new Date(dateStr);
  const [year, month, day] = dateStr.split('-').map(Number);

  // Ensure parsed date components match input (to catch invalid dates like 2024-02-30)
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() + 1 === month &&
    date.getUTCDate() === day
  );
};

module.exports = isValidDate;
