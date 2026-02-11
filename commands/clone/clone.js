const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require("discord.js");
const config = require("../../config.json");

// URLs from config with UTM parameters
const WEB_URL = config.links.web_url;
const SUPPORT_SERVER_LINK = config.links.support_server;
const UTM_PARAMS = "utm_source=discord&utm_medium=bot&utm_campaign=clone_command";

module.exports = {
  data: new SlashCommandBuilder()
    .setName("clone")
    .setDescription("Clone your server using our web dashboard"),
  async execute(interaction) {
    const botIcon = interaction.client.user.displayAvatarURL();

    const embed = new EmbedBuilder()
      .setTitle("🚀 Clone Your Server with Ditto")
      .setDescription(
        `You can clone your server easily using our **[Web Dashboard](${WEB_URL}?${UTM_PARAMS})**!\n\n` +
          "Our dashboard provides a user-friendly interface to customize your cloning options " +
          "and monitor the progress in real-time.",
      )
      .setColor(0x5865f2)
      .setThumbnail(botIcon)
      .setFooter({
        text: "Need help? Check our guides or join the support server!",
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
