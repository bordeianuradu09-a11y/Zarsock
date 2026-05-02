import { EmbedBuilder, PermissionFlagsBits } from "discord.js";
import type { Message, TextChannel } from "discord.js";
import type { BotClient, BotCommand } from "../index";

const command: BotCommand & { category: string } = {
  name: "clear",
  description: "Supprime un nombre de messages dans le salon",
  aliases: ["purge", "clean", "prune"],
  usage: "+clear <nombre 1-100>",
  category: "Modération",
  async execute(message: Message, args: string[], client: BotClient) {
    if (!message.guild) return;

    if (!message.member?.permissions.has(PermissionFlagsBits.ManageMessages)) {
      await message.reply("❌ Tu n'as pas la permission de supprimer des messages.");
      return;
    }

    const amount = parseInt(args[0]);
    if (isNaN(amount) || amount < 1 || amount > 100) {
      await message.reply("❌ Indique un nombre entre **1** et **100**. Exemple : `+clear 10`");
      return;
    }

    await message.delete().catch(() => null);

    const channel = message.channel as TextChannel;
    const deleted = await channel.bulkDelete(amount, true);

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setDescription(`🗑️ **${deleted.size}** message(s) supprimé(s) par ${message.author}.`)
      .setTimestamp()
      .setFooter({ text: "iHorizon Modération", iconURL: client.user?.displayAvatarURL() });

    const reply = await channel.send({ embeds: [embed] });
    setTimeout(() => reply.delete().catch(() => null), 5000);
  },
};

export default command;
