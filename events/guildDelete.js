const { Events } = require("discord.js");
const logger = require("../utils/logger");

module.exports = {
  name: Events.GuildDelete,
  async execute(guild) {
    logger.info(`Left guild | ${guild.id} | ${guild.name}`);
  },
};
