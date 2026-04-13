const { PermissionFlagsBits } = require('discord.js');
const { managerRoles } = require('../store');

function isOwnerOrAdmin(interaction) {
  if (!interaction.inGuild() || !interaction.member) return false;

  if (interaction.guild && interaction.user.id === interaction.guild.ownerId) {
    return true;
  }

  if (interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
    return true;
  }

  return false;
}

function isTournamentManager(interaction) {
  if (!interaction.inGuild() || !interaction.member) return false;

  if (isOwnerOrAdmin(interaction)) {
    return true;
  }

  const memberRoleIds = interaction.member.roles?.cache?.map(role => role.id) || [];
  return memberRoleIds.some(roleId => managerRoles.has(roleId));
}

module.exports = {
  isOwnerOrAdmin,
  isTournamentManager,
};