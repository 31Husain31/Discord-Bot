const { tournaments, picks, saveTournaments, savePicks } = require('../store');

function cleanupExpiredTournaments() {
  const now = Date.now();
  let tournamentsChanged = false;
  let picksChanged = false;

  for (const [tournamentId, tournament] of tournaments.entries()) {
    if (!tournament.end) continue;

    const oneHourAfterEnd = tournament.end.getTime() + 60 * 60 * 1000;

    if (now >= oneHourAfterEnd) {
      tournaments.delete(tournamentId);
      tournamentsChanged = true;

      for (const key of picks.keys()) {
        if (key.startsWith(`${tournamentId}_`)) {
          picks.delete(key);
          picksChanged = true;
        }
      }
    }
  }

  if (tournamentsChanged) saveTournaments();
  if (picksChanged) savePicks();

  if (tournamentsChanged) {
    console.log('Expired tournaments cleaned up.');
  }
}

module.exports = {
  cleanupExpiredTournaments,
};