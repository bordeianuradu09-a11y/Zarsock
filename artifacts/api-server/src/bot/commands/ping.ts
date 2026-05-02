import { EmbedBuilder } from "discord.js";
import type { Message } from "discord.js";
import type { BotClient, BotCommand } from "../index";

const command: BotCommand & { category: string } = {
  name: "ping",
  description: "Affiche la latence du bot et de l'API Discord",
  aliases: ["latence", "pong"],
  usage: "+ping",
  category: "Utilitaire",
  async execute(message: Message, _args: string[], client: BotClient) {
    const sent = await message.reply("🏓 Calcul en cours...");
    const latency = sent.createdTimestamp - message.createdTimestamp;
    const apiPing = Math.round(client.ws.ping);

    const embed = new EmbedBuilder()
      .setColor(latency < 100 ? 0x57f287 : latency < 200 ? 0xfee75c : 0xed4245)
      .setTitle("🏓 Pong !")
      .addFields(
        { name: "⏱️ Latence bot", value: `\`${latency}ms\``, inline: true },
        { name: "💡 Latence API", value: `\`${apiPing}ms\``, inline: true },
      )
      .setTimestamp();

    await sent.edit({ content: "", embeds: [embed] });
  },
};

export default command;
