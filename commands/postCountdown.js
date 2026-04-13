const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('post-countdown')
    .setDescription('Reserved for future live-posted countdown messages'),

  async execute(interaction) {
    await interaction.reply({
      content:
        'This feature is planned for a future update. It will later allow posting a countdown message that updates automatically in a channel.',
      ephemeral: true,
    });
  },
};

/*
  FUTURE SUMMARY:
  This command will eventually:
  - post a countdown message into a chosen channel
  - keep updating that message automatically
  - act like a live countdown display for tournaments or general countdowns

  Not implemented yet to keep the bot stable and simple for now.
*/