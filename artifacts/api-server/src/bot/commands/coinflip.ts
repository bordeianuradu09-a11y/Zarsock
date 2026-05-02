import { EmbedBuilder } from "discord.js";
import type { Message } from "discord.js";
import type { BotClient, BotCommand } from "../index";

const command: BotCommand & { category: string } = {
  name: "coinflip",
  description: "Lance une pièce (pile ou face)",
  aliases: ["cf", "flip", "pile"],
  usage: "+coinflip",
  category: "Fun",
  async execute(message: Message, _args: string[], client: BotClient) {
    const result = Math.random() < 0.5 ? "🪙 Pile !" : "🪙 Face !";
    const embed = new EmbedBuilder()
      .setColor(0xfee75c)
      .setTitle("🪙 Lancer de pièce")
      .setDescription(`**Résultat : ${result}**`)
      .setTimestamp()
      .setFooter({ text: "iHorizon Fun", iconURL: client.user?.displayAvatarURL() });

    await message.reply({ embeds: [embed] });
  },
};

export default command;
