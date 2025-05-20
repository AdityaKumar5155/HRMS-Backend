const hasDuplicates = (arr) => {
    const seen = new Set();
    const duplicates = new Set();

    for (const value of arr) {
        if (seen.has(value)) {
            duplicates.add(value);
        } else {
            seen.add(value);
        }
    }
    const result = Array.from(duplicates);
    if (result.length) return true;
    return false;
}

module.exports = hasDuplicates;