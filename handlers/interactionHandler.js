const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require('discord.js');
const { tournaments, picks, savePicks } = require('../store');

const ping = require('../commands/ping');
const countdown = require('../commands/countdown');
const createTournament = require('../commands/createTournament');
const showSupport = require('../commands/showSupport');
const mySupport = require('../commands/mySupport');
const deleteTournament = require('../commands/deleteTournament');
const showParticipants = require('../commands/showParticipants');
const editParticipants = require('../commands/editParticipants');
const addManagerRole = require('../commands/addManagerRole');
const removeManagerRole = require('../commands/removeManagerRole');
const listManagerRoles = require('../commands/listManagerRoles');
const createCountdown = require('../commands/createCountdown');
const showCountdown = require('../commands/showCountdown');
const deleteCountdown = require('../commands/deleteCountdown');
const listCountdowns = require('../commands/listCountdowns');
const postCountdown = require('../commands/postCountdown');
const removeSupport = require('../commands/removeSupport');
const updateSupport = require('../commands/updateSupport');
const showTournament = require('../commands/showTournament');
const listTournaments = require('../commands/listTournaments');
const voting = require('../commands/voting');

const commandMap = new Map([
  [ping.data.name, ping],
  [countdown.data.name, countdown],
  [createTournament.data.name, createTournament],
  [showSupport.data.name, showSupport],
  [mySupport.data.name, mySupport],
  [deleteTournament.data.name, deleteTournament],
  [showParticipants.data.name, showParticipants],
  [editParticipants.data.name, editParticipants],
  [addManagerRole.data.name, addManagerRole],
  [removeManagerRole.data.name, removeManagerRole],
  [listManagerRoles.data.name, listManagerRoles],
  [createCountdown.data.name, createCountdown],
  [showCountdown.data.name, showCountdown],
  [deleteCountdown.data.name, deleteCountdown],
  [listCountdowns.data.name, listCountdowns],
  [postCountdown.data.name, postCountdown],
  [removeSupport.data.name, removeSupport],
  [updateSupport.data.name, updateSupport],
  [showTournament.data.name, showTournament],
  [listTournaments.data.name, listTournaments],
  [voting.data.name, voting],
]);

async function handleInteraction(interaction) {
    if (interaction.isButton()) {
      const parts = interaction.customId.split('_');

      if (parts[0] === 'pick') {
        const [, tournamentId, index] = parts;
        const userId = interaction.user.id;

        if (picks.has(`${tournamentId}_${userId}`)) {
          return interaction.reply({
            content: 'You have already chosen a participant for this tournament. You cannot change it.',
            ephemeral: true,
          });
        }

        const tournament = tournaments.get(tournamentId);
        if (!tournament) {
          return interaction.reply({
            content: 'Tournament not found.',
            ephemeral: true,
          });
        }

        if (tournament.votingClosed) {
          return interaction.reply({
            content: `Voting for **${tournament.name}** is closed.`,
            ephemeral: true,
          });
        }

        const chosen = tournament.participants[index];
        if (!chosen) {
          return interaction.reply({
            content: 'Participant not found.',
            ephemeral: true,
          });
        }

        return interaction.reply({
          content: `Are you sure you want to support **${chosen}**?\nYou won't be able to change this.`,
          components: [
            new ActionRowBuilder().addComponents(
              new ButtonBuilder()
                .setCustomId(`confirm_${tournamentId}_${index}`)
                .setLabel('Confirm')
                .setStyle(ButtonStyle.Success),
              new ButtonBuilder()
                .setCustomId(`cancel_${tournamentId}`)
                .setLabel('Cancel')
                .setStyle(ButtonStyle.Danger)
            ),
          ],
          ephemeral: true,
        });
      }

      if (parts[0] === 'confirm') {
        const [, tournamentId, index] = parts;
        const userId = interaction.user.id;

        const tournament = tournaments.get(tournamentId);
        if (!tournament) {
          return interaction.update({
            content: 'Tournament not found.',
            components: [],
          });
        }

        if (tournament.votingClosed) {
          return interaction.update({
            content: `Voting for **${tournament.name}** is closed.`,
            components: [],
          });
        }

        const chosen = tournament.participants[index];
        if (!chosen) {
          return interaction.update({
            content: 'Participant not found.',
            components: [],
          });
        }

        picks.set(`${tournamentId}_${userId}`, {
          userId,
          username: interaction.user.username,
          chosen,
        });

        savePicks();

        return interaction.update({
          content: `✅ You are now supporting **${chosen}**`,
          components: [],
        });
      }

      if (parts[0] === 'cancel') {
        return interaction.update({
          content: 'Selection cancelled.',
          components: [],
        });
      }

      return;
    }

    if (!interaction.isChatInputCommand()) return;

    const command = commandMap.get(interaction.commandName);
    if (!command) return;

    await command.execute(interaction);
  }

module.exports = {
  handleInteraction,
  commands: [
    ping.data,
    countdown.data,
    createTournament.data,
    showSupport.data,
    mySupport.data,
    deleteTournament.data,
    showParticipants.data,
    editParticipants.data,
    addManagerRole.data,
    removeManagerRole.data,
    listManagerRoles.data,
    createCountdown.data,
    showCountdown.data,
    deleteCountdown.data,
    listCountdowns.data,
    postCountdown.data,
    removeSupport.data,
    updateSupport.data,
    showTournament.data,
    listTournaments.data,
    voting.data,
  ],
};