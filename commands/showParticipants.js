const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { tournaments } = require('../store');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('show-participants')
    .setDescription('Show tournament participants')
    .addStringOption(option =>
      option
        .setName('tournament_name')
        .setDescription('Tournament name')
        .setRequired(true)
    ),

  async execute(interaction) {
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

    const participantList =
      tournament.participants.length > 0
        ? tournament.participants.map((p, i) => `${i + 1}. ${p}`).join('\n')
        : 'No participants added yet.';

    const embed = new EmbedBuilder()
      .setTitle(`👥 ${tournament.name} Participants`)
      .setDescription(participantList)
      .setColor(0x7c3aed)
      .setFooter({ text: 'Predictify • Participants' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};