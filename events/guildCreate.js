const {
  Events,
  WebhookClient,
  EmbedBuilder,
  AuditLogEvent,
} = require("discord.js");
const logger = require("../utils/logger");
const posthog = require("../utils/posthog");

const WEBHOOK_URL = process.env.GUILD_CREATE_WEBHOOK_URL;

module.exports = {
  name: Events.GuildCreate,
  async execute(guild) {
    // --- Post to PostHog ---
    posthog.capture({
      distinctId: "bot_guild_count",
      event: "guild_count",
      properties: { action: "join", count: guild.client.guilds.cache.size },
    });

    // --- Log ---
    logger.info(`Joined new guild | ${guild.id} | ${guild.name}`);

    // --- Send webhook message ---
    try {
      const webhook = new WebhookClient({ url: WEBHOOK_URL });

      const embed = new EmbedBuilder()
        .setTitle("🟢 Bot Added to a Server")
        .setDescription("The bot was added to a new server!")
        .setColor(0x00ff00)
        .addFields(
          { name: "Server Name", value: `\`${guild.name}\``, inline: true },
          { name: "Server ID", value: `\`${guild.id}\``, inline: true },
          {
            name: "Member Count",
            value: `\`${guild.memberCount}\``,
            inline: true,
          },
        );

      // Check audit logs to find who added the bot
      let botAdder = null;
      try {
        const auditLogs = await guild.fetchAuditLogs({
          type: AuditLogEvent.BotAdd,
          limit: 5,
        });
        const entry = auditLogs.entries.find(
          (e) => e.target && e.target.id === guild.client.user.id,
        );
        if (entry) {
          botAdder = entry.executor;
        }
      } catch (err) {
        logger.error("Error checking audit logs:", err);
      }

      if (botAdder) {
        embed.addFields(
          { name: "Added By", value: `\`${botAdder.tag}\``, inline: true },
          { name: "Added By ID", value: `\`${botAdder.id}\``, inline: true },
          { name: "\u200b", value: "\u200b", inline: true },
        );
      }

      // Fetch owner info
      const owner = await guild.fetchOwner().catch(() => null);
      embed.addFields(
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
      );

      embed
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
