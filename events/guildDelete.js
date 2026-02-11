const {
  Events,
  WebhookClient,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require("discord.js");
const logger = require("../utils/logger");
const posthog = require("../utils/posthog");
const config = require("../config.json");

const WEBHOOK_URL = process.env.GUILD_DELETE_WEBHOOK_URL;

// URLs from config
const SUPPORT_SERVER_LINK = config.links.support_server;
const INVITE_LINK = config.links.invite;

/**
 * Send a feedback request DM when the bot is removed from a server
 */
async function sendFeedbackRequestDM(user, serverName, client) {
  try {
    const botIcon = client.user.displayAvatarURL();

    const feedbackEmbed = new EmbedBuilder()
      .setTitle("👋 We noticed Ditto was removed")
      .setDescription(
        `Ditto was removed from **${serverName}**.\n\n` +
          `Had any issues? We'd love to hear your feedback in our [support server](${SUPPORT_SERVER_LINK}).\n\n` +
          `Want to use Ditto again? [Reinvite anytime](${INVITE_LINK}).`,
      )
      .setColor(0x5865f2)
      .setThumbnail(botIcon)
      .setFooter({
        text: "Thank you for trying Ditto!",
        iconURL: botIcon,
      });

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel("Support Server")
        .setURL(SUPPORT_SERVER_LINK)
        .setStyle(ButtonStyle.Link),
      new ButtonBuilder()
        .setLabel("Reinvite Ditto")
        .setURL(INVITE_LINK)
        .setStyle(ButtonStyle.Link),
    );

    await user.send({ embeds: [feedbackEmbed], components: [row] });
    logger.info(`Sent feedback request DM | ${user.id} | ${user.tag}`);
  } catch (err) {
    if (err.code === 50007) {
      // Cannot send messages to this user (DMs closed)
      logger.warn(
        `Could not send feedback request DM | ${user.id} | ${user.tag} - DMs are closed`,
      );
    } else {
      logger.error(
        `Error sending feedback request DM | ${user.id} | ${user.tag}:`,
        err,
      );
    }
  }
}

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

      // Send feedback request DM to the owner
      if (owner) {
        await sendFeedbackRequestDM(owner.user, guild.name, guild.client);
      } else {
        logger.warn(
          `Could not fetch owner for guild | ${guild.id} | ${guild.name} - skipping feedback DM`,
        );
      }
    } catch (err) {
      logger.error("Failed to send webhook:", err);
    }
  },
};
