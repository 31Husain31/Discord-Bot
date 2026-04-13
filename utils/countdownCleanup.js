const { countdowns, saveCountdowns } = require('../store');

function cleanupExpiredCountdowns() {
  const now = Date.now();
  let changed = false;

  for (const [key, countdown] of countdowns.entries()) {
    if (!countdown.end) continue;

    const oneHourAfterEnd = countdown.end.getTime() + 60 * 60 * 1000;

    if (now >= oneHourAfterEnd) {
      countdowns.delete(key);
      changed = true;
    }
  }

  if (changed) {
    saveCountdowns();
    console.log('Expired countdowns cleaned up.');
  }
}

module.exports = {
  cleanupExpiredCountdowns,
};