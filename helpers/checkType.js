
const checkType = (toCheck, type) => {
    if (typeof toCheck === type) {
        return true;
    }
    return false;
}

module.exports = checkType;