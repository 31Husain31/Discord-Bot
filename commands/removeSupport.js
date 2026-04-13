const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { tournaments, picks, savePicks } = require('../store');
const { isTournamentManager } = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('remove-support')
    .setDescription('Remove a user’s support from a tournament')
    .addStringOption(option =>
      option
        .setName('tournament_name')
        .setDescription('Tournament name')
        .setRequired(true)
    )
    .addUserOption(option =>
      option
        .setName('user')
        .setDescription('User whose support should be removed')
        .setRequired(true)
    ),

  async execute(interaction) {
    if (!isTournamentManager(interaction)) {
      return interaction.reply({
        content: 'You do not have permission to remove support.',
        ephemeral: true,
      });
    }

    const tournamentName = interaction.options.getString('tournament_name').trim();
    const user = interaction.options.getUser('user');

    const tournament = Array.from(tournaments.values()).find(
      t => t.name.toLowerCase() === tournamentName.toLowerCase()
    );

    if (!tournament) {
      return interaction.reply({
        content: 'Tournament not found.',
        ephemeral: true,
      });
    }

    const key = `${tournament.id}_${user.id}`;
    const saved = picks.get(key);

    if (!saved) {
      return interaction.reply({
        content: 'That user has no support recorded for this tournament.',
        ephemeral: true,
      });
    }

    picks.delete(key);
    savePicks();

    const embed = new EmbedBuilder()
      .setTitle('🗑️ Support Removed')
      .setDescription(`Removed support for ${user} in **${tournament.name}**.`)
      .setColor(0xff4d4d)
      .setFooter({ text: 'Predictify • Support Manager' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};