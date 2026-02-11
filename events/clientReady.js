const { Events } = require("discord.js");
const logger = require("../utils/logger");
const posthog = require("../utils/posthog");

module.exports = {
  name: Events.ClientReady,
  once: true,
  execute(client) {
    posthog.capture({
      distinctId: "bot_guild_count",
      event: "guild_count",
      properties: { count: client.guilds.cache.size },
    });
    logger.info(`Ready! Logged in as ${client.user.tag}`);
  },
};
