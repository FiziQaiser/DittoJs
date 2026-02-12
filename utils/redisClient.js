const logger = require("./logger");
const Redis = require("ioredis");
require("dotenv").config();

const redis = new Redis(process.env.REDISCLOUD_URL, {
  retryStrategy: (times) => Math.min(times * 50, 2000), // retry on disconnect
});

redis.on("connect", () => logger.info("✅ Connected to Redis"));
redis.on("error", (err) => logger.error("Redis error:", err));

module.exports = redis;
