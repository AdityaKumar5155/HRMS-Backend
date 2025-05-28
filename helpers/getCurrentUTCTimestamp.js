// TESTED

const getCurrentUTCTimestamp = () => {
    const date = new Date();
    return date.toISOString();
}

module.exports = getCurrentUTCTimestamp;

