const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require("discord.js");
const config = require("../../config.json");

// URLs from config
const WEB_URL = config.links.web_url;
const TOPGG_LINK = config.links.topgg_vote;
const SUPPORT_SERVER_LINK = config.links.support_server;
const INVITE_LINK = config.links.invite;

// UTM parameters for tracking
const UTM_PARAMS = "utm_source=discord&utm_medium=bot&utm_campaign=help_command";

module.exports = {
  data: new SlashCommandBuilder()
    .setName("help")
    .setDescription("Get list of commands"),
  async execute(interaction) {
    const botIcon = interaction.client.user.displayAvatarURL();

    const embed = new EmbedBuilder()
      .setTitle("⚙️ Ditto - Server Cloning Bot")
      .setDescription(
        "**Ditto** is the ultimate Discord server cloning bot that helps you replicate your servers with ease!\n\n",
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
            `> **1.** **[Vote for Ditto](${TOPGG_LINK})** to unlock commands\n` +
            `> **2.** **[Invite Ditto](${INVITE_LINK})** to your source and target server\n` +
            `> **3.** Use the new **[web dashboard](${WEB_URL}?${UTM_PARAMS})** to clone your servers!`,
          inline: false,
        },
      )
      .setThumbnail(botIcon)
      .setFooter({
        text: "💡 Need help? Join our support server or check our website guides!",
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

    await interaction.reply({ embeds: [embed], components: [row] });
  },
};
