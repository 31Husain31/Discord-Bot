const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { managerRoles, saveManagerRoles } = require('../store');
const { isOwnerOrAdmin } = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('remove-manager-role')
    .setDescription('Remove a role from tournament managers')
    .addRoleOption(option =>
      option
        .setName('role')
        .setDescription('Role to remove')
        .setRequired(true)
    ),

  async execute(interaction) {
    if (!isOwnerOrAdmin(interaction)) {
      return interaction.reply({
        content: 'Only the server owner or admins can manage manager roles.',
        ephemeral: true,
      });
    }

    const role = interaction.options.getRole('role');

    if (!managerRoles.has(role.id)) {
      return interaction.reply({
        content: 'That role is not currently a tournament manager role.',
        ephemeral: true,
      });
    }

    managerRoles.delete(role.id);
    saveManagerRoles();

    const embed = new EmbedBuilder()
      .setTitle('🗑️ Manager Role Removed')
      .setDescription(`${role} can no longer manage tournaments.`)
      .setColor(0xff4d4d)
      .setFooter({ text: 'Predictify • Role Permissions' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};