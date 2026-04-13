const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { tournaments, picks } = require('../store');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('show-support')
    .setDescription('Show who supported which participant in a tournament')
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

    const supportMap = {};
    for (const participant of tournament.participants) {
      supportMap[participant] = [];
    }

    for (const [key, value] of picks.entries()) {
      if (!key.startsWith(`${tournament.id}_`)) continue;
      if (!supportMap[value.chosen]) supportMap[value.chosen] = [];
      supportMap[value.chosen].push(value.username);
    }

    const fields = tournament.participants.map(participant => {
      const supporters = supportMap[participant] || [];
      return {
        name: `${participant} — ${supporters.length} supporter(s)`,
        value: supporters.length ? supporters.join(', ') : 'No supporters yet',
        inline: false,
      };
    });

    const embed = new EmbedBuilder()
      .setTitle(`📊 ${tournament.name} Support Board`)
      .setColor(0x00d4ff)
      .addFields(fields)
      .setFooter({ text: 'Predictify • Support Overview' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};