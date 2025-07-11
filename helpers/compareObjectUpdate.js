const compareObjectUpdate = (oldObj, newObj) => {
  const changed = new Set([...Object.keys(oldObj), ...Object.keys(newObj)]);
  const result = {};

  for (const key of changed) {
    const oldVal = oldObj[key];
    const newVal = newObj[key];

    if (oldVal !== newVal) {
      result[key] = {
        old: oldVal === undefined ? null : oldVal,
        new: newVal === undefined ? null : newVal
      };
    }
  }

  return result;
}

module.exports = compareObjectUpdate
