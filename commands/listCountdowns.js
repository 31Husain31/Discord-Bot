const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { countdowns } = require('../store');
const { formatCountdownRemaining, getCountdownStatus } = require('../utils/countdown');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('list-countdowns')
    .setDescription('Show all active countdowns'),

  async execute(interaction) {
    if (countdowns.size === 0) {
      return interaction.reply({
        content: 'There are no countdowns yet.',
        ephemeral: true,
      });
    }

    const countdownList = Array.from(countdowns.values())
      .sort((a, b) => {
        const aEnd = a.end ? a.end.getTime() : Number.MAX_SAFE_INTEGER;
        const bEnd = b.end ? b.end.getTime() : Number.MAX_SAFE_INTEGER;
        return aEnd - bEnd;
      });

    const lines = countdownList.map((countdown, index) => {
      const remaining = countdown.end
        ? formatCountdownRemaining(countdown.end.getTime() - Date.now())
        : 'No end time set';

      const status = getCountdownStatus(countdown.end);

      return [
        `**${index + 1}. ${countdown.name}**`,
        `Type: ${countdown.type}`,
        `Status: ${status}`,
        `Remaining: ${remaining}`,
      ].join('\n');
    });

    const embed = new EmbedBuilder()
      .setTitle('📋 Active Countdowns')
      .setDescription(lines.join('\n\n').slice(0, 4000))
      .setColor(0x7c3aed)
      .setFooter({ text: 'Predictify • Countdown List' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};