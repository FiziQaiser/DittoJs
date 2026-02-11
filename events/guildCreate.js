const {
  Events,
  WebhookClient,
  EmbedBuilder,
  AuditLogEvent,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require("discord.js");
const logger = require("../utils/logger");
const posthog = require("../utils/posthog");
const config = require("../config.json");

const WEBHOOK_URL = process.env.GUILD_CREATE_WEBHOOK_URL;

// Bot URLs from config
const WEB_URL = config.links.web_url;
const TOPGG_LINK = config.links.topgg_vote;
const SUPPORT_SERVER_LINK = config.links.support_server;
const INVITE_LINK = config.links.invite;

// UTM parameters for tracking
const UTM_PARAMS = "utm_source=discord&utm_medium=bot&utm_campaign=welcome_dm";

/**
 * Send a welcome DM to the user who added the bot
 */
async function sendWelcomeDM(user, client) {
  try {
    const botIcon = client.user.displayAvatarURL();

    const welcomeEmbed = new EmbedBuilder()
      .setTitle("🎉 Thank you for inviting Ditto!")
      .setDescription(
        "Thank you for inviting Ditto to your server! Ditto is here to help you clone your server with ease.\n\n" +
          "**Get started with our comprehensive guides and explore all features on our website!**",
      )
      .setColor(0x5865f2)
      .addFields(
        {
          name: "📚 Get Started",
          value:
            `> **[How to Use Ditto](${WEB_URL}/blog/how-to-use-ditto-webdashboard?${UTM_PARAMS})** - Complete step-by-step guide\n` +
            `> **[Cloning Features](${WEB_URL}/features?${UTM_PARAMS})** - Explore all available options\n` +
            `> **[Vote on Top.gg](${TOPGG_LINK})** - Unlock the clone command (required)\n` +
            `> **[Support Server](${SUPPORT_SERVER_LINK})** - Get help from our community`,
          inline: false,
        },
        {
          name: "🚀 Quick Start",
          value:
            `> **1.** [Vote for Ditto](${TOPGG_LINK}) to unlock commands\n` +
            `> **2.** [Invite Ditto](${INVITE_LINK}) to your source and target server\n` +
            `> **3.** Use the new [webdashboard](${WEB_URL}?${UTM_PARAMS}) to clone your servers!`,
          inline: false,
        },
      )
      .setThumbnail(botIcon)
      .setFooter({
        text: "💡 Visit our website for the most up-to-date guides and features!",
        iconURL: botIcon,
      });

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel("🌐 Open Dashboard")
        .setURL(`${WEB_URL}?${UTM_PARAMS}`)
        .setStyle(ButtonStyle.Link),
      new ButtonBuilder()
        .setLabel("📖 How to Use Guide")
        .setURL(`${WEB_URL}/blog/how-to-use-ditto-webdashboard?${UTM_PARAMS}`)
        .setStyle(ButtonStyle.Link),
      new ButtonBuilder()
        .setLabel("💬 Support Server")
        .setURL(SUPPORT_SERVER_LINK)
        .setStyle(ButtonStyle.Link),
    );

    await user.send({ embeds: [welcomeEmbed], components: [row] });
    logger.info(`Sent welcome DM to ${user.tag} (ID: ${user.id})`);
  } catch (err) {
    if (err.code === 50007) {
      // Cannot send messages to this user (DMs closed)
      logger.warn(
        `Could not send welcome DM to ${user.tag} (ID: ${user.id}) - DMs are closed`,
      );
    } else {
      logger.error(
        `Error sending welcome DM to ${user.tag} (ID: ${user.id}):`,
        err,
      );
    }
  }
}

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
        // Send welcome DM to the user who added the bot
        await sendWelcomeDM(botAdder, guild.client);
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
