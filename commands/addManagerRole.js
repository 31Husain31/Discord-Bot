const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { managerRoles, saveManagerRoles } = require('../store');
const { isOwnerOrAdmin } = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('add-manager-role')
    .setDescription('Allow a role to manage tournaments')
    .addRoleOption(option =>
      option
        .setName('role')
        .setDescription('Role to allow')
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

    if (managerRoles.has(role.id)) {
      return interaction.reply({
        content: 'That role is already a tournament manager role.',
        ephemeral: true,
      });
    }

    managerRoles.add(role.id);
    saveManagerRoles();

    const embed = new EmbedBuilder()
      .setTitle('✅ Manager Role Added')
      .setDescription(`${role} can now manage tournaments.`)
      .setColor(0x00d4ff)
      .setFooter({ text: 'Predictify • Role Permissions' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};