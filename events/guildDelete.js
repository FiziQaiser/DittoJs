const { Events } = require("discord.js");
const logger = require("../utils/logger");
const posthog = require("../utils/posthog");

module.exports = {
  name: Events.GuildDelete,
  async execute(guild) {
    posthog.capture({
      distinctId: "bot_guild_count",
      event: "guild_count",
      properties: { action: "leave", count: guild.client.guilds.cache.size },
    });
    logger.info(`Left guild | ${guild.id} | ${guild.name}`);
  },
};
