import { EmbedBuilder } from "discord.js";
import type { Message, GuildMember } from "discord.js";
import type { BotClient, BotCommand } from "../index";

const command: BotCommand & { category: string } = {
  name: "userinfo",
  description: "Affiche les informations d'un utilisateur",
  aliases: ["ui", "whois", "user"],
  usage: "+userinfo [@utilisateur]",
  category: "Utilitaire",
  async execute(message: Message, args: string[], client: BotClient) {
    const target: GuildMember | undefined =
      message.mentions.members?.first() ??
      (message.guild?.members.cache.get(args[0]) as GuildMember | undefined) ??
      (message.member as GuildMember);

    if (!target) {
      await message.reply("❌ Utilisateur introuvable.");
      return;
    }

    const roles = target.roles.cache
      .filter((r) => r.id !== message.guild?.id)
      .map((r) => r.toString())
      .slice(0, 10)
      .join(", ") || "Aucun";

    const embed = new EmbedBuilder()
      .setColor(target.displayHexColor === "#000000" ? 0x5865f2 : target.displayColor)
      .setTitle(`👤 ${target.user.tag}`)
      .setThumbnail(target.user.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: "🆔 ID", value: `\`${target.id}\``, inline: true },
        { name: "🤖 Bot", value: target.user.bot ? "Oui" : "Non", inline: true },
        { name: "📅 Compte créé", value: `<t:${Math.floor(target.user.createdTimestamp / 1000)}:R>`, inline: true },
        { name: "📥 A rejoint le serveur", value: `<t:${Math.floor((target.joinedTimestamp ?? 0) / 1000)}:R>`, inline: true },
        { name: `🎭 Rôles (${target.roles.cache.size - 1})`, value: roles },
      )
      .setFooter({ text: `iHorizon Bot`, iconURL: client.user?.displayAvatarURL() })
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  },
};

export default command;
