import { EmbedBuilder } from "discord.js";
import type { Message } from "discord.js";
import type { BotClient, BotCommand } from "../index";

const command: BotCommand & { category: string } = {
  name: "avatar",
  description: "Affiche l'avatar d'un utilisateur",
  aliases: ["av", "pfp", "photo"],
  usage: "+avatar [@utilisateur]",
  category: "Utilitaire",
  async execute(message: Message, args: string[], _client: BotClient) {
    const user =
      message.mentions.users.first() ??
      (args[0] ? await message.client.users.fetch(args[0]).catch(() => null) : null) ??
      message.author;

    const avatarUrl = user.displayAvatarURL({ size: 1024 });

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle(`🖼️ Avatar de ${user.tag}`)
      .setImage(avatarUrl)
      .addFields({ name: "Liens", value: `[PNG](${user.displayAvatarURL({ size: 1024, extension: "png" })}) • [JPG](${user.displayAvatarURL({ size: 1024, extension: "jpg" })}) • [WEBP](${user.displayAvatarURL({ size: 1024, extension: "webp" })})` })
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  },
};

export default command;
