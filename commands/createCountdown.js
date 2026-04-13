const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { countdowns, tournaments, saveCountdowns } = require('../store');
const { parseDateTime } = require('../utils/time');
const { addDuration } = require('../utils/countdown');
const { isTournamentManager } = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('create-countdown')
    .setDescription('Create a general or tournament countdown')
    .addStringOption(option =>
      option
        .setName('type')
        .setDescription('Choose countdown type')
        .setRequired(true)
        .addChoices(
          { name: 'General', value: 'general' },
          { name: 'Tournament', value: 'tournament' }
        )
    )
    .addStringOption(option =>
      option
        .setName('countdown_name')
        .setDescription('Unique countdown name')
        .setRequired(true)
    )
    .addStringOption(option =>
      option
        .setName('time_mode')
        .setDescription('For general countdowns: auto or custom')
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
        .setName('duration_value')
        .setDescription('For auto general countdowns: duration number')
        .setRequired(false)
    )
    .addStringOption(option =>
      option
        .setName('duration_unit')
        .setDescription('For auto general countdowns: duration unit')
        .setRequired(false)
        .addChoices(
          { name: 'Minutes', value: 'minutes' },
          { name: 'Hours', value: 'hours' },
          { name: 'Days', value: 'days' },
          { name: 'Weeks', value: 'weeks' },
          { name: 'Months', value: 'months' }
        )
    )
    .addStringOption(option =>
      option
        .setName('tournament_name')
        .setDescription('Tournament name (for tournament countdowns)')
        .setRequired(false)
    ),

  async execute(interaction) {
    if (!isTournamentManager(interaction)) {
      return interaction.reply({
        content: 'You do not have permission to create countdowns.',
        ephemeral: true,
      });
    }

    const type = interaction.options.getString('type');
    const countdownName = interaction.options.getString('countdown_name').trim();
    const timeMode = interaction.options.getString('time_mode');
    const start = interaction.options.getString('start');
    const end = interaction.options.getString('end');
    const durationValue = interaction.options.getInteger('duration_value');
    const durationUnit = interaction.options.getString('duration_unit');
    const tournamentName = interaction.options.getString('tournament_name');

    const countdownKey = countdownName.toLowerCase();

    if (countdowns.has(countdownKey)) {
      return interaction.reply({
        content: 'A countdown with that name already exists.',
        ephemeral: true,
      });
    }

    let startDate = null;
    let endDate = null;
    let linkedTournamentName = null;
    let modeLabel = 'None';

    if (type === 'general') {
      if (!timeMode) {
        return interaction.reply({
          content: 'For a general countdown, you must choose a time_mode: Auto or Custom.',
          ephemeral: true,
        });
      }

      if (timeMode === 'custom') {
        if (!start || !end) {
          return interaction.reply({
            content: 'For custom general countdowns, both start and end are required.',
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

        modeLabel = 'Custom';
      }

      if (timeMode === 'auto') {
        if (!durationValue || !durationUnit) {
          return interaction.reply({
            content: 'For auto general countdowns, duration_value and duration_unit are required.',
            ephemeral: true,
          });
        }

        if (durationValue <= 0) {
          return interaction.reply({
            content: 'duration_value must be greater than 0.',
            ephemeral: true,
          });
        }

        startDate = new Date();
        endDate = addDuration(startDate, durationValue, durationUnit);

        if (!endDate) {
          return interaction.reply({
            content: 'Invalid duration unit.',
            ephemeral: true,
          });
        }

        modeLabel = `Auto (${durationValue} ${durationUnit})`;
      }
    }

    if (type === 'tournament') {
      if (!tournamentName) {
        return interaction.reply({
          content: 'For a tournament countdown, tournament_name is required.',
          ephemeral: true,
        });
      }

      const tournament = Array.from(tournaments.values()).find(
        t => t.name.toLowerCase() === tournamentName.trim().toLowerCase()
      );

      if (!tournament) {
        return interaction.reply({
          content: 'Tournament not found.',
          ephemeral: true,
        });
      }

      if (!tournament.end) {
        return interaction.reply({
          content: 'That tournament does not have an end time set.',
          ephemeral: true,
        });
      }

      startDate = tournament.start || new Date();
      endDate = tournament.end;
      linkedTournamentName = tournament.name;
      modeLabel = 'Tournament-linked';
    }

    countdowns.set(countdownKey, {
      name: countdownName,
      type,
      timeMode: timeMode || null,
      start: startDate,
      end: endDate,
      tournamentName: linkedTournamentName,
      createdBy: interaction.user.id,
      createdAt: new Date(),
    });

    saveCountdowns();

    const embed = new EmbedBuilder()
      .setTitle(`⏳ Countdown Created: ${countdownName}`)
      .setColor(0x7c3aed)
      .addFields(
        { name: 'Type', value: type, inline: true },
        { name: 'Mode', value: modeLabel, inline: true },
        { name: 'Start', value: startDate ? startDate.toString() : 'Not set', inline: false },
        { name: 'End', value: endDate ? endDate.toString() : 'Not set', inline: false }
      )
      .setFooter({ text: 'Predictify • Countdown Manager' })
      .setTimestamp();

    if (linkedTournamentName) {
      embed.addFields({ name: 'Tournament', value: linkedTournamentName, inline: false });
    }

    await interaction.reply({ embeds: [embed] });
  },
};