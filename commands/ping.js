const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Check if Predictify is online.'),

  async execute(interaction) {
    await interaction.reply({
      content: 'Predictify is online ✅',
      ephemeral: true,
    });
  },
};