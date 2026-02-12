const { Events } = require("discord.js");
const logger = require("../utils/logger");
const posthog = require("../utils/posthog");
const redis = require("../utils/redisClient");

module.exports = {
  name: Events.ClientReady,
  once: true,
  execute(client) {
    const shardId = client.shard?.ids[0] ?? 0;
    logger.info(`SHARD ${shardId} | Ready! Logged in as ${client.user.tag}`);

    // Post guild count to PostHog
    posthog.capture({
      distinctId: "bot_guild_count",
      event: "guild_count",
      properties: { count: client.guilds.cache.size },
    });

    // Periodically update guild count in Redis for this shard
    setInterval(() => {
      if (!client.shard) return;
      logger.info(`SHARD ${shardId} | Updating guild count in Redis: ${client.guilds.cache.size}`);
      redis
        .hset("shard_guild_counts", shardId, client.guilds.cache.size)
        .catch((err) =>
          logger.error(
            `SHARD ${shardId} | Failed to update guild count in Redis: ${err}`,
          ),
        );
    }, 5000); // every 5 seconds
  },
};
