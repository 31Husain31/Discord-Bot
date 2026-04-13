const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { parseDateTime, formatRemaining } = require('../utils/time');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('countdown')
    .setDescription('Show countdown to a date/time.')
    .addStringOption(option =>
      option.setName('title').setDescription('Countdown title').setRequired(true)
    )
    .addStringOption(option =>
      option
        .setName('datetime')
        .setDescription('Date/time in format YYYY-MM-DD HH:MM')
        .setRequired(true)
    ),

  async execute(interaction) {
    const title = interaction.options.getString('title');
    const datetime = interaction.options.getString('datetime');

    const targetDate = parseDateTime(datetime);
    if (!targetDate) {
      return interaction.reply({
        content: 'Invalid date format. Use: YYYY-MM-DD HH:MM',
        ephemeral: true,
      });
    }

    const remaining = targetDate.getTime() - Date.now();

    const embed = new EmbedBuilder()
      .setTitle(`⏳ ${title}`)
      .setDescription(`**Time remaining:** ${formatRemaining(remaining)}`)
      .setColor(0x7c3aed)
      .setFooter({ text: 'Predictify' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};