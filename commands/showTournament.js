const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { tournaments } = require('../store');
const { isTournamentManager } = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('show-tournament')
    .setDescription('Show tournament details')
    .addStringOption(option =>
      option
        .setName('tournament_name')
        .setDescription('Tournament name')
        .setRequired(true)
    ),

  async execute(interaction) {
    if (!isTournamentManager(interaction)) {
      return interaction.reply({
        content: 'You do not have permission to view tournament manager details.',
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

    const participants =
      tournament.participants.length > 0
        ? tournament.participants.join(', ')
        : 'No participants added yet';

    const embed = new EmbedBuilder()
      .setTitle(`🏆 ${tournament.name}`)
      .setColor(0x7c3aed)
      .addFields(
        { name: 'Tournament ID', value: tournament.id, inline: false },
        { name: 'Participant Count', value: String(tournament.participantCount), inline: true },
        { name: 'Time Mode', value: tournament.timeMode || 'none', inline: true },
        { name: 'Start', value: tournament.start ? tournament.start.toString() : 'Not set', inline: false },
        { name: 'End', value: tournament.end ? tournament.end.toString() : 'Not set', inline: false },
        { name: 'Participants', value: participants, inline: false }
      )
      .setFooter({ text: 'Predictify • Tournament Details' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};