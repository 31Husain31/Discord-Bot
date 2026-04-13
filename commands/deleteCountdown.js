const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { countdowns, saveCountdowns } = require('../store');
const { isTournamentManager } = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('delete-countdown')
    .setDescription('Delete a countdown by name')
    .addStringOption(option =>
      option
        .setName('countdown_name')
        .setDescription('Countdown name')
        .setRequired(true)
    ),

  async execute(interaction) {
    if (!isTournamentManager(interaction)) {
      return interaction.reply({
        content: 'You do not have permission to delete countdowns.',
        ephemeral: true,
      });
    }

    const countdownName = interaction.options.getString('countdown_name').trim().toLowerCase();
    const countdown = countdowns.get(countdownName);

    if (!countdown) {
      return interaction.reply({
        content: 'Countdown not found.',
        ephemeral: true,
      });
    }

    countdowns.delete(countdownName);
    saveCountdowns();

    const embed = new EmbedBuilder()
      .setTitle('🗑️ Countdown Deleted')
      .setDescription(`Countdown **${countdown.name}** has been removed.`)
      .setColor(0xff4d4d)
      .setFooter({ text: 'Predictify • Countdown Manager' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};