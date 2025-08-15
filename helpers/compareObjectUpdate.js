const compareObjectUpdate = (oldObj, newObj) => {
  const allKeys = Object.keys(newObj); // only keys from newObj
  const result = {};

  for (const key of allKeys) {
    const oldVal = oldObj[key];
    const newVal = newObj[key];

    // Skip if both are undefined
    if (oldVal === undefined && newVal === undefined) {
      continue;
    }

    // Check if value actually changed
    if (oldVal !== newVal) {
      result[key] = {
        old: oldVal === undefined ? null : oldVal,
        new: newVal === undefined ? null : newVal
      };
    }
  }

  return result;
};

module.exports = compareObjectUpdate;
