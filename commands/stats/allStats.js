const { SlashCommandBuilder } = require("discord.js");
const logger = require("../../utils/logger");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("allstats")
    .setDescription("Shows total guilds across all shards"),

  async execute(interaction) {
    // Lazy-load Redis to avoid keeping deploy-commands.js alive
    const redis = require("../../utils/redisClient");

    try {
      // 1. Fetch the entire hash object from Redis
      // Result looks like: { "0": "150", "1": "142", "2": "160" }
      const counts = await redis.hgetall("shard_guild_counts");

      // 2. Convert values to numbers and sum them
      const totalGuilds = Object.values(counts).reduce((acc, val) => {
        return acc + parseInt(val, 10);
      }, 0);

      // 3. Get shard count for context
      const totalShards = Object.keys(counts).length;

      await interaction.reply({
        content: `🌐 **Bot Statistics**\nTotal Guilds: \`${totalGuilds}\` across \`${totalShards}\` shards.`,
        ephemeral: false,
      });
    } catch (error) {
      logger.error("Redis Error:", error);
      await interaction.reply({
        content: "Failed to fetch statistics from Redis.",
        ephemeral: true,
      });
    }
  },
};
