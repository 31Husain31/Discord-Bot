require('dotenv').config();
const { Client, GatewayIntentBits, Events, REST, Routes } = require('discord.js');
const { guildId } = require('./config');
const { handleInteraction, commands } = require('./handlers/interactionHandler');
const { loadData } = require('./store');
const { cleanupExpiredCountdowns } = require('./utils/countdownCleanup');
const { cleanupExpiredTournaments } = require('./utils/tournamentCleanup');

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

async function registerCommands() {
  try {
    console.log('Registering slash commands...');
    await rest.put(
      Routes.applicationGuildCommands(process.env.CLIENT_ID, guildId),
      { body: commands.map(command => command.toJSON()) }
    );
    console.log('Slash commands registered.');
  } catch (error) {
    console.error(error);
  }
}

client.once(Events.ClientReady, async readyClient => {
  loadData();
  console.log(`Logged in as ${readyClient.user.tag}`);
  await registerCommands();

  // Cleanup every minute (Countdown)
  setInterval(() => {
    cleanupExpiredCountdowns();
  }, 60 * 1000);

  //Cleanup tournament
  setInterval(() => {
  cleanupExpiredCountdowns();
    cleanupExpiredTournaments();
  }, 60 * 1000);

});

client.on(Events.InteractionCreate, handleInteraction);

client.login(process.env.DISCORD_TOKEN);