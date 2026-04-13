const fs = require('fs');
const path = require('path');

const tournamentsPath = path.join(__dirname, 'data', 'tournaments.json');
const picksPath = path.join(__dirname, 'data', 'picks.json');
const managerRolesPath = path.join(__dirname, 'data', 'managerRoles.json');
const countdownsPath = path.join(__dirname, 'data', 'countdowns.json');

const tournaments = new Map();
const picks = new Map();
const managerRoles = new Set();
const countdowns = new Map();

function ensureFileExists(filePath) {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, '[]', 'utf8');
  }
}

function loadData() {
  ensureFileExists(tournamentsPath);
  ensureFileExists(picksPath);
  ensureFileExists(managerRolesPath);
  ensureFileExists(countdownsPath);

  const tournamentsRaw = JSON.parse(fs.readFileSync(tournamentsPath, 'utf8'));
  const picksRaw = JSON.parse(fs.readFileSync(picksPath, 'utf8'));
  const managerRolesRaw = JSON.parse(fs.readFileSync(managerRolesPath, 'utf8'));
  const countdownsRaw = JSON.parse(fs.readFileSync(countdownsPath, 'utf8'));

  tournaments.clear();
  picks.clear();
  managerRoles.clear();
  countdowns.clear();

  for (const tournament of tournamentsRaw) {
    tournaments.set(tournament.id, {
      ...tournament,
      start: tournament.start ? new Date(tournament.start) : null,
      end: tournament.end ? new Date(tournament.end) : null,
    });
  }

  for (const pick of picksRaw) {
    picks.set(pick.key, {
      userId: pick.userId,
      username: pick.username,
      chosen: pick.chosen,
    });
  }

  for (const roleId of managerRolesRaw) {
    managerRoles.add(roleId);
  }

  for (const countdown of countdownsRaw) {
    countdowns.set(countdown.name.toLowerCase(), {
      ...countdown,
      start: countdown.start ? new Date(countdown.start) : null,
      end: countdown.end ? new Date(countdown.end) : null,
    });
  }
}

function saveTournaments() {
  fs.writeFileSync(
    tournamentsPath,
    JSON.stringify(Array.from(tournaments.values()), null, 2),
    'utf8'
  );
}

function savePicks() {
  const pickArray = Array.from(picks.entries()).map(([key, value]) => ({
    key,
    userId: value.userId,
    username: value.username,
    chosen: value.chosen,
  }));

  fs.writeFileSync(picksPath, JSON.stringify(pickArray, null, 2), 'utf8');
}

function saveManagerRoles() {
  fs.writeFileSync(
    managerRolesPath,
    JSON.stringify(Array.from(managerRoles), null, 2),
    'utf8'
  );
}

function saveCountdowns() {
  fs.writeFileSync(
    countdownsPath,
    JSON.stringify(Array.from(countdowns.values()), null, 2),
    'utf8'
  );
}

module.exports = {
  tournaments,
  picks,
  managerRoles,
  countdowns,
  loadData,
  saveTournaments,
  savePicks,
  saveManagerRoles,
  saveCountdowns,
};