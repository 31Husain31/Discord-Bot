const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require('discord.js');
const { tournaments, picks, saveTournaments } = require('../store');
const { isTournamentManager } = require('../utils/permissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('voting')
    .setDescription('Open, close, or summarize voting for a tournament')
    .addStringOption(option =>
      option
        .setName('action')
        .setDescription('Choose voting action')
        .setRequired(true)
        .addChoices(
          { name: 'Open Voting', value: 'open' },
          { name: 'Close Voting', value: 'close' },
          { name: 'Voting Summary', value: 'summary' }
        )
    )
    .addStringOption(option =>
      option
        .setName('tournament_name')
        .setDescription('Tournament name')
        .setRequired(true)
    ),

  async execute(interaction) {
    const action = interaction.options.getString('action');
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

    // =========================
    // OPEN VOTING
    // =========================
    if (action === 'open') {
      if (tournament.votingClosed) {
        return interaction.reply({
          content: `Voting for **${tournament.name}** is closed. Reopen it manually in code if you want that behavior later.`,
          ephemeral: true,
        });
      }

      if (!tournament.participants || tournament.participants.length === 0) {
        return interaction.reply({
          content: 'This tournament has no participants yet.',
          ephemeral: true,
        });
      }

      const buttons = tournament.participants.map((name, index) =>
        new ButtonBuilder()
          .setCustomId(`pick_${tournament.id}_${index}`)
          .setLabel(name)
          .setStyle(ButtonStyle.Primary)
      );

      const rows = [];
      for (let i = 0; i < buttons.length; i += 5) {
        rows.push(
          new ActionRowBuilder().addComponents(buttons.slice(i, i + 5))
        );
      }

      const embed = new EmbedBuilder()
        .setTitle(`🗳️ Voting Open • ${tournament.name}`)
        .setDescription(
          'Choose the participant you want to support.\n**Once confirmed, your support cannot be changed by you.**'
        )
        .addFields(
          { name: 'Participants', value: String(tournament.participants.length), inline: true },
          { name: 'Voting Status', value: 'Open', inline: true }
        )
        .setColor(0x7c3aed)
        .setFooter({ text: 'Predictify • Voting' })
        .setTimestamp();

      return interaction.reply({
        embeds: [embed],
        components: rows,
      });
    }

    // =========================
    // CLOSE VOTING
    // =========================
    if (action === 'close') {
      if (!isTournamentManager(interaction)) {
        return interaction.reply({
          content: 'You do not have permission to close voting.',
          ephemeral: true,
        });
      }

      tournament.votingClosed = true;
      saveTournaments();

      const summary = buildVoteSummary(tournament, picks);

      const embed = new EmbedBuilder()
        .setTitle(`🔒 Voting Closed • ${tournament.name}`)
        .setDescription('Voting has now been closed for this tournament.')
        .addFields(
          {
            name: 'Vote Summary',
            value: summary.length > 0 ? summary.join('\n\n').slice(0, 1024) : 'No votes yet.',
            inline: false,
          }
        )
        .setColor(0xff4d4d)
        .setFooter({ text: 'Predictify • Voting Closed' })
        .setTimestamp();

      return interaction.reply({ embeds: [embed] });
    }

    // =========================
    // VOTING SUMMARY
    // =========================
    if (action === 'summary') {
      const summary = buildVoteSummary(tournament, picks, true);

      const embed = new EmbedBuilder()
        .setTitle(`📊 Voting Summary • ${tournament.name}`)
        .setDescription(
          summary.length > 0
            ? summary.join('\n\n').slice(0, 4000)
            : 'No votes yet.'
        )
        .setColor(0x00d4ff)
        .setFooter({ text: 'Predictify • Voting Summary' })
        .setTimestamp();

      return interaction.reply({ embeds: [embed] });
    }
  },
};

function buildVoteSummary(tournament, picks, includeSupporters = true) {
  const data = tournament.participants.map(participant => {
    const supporters = [];

    for (const [key, value] of picks.entries()) {
      if (
        key.startsWith(`${tournament.id}_`) &&
        value.chosen.toLowerCase() === participant.toLowerCase()
      ) {
        supporters.push(value.username);
      }
    }

    return {
      participant,
      votes: supporters.length,
      supporters,
    };
  });

  data.sort((a, b) => b.votes - a.votes || a.participant.localeCompare(b.participant));

  return data.map((item, index) => {
    const supporterText = includeSupporters
      ? item.supporters.length > 0
        ? item.supporters.join(', ')
        : 'No supporters'
      : `${item.votes} vote(s)`;

    return `**${index + 1}. ${item.participant}**\nVotes: **${item.votes}**\nSupporters: ${supporterText}`;
  });
}