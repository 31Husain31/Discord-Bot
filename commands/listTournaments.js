const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { tournaments } = require('../store');
const { formatRemaining } = require('../utils/time');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('list-tournaments')
    .setDescription('Show all tournaments and their details'),

  async execute(interaction) {
    if (tournaments.size === 0) {
      return interaction.reply({
        content: 'There are no tournaments yet.',
        ephemeral: true,
      });
    }

    const tournamentList = Array.from(tournaments.values()).sort((a, b) => {
      const aStart = a.start ? a.start.getTime() : Number.MAX_SAFE_INTEGER;
      const bStart = b.start ? b.start.getTime() : Number.MAX_SAFE_INTEGER;
      return aStart - bStart;
    });

    const lines = tournamentList.map((tournament, index) => {
      let status = 'No schedule';
      let remaining = 'Not set';

      if (tournament.end) {
        const msLeft = tournament.end.getTime() - Date.now();
        remaining = formatRemaining(msLeft);

        if (msLeft <= 0) {
          status = 'Finished';
        } else {
          status = 'Ongoing';
        }
      }

      return [
        `**${index + 1}. ${tournament.name}**`,
        `Status: ${status}`,
        `Participants: ${tournament.participants.length}/${tournament.participantCount}`,
        `Start: ${tournament.start ? tournament.start.toString() : 'Not set'}`,
        `End: ${tournament.end ? tournament.end.toString() : 'Not set'}`,
        `Remaining: ${remaining}`,
      ].join('\n');
    });

    const embed = new EmbedBuilder()
      .setTitle('🏆 Tournament List')
      .setDescription(lines.join('\n\n').slice(0, 4000))
      .setColor(0x00d4ff)
      .setFooter({ text: 'Predictify • Tournament Overview' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};