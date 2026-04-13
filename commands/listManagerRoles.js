const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { managerRoles } = require('../store');
const { isOwnerOrAdmin } = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('list-manager-roles')
    .setDescription('Show all roles allowed to manage tournaments'),

  async execute(interaction) {
    if (!isOwnerOrAdmin(interaction)) {
      return interaction.reply({
        content: 'Only the server owner or admins can view manager roles.',
        ephemeral: true,
      });
    }

    const roles = Array.from(managerRoles);

    const description = roles.length
      ? roles.map(roleId => `<@&${roleId}>`).join('\n')
      : 'No custom manager roles have been added yet.';

    const embed = new EmbedBuilder()
      .setTitle('📋 Tournament Manager Roles')
      .setDescription(description)
      .setColor(0x7c3aed)
      .setFooter({ text: 'Predictify • Role Permissions' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};