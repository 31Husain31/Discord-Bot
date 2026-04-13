const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { tournaments, picks } = require('../store');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('my-support')
    .setDescription('Show who you supported in a tournament')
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

    const saved = picks.get(`${tournament.id}_${interaction.user.id}`);

    if (!saved) {
      return interaction.reply({
        content: 'You have not supported anyone in this tournament yet.',
        ephemeral: true,
      });
    }

    const embed = new EmbedBuilder()
      .setTitle('🙋 Your Support')
      .setDescription(`You are supporting **${saved.chosen}** in **${tournament.name}**.`)
      .setColor(0x7c3aed)
      .setFooter({ text: 'Predictify' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};