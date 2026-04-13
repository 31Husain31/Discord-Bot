const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { tournaments, picks, saveTournaments, savePicks } = require('../store');
const { isTournamentManager } = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('edit-participants')
    .setDescription('Add, remove, or rename participants in a tournament')
    .addStringOption(option =>
      option
        .setName('tournament_name')
        .setDescription('Tournament name')
        .setRequired(true)
    )
    .addStringOption(option =>
      option
        .setName('action')
        .setDescription('Choose action')
        .setRequired(true)
        .addChoices(
          { name: 'Add', value: 'add' },
          { name: 'Remove', value: 'remove' },
          { name: 'Rename', value: 'rename' }
        )
    )
    .addStringOption(option =>
      option
        .setName('participant_name')
        .setDescription('Participant name(s). Use commas for add/remove')
        .setRequired(true)
    )
    .addStringOption(option =>
      option
        .setName('new_name')
        .setDescription('New name (only for rename)')
        .setRequired(false)
    ),

  async execute(interaction) {
    if (!isTournamentManager(interaction)) {
      return interaction.reply({
        content: 'You do not have permission to edit participants.',
        ephemeral: true,
      });
    }

    const tournamentName = interaction.options.getString('tournament_name').trim();
    const action = interaction.options.getString('action');
    const participantInput = interaction.options.getString('participant_name').trim();
    const newName = interaction.options.getString('new_name')?.trim();

    const tournament = Array.from(tournaments.values()).find(
      t => t.name.toLowerCase() === tournamentName.toLowerCase()
    );

    if (!tournament) {
      return interaction.reply({
        content: 'Tournament not found.',
        ephemeral: true,
      });
    }

    let actionMessage = '';

    // ADD
    if (action === 'add') {
        const namesToAdd = participantInput
        .split(',')
        .map(name => name.trim())
        .filter(Boolean);

        if (namesToAdd.length === 0) {
            return interaction.reply({
            content: 'Please provide at least one valid participant name.',
            ephemeral: true,
            });
        }

        const currentCount = tournament.participants.length;
        const maxCount = tournament.participantCount;

        // Remove duplicates from input and existing participants
        const uniqueNamesToAdd = [];
        const skipped = [];

        for (const name of namesToAdd) {
            const alreadyExists =
            tournament.participants.some(p => p.toLowerCase() === name.toLowerCase()) ||
            uniqueNamesToAdd.some(p => p.toLowerCase() === name.toLowerCase());

            if (alreadyExists) {
            skipped.push(name);
            } else {
            uniqueNamesToAdd.push(name);
            }
        }

        const availableSlots = maxCount - currentCount;

        if (availableSlots <= 0) {
            return interaction.reply({
            content: `This tournament is already full. Maximum participants allowed: ${maxCount}.`,
            ephemeral: true,
            });
        }

        const toActuallyAdd = uniqueNamesToAdd.slice(0, availableSlots);
        const overflow = uniqueNamesToAdd.slice(availableSlots);

        tournament.participants.push(...toActuallyAdd);

        actionMessage = `Added **${toActuallyAdd.join(', ')}** to **${tournament.name}**.`;

        if (skipped.length > 0) {
            actionMessage += `\nSkipped existing: **${skipped.join(', ')}**.`;
        }

        if (overflow.length > 0) {
            actionMessage += `\nCould not add: **${overflow.join(', ')}** because the tournament limit is **${maxCount}** participants.`;
        }
    }

    // REMOVE
    if (action === 'remove') {
      const namesToRemove = participantInput
        .split(',')
        .map(name => name.trim())
        .filter(Boolean);

      if (namesToRemove.length === 0) {
        return interaction.reply({
          content: 'Please provide at least one valid participant name.',
          ephemeral: true,
        });
      }

      const removed = [];
      const notFound = [];

      for (const name of namesToRemove) {
        const exists = tournament.participants.some(
          p => p.toLowerCase() === name.toLowerCase()
        );

        if (!exists) {
          notFound.push(name);
          continue;
        }

        tournament.participants = tournament.participants.filter(
          p => p.toLowerCase() !== name.toLowerCase()
        );

        // remove support linked only to removed participant(s)
        for (const [key, value] of picks.entries()) {
          if (
            key.startsWith(`${tournament.id}_`) &&
            value.chosen.toLowerCase() === name.toLowerCase()
          ) {
            picks.delete(key);
          }
        }

        removed.push(name);
      }

      savePicks();

      if (removed.length === 0) {
        return interaction.reply({
          content: `No participants were removed. Not found: ${notFound.join(', ')}`,
          ephemeral: true,
        });
      }

      actionMessage = `Removed **${removed.join(', ')}** from **${tournament.name}**.`;
      if (notFound.length > 0) {
        actionMessage += `\nNot found: **${notFound.join(', ')}**.`;
      }
    }

    // RENAME
    if (action === 'rename') {
      const participantName = participantInput;

      if (!newName) {
        return interaction.reply({
          content: 'You must provide new_name for rename.',
          ephemeral: true,
        });
      }

      const index = tournament.participants.findIndex(
        p => p.toLowerCase() === participantName.toLowerCase()
      );

      if (index === -1) {
        return interaction.reply({
          content: 'Participant not found.',
          ephemeral: true,
        });
      }

      const duplicate = tournament.participants.some(
        p => p.toLowerCase() === newName.toLowerCase()
      );

      if (duplicate) {
        return interaction.reply({
          content: 'A participant with that new name already exists.',
          ephemeral: true,
        });
      }

      tournament.participants[index] = newName;

      for (const [key, value] of picks.entries()) {
        if (
          key.startsWith(`${tournament.id}_`) &&
          value.chosen.toLowerCase() === participantName.toLowerCase()
        ) {
          picks.set(key, {
            ...value,
            chosen: newName,
          });
        }
      }

      savePicks();
      actionMessage = `Renamed **${participantName}** to **${newName}** in **${tournament.name}**.`;
    }

    saveTournaments();

    const participantList =
      tournament.participants.length > 0
        ? tournament.participants.map((p, i) => `${i + 1}. ${p}`).join('\n')
        : 'No participants remaining.';

    const embed = new EmbedBuilder()
      .setTitle(`👥 ${tournament.name} Participants Updated`)
      .setDescription(actionMessage)
      .addFields(
        {
          name: 'Total Participants',
          value: String(tournament.participants.length),
          inline: true
        },
        {
          name: 'Participant List',
          value: participantList,
          inline: false
        }
      )
      .setColor(0x00d4ff)
      .setFooter({ text: 'Predictify • Participant Manager' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};