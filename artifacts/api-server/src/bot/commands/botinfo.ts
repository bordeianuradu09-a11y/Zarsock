import { EmbedBuilder } from "discord.js";
import type { Message } from "discord.js";
import type { BotClient, BotCommand } from "../index";

const command: BotCommand & { category: string } = {
  name: "botinfo",
  description: "Affiche les informations du bot",
  aliases: ["bot", "info", "about"],
  usage: "+botinfo",
  category: "Général",
  async execute(message: Message, _args: string[], client: BotClient) {
    const uptime = process.uptime();
    const days = Math.floor(uptime / 86400);
    const hours = Math.floor((uptime % 86400) / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    const seconds = Math.floor(uptime % 60);

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle(`🤖 ${client.user?.tag}`)
      .setThumbnail(client.user?.displayAvatarURL({ size: 256 }) ?? null)
      .addFields(
        { name: "📛 Nom", value: client.user?.username ?? "N/A", inline: true },
        { name: "🆔 ID", value: `\`${client.user?.id}\``, inline: true },
        { name: "⚙️ discord.js", value: "v14", inline: true },
        { name: "🟢 Node.js", value: process.version, inline: true },
        { name: "🏠 Serveurs", value: `${client.guilds.cache.size}`, inline: true },
        { name: "👥 Utilisateurs", value: `${client.users.cache.size}`, inline: true },
        { name: "📂 Commandes", value: `${client.commands.size}`, inline: true },
        { name: "⏱️ Uptime", value: `${days}j ${hours}h ${minutes}m ${seconds}s`, inline: true },
        { name: "💾 Mémoire", value: `${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1)} MB`, inline: true },
      )
      .setTimestamp()
      .setFooter({ text: "iHorizon Bot • Fait avec ❤️", iconURL: client.user?.displayAvatarURL() });

    await message.reply({ embeds: [embed] });
  },
};

export default command;
