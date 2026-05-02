import { EmbedBuilder, PermissionFlagsBits } from "discord.js";
import type { Message } from "discord.js";
import type { BotClient, BotCommand } from "../index";

const command: BotCommand & { category: string } = {
  name: "embed",
  description: "Envoie un message embed personnalisé",
  aliases: ["announce"],
  usage: "+embed <titre> | <description>",
  category: "Utilitaire",
  async execute(message: Message, args: string[], client: BotClient) {
    if (!message.member?.permissions.has(PermissionFlagsBits.ManageMessages)) {
      await message.reply("❌ Tu n'as pas la permission d'utiliser cette commande.");
      return;
    }

    const fullText = args.join(" ");
    const parts = fullText.split("|");
    const title = parts[0]?.trim();
    const description = parts[1]?.trim();

    if (!title || !description) {
      await message.reply("❌ Format : `+embed Titre | Description de l'annonce`");
      return;
    }

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle(title)
      .setDescription(description)
      .setTimestamp()
      .setFooter({ text: `Annonce par ${message.author.tag}`, iconURL: message.author.displayAvatarURL() });

    await message.delete().catch(() => null);
    await message.channel.send({ embeds: [embed] });
  },
};

export default command;
