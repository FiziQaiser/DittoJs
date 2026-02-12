const { SlashCommandBuilder } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("stats")
    .setDescription("Fetch guild count from current shard"),
  async execute(interaction) {
    const guildCount = interaction.client.guilds.cache.size;
    await interaction.reply(
      `🌐 **Bot Shard Statistics**\nShard ID: \`${interaction.client.shard?.ids[0] ?? 0}\`\nTotal Guilds: \`${guildCount.toLocaleString()}\``,
    );
  },
};
