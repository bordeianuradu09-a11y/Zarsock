import { EmbedBuilder, PermissionFlagsBits } from "discord.js";
import type { Message, GuildMember } from "discord.js";
import type { BotClient, BotCommand } from "../index";

const command: BotCommand & { category: string } = {
  name: "kick",
  description: "Expulse un membre du serveur",
  aliases: ["expulser"],
  usage: "+kick @utilisateur [raison]",
  category: "Modération",
  async execute(message: Message, args: string[], client: BotClient) {
    if (!message.guild) return;

    if (!message.member?.permissions.has(PermissionFlagsBits.KickMembers)) {
      await message.reply("❌ Tu n'as pas la permission d'expulser des membres.");
      return;
    }

    if (!message.guild.members.me?.permissions.has(PermissionFlagsBits.KickMembers)) {
      await message.reply("❌ Je n'ai pas la permission d'expulser des membres.");
      return;
    }

    const target = message.mentions.members?.first() as GuildMember | undefined;
    if (!target) {
      await message.reply("❌ Mentionne un utilisateur à expulser. Exemple : `+kick @user raison`");
      return;
    }

    if (!target.kickable) {
      await message.reply("❌ Je ne peux pas expulser cet utilisateur (rôle supérieur ou égal au mien).");
      return;
    }

    const reason = args.slice(1).join(" ") || "Aucune raison fournie";

    await target.kick(reason);

    const embed = new EmbedBuilder()
      .setColor(0xed4245)
      .setTitle("👢 Membre expulsé")
      .addFields(
        { name: "Utilisateur", value: `${target.user.tag} (\`${target.id}\`)`, inline: true },
        { name: "Modérateur", value: `${message.author.tag}`, inline: true },
        { name: "Raison", value: reason },
      )
      .setTimestamp()
      .setFooter({ text: "iHorizon Modération", iconURL: client.user?.displayAvatarURL() });

    await message.reply({ embeds: [embed] });
  },
};

export default command;
