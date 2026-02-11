const { Events } = require("discord.js");
const logger = require("../utils/logger");
const posthog = require("../utils/posthog");

module.exports = {
  name: Events.GuildCreate,
  async execute(guild) {
    posthog.capture({
      distinctId: "bot_guild_count",
      event: "guild_count",
      properties: { action: "join", count: guild.client.guilds.cache.size },
    });
    logger.info(`Joined new guild | ${guild.id} | ${guild.name}`);
  },
};
