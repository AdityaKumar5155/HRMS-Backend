// TESTED

const getCurrentISTTimestamp = () => {
    const date = new Date();

    // IST offset in minutes = 330
    const istOffset = 330 * 60 * 1000;
    const istDate = new Date(date.getTime() + istOffset);

    return istDate.toISOString();
}

module.exports = getCurrentISTTimestamp;
