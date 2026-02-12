const { ShardingManager } = require("discord.js");
const logger = require("./utils/logger");
require("dotenv").config();

// Parse the shard IDs from environment variable
const shardIDs = process.env.SHARD_IDS?.split(",").map(Number);

const manager = new ShardingManager("./bot.js", {
  token: process.env.BOT_TOKEN,
  totalShards: parseInt(process.env.TOTAL_SHARDS, 10),
  shardList: shardIDs, // Only spawn specified shards
});

manager.on("shardCreate", (shard) => 
  logger.info(`Launched shard ${shard.id}`)
);

manager.on("shardError", (error, shardID) =>
  logger.error(`Shard ${shardID} encountered an error:`, error),
);

manager.on("shardDisconnect", (event, shardID) =>
  logger.warn(`Shard ${shardID} disconnected:`, event),
);

manager.on("shardReconnecting", (shardID) =>
  logger.info(`Shard ${shardID} is reconnecting...`),
);

manager.on("shardDeath", (shardID) =>
  logger.warn(`Shard ${shardID} has died.`),
);

manager.spawn();
