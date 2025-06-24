const totalJoinedDays = (dateOfJoiningStr) => {
  const dateOfJoining = new Date(dateOfJoiningStr);
  const currentDate = new Date();
  
  let workingDays = 0;
  let tempDate = new Date(dateOfJoining);

  // Loop from date of joining to current date
  while (tempDate <= currentDate) {
    const day = tempDate.getDay();
    // Monday to Friday are working days (1 to 5)
    if (day >= 1 && day <= 5) {
      workingDays++;
    }
    // Move to the next day
    tempDate.setDate(tempDate.getDate() + 1);
  }

  return workingDays;
}

module.exports = totalJoinedDays;