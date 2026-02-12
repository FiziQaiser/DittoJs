require("dotenv").config();
const { Client, GatewayIntentBits, Collection } = require("discord.js");
const logger = require("./utils/logger");
const path = require("path");
const fs = require("fs");

// ------------------ Client Setup ------------------ //
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

// ------------------ Command Handling ----------------- //
client.commands = new Collection(); 

const foldersPath = path.join(__dirname, 'commands');
const commandFolders = fs.readdirSync(foldersPath);

for (const folder of commandFolders) {
	const commandsPath = path.join(foldersPath, folder);
	const commandFiles = fs.readdirSync(commandsPath).filter((file) => file.endsWith('.js'));
	for (const file of commandFiles) {
		const filePath = path.join(commandsPath, file);
		const command = require(filePath);
		// Set a new item in the Collection with the key as the command name and the value as the exported module
		if ('data' in command && 'execute' in command) {
			client.commands.set(command.data.name, command);
      logger.info(`SHARD ${client.shard?.ids[0] ?? 0} | Loaded command: ${command.data.name}`);
		} else {
			logger.warn(`The command at ${filePath} is missing a required "data" or "execute" property.`);
		}
	}
}

logger.info(`SHARD ${client.shard?.ids[0] ?? 0} | Loaded ${client.commands.size} command(s)`);

// ------------------ Event Handling ------------------ //
const eventsPath = path.join(__dirname, "events");
const eventFiles = fs
  .readdirSync(eventsPath)
  .filter((file) => file.endsWith(".js"));

for (const file of eventFiles) {
  const filePath = path.join(eventsPath, file);
  const event = require(filePath);
  if (event.once) {
    client.once(event.name, (...args) => event.execute(...args));
    logger.info(`SHARD ${client.shard?.ids[0] ?? 0} | Registered event: ${event.name}`);
  } else {
    client.on(event.name, (...args) => event.execute(...args));
    logger.info(`SHARD ${client.shard?.ids[0] ?? 0} | Registered event: ${event.name}`);
  }
}
logger.info(`SHARD ${client.shard?.ids[0] ?? 0} | Loaded ${eventFiles.length} event(s)`);

// ------------------ Login ------------------ //
client.login(process.env.BOT_TOKEN);
