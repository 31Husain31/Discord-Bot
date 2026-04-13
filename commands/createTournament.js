const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { tournaments, saveTournaments } = require('../store');
const { parseDateTime } = require('../utils/time');
const { isTournamentManager } = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('create-tournament')
    .setDescription('Create a new tournament.')
    .addStringOption(option =>
      option
        .setName('name')
        .setDescription('Tournament name (must be unique)')
        .setRequired(true)
    )
    .addIntegerOption(option =>
      option
        .setName('participants')
        .setDescription('Number of participants')
        .setRequired(true)
    )
    .addStringOption(option =>
      option
        .setName('time_mode')
        .setDescription('Optional: choose Auto or Custom timing')
        .setRequired(false)
        .addChoices(
          { name: 'Auto', value: 'auto' },
          { name: 'Custom', value: 'custom' }
        )
    )
    .addStringOption(option =>
      option
        .setName('start')
        .setDescription('Custom start date/time (YYYY-MM-DD HH:MM)')
        .setRequired(false)
    )
    .addStringOption(option =>
      option
        .setName('end')
        .setDescription('Custom end date/time (YYYY-MM-DD HH:MM)')
        .setRequired(false)
    )
    .addIntegerOption(option =>
      option
        .setName('duration_hours')
        .setDescription('Auto mode duration in hours (default: 24)')
        .setRequired(false)
    ),

  async execute(interaction) {
    if (!isTournamentManager(interaction)) {
      return interaction.reply({
        content: 'You do not have permission to create tournaments.',
        ephemeral: true,
      });
    }

    const name = interaction.options.getString('name').trim();
    const participantCount = interaction.options.getInteger('participants');
    const timeMode = interaction.options.getString('time_mode');
    const start = interaction.options.getString('start');
    const end = interaction.options.getString('end');
    const durationHours = interaction.options.getInteger('duration_hours') ?? 24;

    // Unique name check
    const existing = Array.from(tournaments.values()).find(
      tournament => tournament.name.toLowerCase() === name.toLowerCase()
    );

    if (existing) {
      return interaction.reply({
        content: 'A tournament with that name already exists. Please choose a unique name.',
        ephemeral: true,
      });
    }

    let startDate = null;
    let endDate = null;
    let timeModeLabel = 'None';

    if (!timeMode) {
      startDate = null;
      endDate = null;
      timeModeLabel = 'None';
    } else if (timeMode === 'auto') {
      if (start || end) {
        return interaction.reply({
          content: 'In auto mode, do not manually provide start or end. Use duration_hours if needed.',
          ephemeral: true,
        });
      }

      if (durationHours <= 0) {
        return interaction.reply({
          content: 'duration_hours must be greater than 0.',
          ephemeral: true,
        });
      }

      startDate = new Date();
      endDate = new Date(startDate.getTime() + durationHours * 60 * 60 * 1000);
      timeModeLabel = `Auto (${durationHours}h)`;
    } else if (timeMode === 'custom') {
      if (!start || !end) {
        return interaction.reply({
          content: 'For custom mode, you must provide both start and end times.',
          ephemeral: true,
        });
      }

      startDate = parseDateTime(start);
      endDate = parseDateTime(end);

      if (!startDate || !endDate) {
        return interaction.reply({
          content: 'Invalid date format. Use: YYYY-MM-DD HH:MM',
          ephemeral: true,
        });
      }

      if (endDate <= startDate) {
        return interaction.reply({
          content: 'End time must be after start time.',
          ephemeral: true,
        });
      }

      timeModeLabel = 'Custom';
    }

    const tournamentId = `t-${Date.now()}`;

    tournaments.set(tournamentId, {
    id: tournamentId,
    name,
    participantCount,
    start: startDate,
    end: endDate,
    createdBy: interaction.user.id,
    participants: [],
    timeMode: timeMode || 'none',
    votingClosed: false,
  });

    saveTournaments();

    const embed = new EmbedBuilder()
      .setTitle(`🏆 ${name}`)
      .setDescription('Tournament created successfully.')
      .addFields(
        { name: 'Tournament ID', value: tournamentId, inline: false },
        { name: 'Participants', value: String(participantCount), inline: true },
        { name: 'Time Mode', value: timeModeLabel, inline: true },
        {
          name: 'Start',
          value: startDate ? startDate.toString() : 'Not set',
          inline: false,
        },
        {
          name: 'End',
          value: endDate ? endDate.toString() : 'Not set',
          inline: false,
        }
      )
      .setColor(0x00d4ff)
      .setFooter({ text: 'Predictify • Tournament Setup' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};