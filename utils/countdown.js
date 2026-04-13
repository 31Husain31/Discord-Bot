function addDuration(startDate, value, unit) {
  const date = new Date(startDate);

  switch (unit) {
    case 'minutes':
      date.setMinutes(date.getMinutes() + value);
      break;
    case 'hours':
      date.setHours(date.getHours() + value);
      break;
    case 'days':
      date.setDate(date.getDate() + value);
      break;
    case 'weeks':
      date.setDate(date.getDate() + value * 7);
      break;
    case 'months':
      date.setMonth(date.getMonth() + value);
      break;
    default:
      return null;
  }

  return date;
}

function formatCountdownRemaining(ms) {
  if (ms <= 0) return 'Finished';

  const totalSeconds = Math.floor(ms / 1000);

  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return `${days}d ${hours}h ${minutes}m ${seconds}s`;
}

function getCountdownStatus(endDate) {
  if (!endDate) return 'No end time set';
  return endDate.getTime() <= Date.now() ? 'Finished' : 'Active';
}

module.exports = {
  addDuration,
  formatCountdownRemaining,
  getCountdownStatus,
};