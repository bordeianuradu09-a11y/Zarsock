import { PermissionFlagsBits } from "discord.js";
import type { Message } from "discord.js";
import type { BotClient, BotCommand } from "../index";

const command: BotCommand & { category: string } = {
  name: "say",
  description: "Fait dire quelque chose au bot",
  aliases: ["echo", "parle"],
  usage: "+say <message>",
  category: "Utilitaire",
  async execute(message: Message, args: string[], _client: BotClient) {
    if (!message.member?.permissions.has(PermissionFlagsBits.ManageMessages)) {
      await message.reply("❌ Tu n'as pas la permission d'utiliser cette commande.");
      return;
    }

    const text = args.join(" ");
    if (!text) {
      await message.reply("❌ Que veux-tu que je dise ? Exemple : `+say Bonjour tout le monde !`");
      return;
    }

    await message.delete().catch(() => null);
    await message.channel.send(text);
  },
};

export default command;
