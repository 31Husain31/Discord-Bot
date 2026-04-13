const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { tournaments, picks, savePicks } = require('../store');
const { isTournamentManager } = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('update-support')
    .setDescription('Update a user’s support in a tournament')
    .addStringOption(option =>
      option
        .setName('tournament_name')
        .setDescription('Tournament name')
        .setRequired(true)
    )
    .addUserOption(option =>
      option
        .setName('user')
        .setDescription('User whose support should be updated')
        .setRequired(true)
    )
    .addStringOption(option =>
      option
        .setName('participant_name')
        .setDescription('Participant to set support to')
        .setRequired(true)
    ),

  async execute(interaction) {
    if (!isTournamentManager(interaction)) {
      return interaction.reply({
        content: 'You do not have permission to update support.',
        ephemeral: true,
      });
    }

    const tournamentName = interaction.options.getString('tournament_name').trim();
    const user = interaction.options.getUser('user');
    const participantName = interaction.options.getString('participant_name').trim();

    const tournament = Array.from(tournaments.values()).find(
      t => t.name.toLowerCase() === tournamentName.toLowerCase()
    );

    if (!tournament) {
      return interaction.reply({
        content: 'Tournament not found.',
        ephemeral: true,
      });
    }

    const participant = tournament.participants.find(
      p => p.toLowerCase() === participantName.toLowerCase()
    );

    if (!participant) {
      return interaction.reply({
        content: 'Participant not found in this tournament.',
        ephemeral: true,
      });
    }

    picks.set(`${tournament.id}_${user.id}`, {
      userId: user.id,
      username: user.username,
      chosen: participant,
    });

    savePicks();

    const embed = new EmbedBuilder()
      .setTitle('✏️ Support Updated')
      .setDescription(`${user} is now supporting **${participant}** in **${tournament.name}**.`)
      .setColor(0x00d4ff)
      .setFooter({ text: 'Predictify • Support Manager' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};