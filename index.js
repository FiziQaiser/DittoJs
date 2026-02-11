require("dotenv").config();
const { Client, GatewayIntentBits } = require("discord.js");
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

// ------------------ Events ------------------ //
const eventsPath = path.join(__dirname, "events");
const eventFiles = fs
  .readdirSync(eventsPath)
  .filter((file) => file.endsWith(".js"));

for (const file of eventFiles) {
  const filePath = path.join(eventsPath, file);
  const event = require(filePath);
  if (event.once) {
    client.once(event.name, (...args) => event.execute(...args));
    logger.info(`Registered one-time event: ${event.name}`);
  } else {
    client.on(event.name, (...args) => event.execute(...args));
    logger.info(`Registered event: ${event.name}`);
  }
}
logger.info(`Loaded ${eventFiles.length} event(s)`);

// ------------------ Login ------------------ //
client.login(process.env.BOT_TOKEN);
