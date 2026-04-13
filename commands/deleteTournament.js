const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { tournaments, picks, saveTournaments, savePicks } = require('../store');
const { isTournamentManager } = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('delete-tournament')
    .setDescription('Delete a tournament and all support data')
    .addStringOption(option =>
      option
        .setName('tournament_name')
        .setDescription('Tournament name')
        .setRequired(true)
    ),

  async execute(interaction) {
    if (!isTournamentManager(interaction)) {
      return interaction.reply({
        content: 'You do not have permission to delete tournaments.',
        ephemeral: true,
      });
    }

    const tournamentName = interaction.options.getString('tournament_name').trim();

    const tournament = Array.from(tournaments.values()).find(
      t => t.name.toLowerCase() === tournamentName.toLowerCase()
    );

    if (!tournament) {
      return interaction.reply({
        content: 'Tournament not found.',
        ephemeral: true,
      });
    }

    tournaments.delete(tournament.id);

    for (const key of picks.keys()) {
      if (key.startsWith(`${tournament.id}_`)) {
        picks.delete(key);
      }
    }

    saveTournaments();
    savePicks();

    const embed = new EmbedBuilder()
      .setTitle('🗑️ Tournament Deleted')
      .setDescription(`Tournament **${tournament.name}** and all related support data have been removed.`)
      .setColor(0xff4d4d)
      .setFooter({ text: 'Predictify' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};