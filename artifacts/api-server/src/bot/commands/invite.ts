import { EmbedBuilder } from "discord.js";
import type { Message } from "discord.js";
import type { BotClient, BotCommand } from "../index";

const command: BotCommand & { category: string } = {
  name: "invite",
  description: "Obtiens le lien d'invitation du bot",
  aliases: ["inv"],
  usage: "+invite",
  category: "Général",
  async execute(message: Message, _args: string[], client: BotClient) {
    const clientId = client.user?.id;
    const inviteUrl = `https://discord.com/api/oauth2/authorize?client_id=${clientId}&permissions=8&scope=bot%20applications.commands`;

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle("📨 Inviter le bot")
      .setDescription(`Clique sur le lien ci-dessous pour m'ajouter à ton serveur !\n\n[**🔗 Lien d'invitation**](${inviteUrl})`)
      .setThumbnail(client.user?.displayAvatarURL() ?? null)
      .setTimestamp()
      .setFooter({ text: "iHorizon Bot", iconURL: client.user?.displayAvatarURL() });

    await message.reply({ embeds: [embed] });
  },
};

export default command;
