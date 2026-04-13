const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { countdowns } = require('../store');
const { formatCountdownRemaining, getCountdownStatus } = require('../utils/countdown');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('show-countdown')
    .setDescription('Show a countdown by name')
    .addStringOption(option =>
      option
        .setName('countdown_name')
        .setDescription('Countdown name')
        .setRequired(true)
    ),

  async execute(interaction) {
    const countdownName = interaction.options.getString('countdown_name').trim().toLowerCase();
    const countdown = countdowns.get(countdownName);

    if (!countdown) {
      return interaction.reply({
        content: 'Countdown not found.',
        ephemeral: true,
      });
    }

    const remaining = countdown.end ? countdown.end.getTime() - Date.now() : null;
    const remainingText = countdown.end ? formatCountdownRemaining(remaining) : 'No end time set';

    const embed = new EmbedBuilder()
      .setTitle(`⏳ ${countdown.name}`)
      .setColor(0x00d4ff)
      .addFields(
        { name: 'Type', value: countdown.type, inline: true },
        { name: 'Status', value: getCountdownStatus(countdown.end), inline: true },
        { name: 'Remaining', value: remainingText, inline: false },
        { name: 'Start', value: countdown.start ? countdown.start.toString() : 'Not set', inline: false },
        { name: 'End', value: countdown.end ? countdown.end.toString() : 'Not set', inline: false }
      )
      .setFooter({ text: 'Predictify • Countdown Viewer' })
      .setTimestamp();

    if (countdown.tournamentName) {
      embed.addFields({
        name: 'Tournament',
        value: countdown.tournamentName,
        inline: false,
      });
    }

    await interaction.reply({ embeds: [embed] });
  },
};