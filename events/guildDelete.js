const { Events, WebhookClient, EmbedBuilder } = require("discord.js");
const logger = require("../utils/logger");
const posthog = require("../utils/posthog");

const WEBHOOK_URL = process.env.GUILD_DELETE_WEBHOOK_URL;

module.exports = {
  name: Events.GuildDelete,
  async execute(guild) {
    // --- Post to PostHog ---
    posthog.capture({
      distinctId: "bot_guild_count",
      event: "guild_count",
      properties: { action: "leave", count: guild.client.guilds.cache.size },
    });

    // --- Log  ---
    logger.info(`Left guild | ${guild.id} | ${guild.name}`);

    // --- Send webhook message ---
    try {
      const webhook = new WebhookClient({ url: WEBHOOK_URL });
      const owner = await guild.fetchOwner().catch(() => null);

      const embed = new EmbedBuilder()
        .setTitle("🔴 Bot Removed from Server")
        .setDescription("The bot was removed from a server!")
        .setColor(0xff0000)
        .addFields(
          { name: "Server Name", value: `\`${guild.name}\``, inline: true },
          { name: "Server ID", value: `\`${guild.id}\``, inline: true },
          {
            name: "Member Count",
            value: `\`${guild.memberCount}\``,
            inline: true,
          },
          {
            name: "Owner",
            value: owner ? `\`${owner.user.tag}\`` : "Unknown",
            inline: true,
          },
          {
            name: "Owner ID",
            value: owner ? `\`${owner.id}\`` : "Unknown",
            inline: true,
          },
          { name: "\u200b", value: "\u200b", inline: true },
        )
        .setThumbnail(
          guild.iconURL({ dynamic: true, size: 256 }) ||
            guild.client.user.displayAvatarURL(),
        )
        .setFooter({
          text: `Now in ${guild.client.guilds.cache.size} servers`,
          iconURL: guild.client.user.displayAvatarURL(),
        })
        .setTimestamp();

      await webhook.send({
        embeds: [embed],
      });
    } catch (err) {
      logger.error("Failed to send webhook:", err);
    }
  },
};
