import { EmbedBuilder, PermissionFlagsBits } from "discord.js";
import type { Message, GuildMember } from "discord.js";
import type { BotClient, BotCommand } from "../index";

function parseDuration(str: string): number | null {
  const match = str.match(/^(\d+)(s|m|h|d)$/i);
  if (!match) return null;
  const n = parseInt(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers: Record<string, number> = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
  return n * multipliers[unit];
}

const command: BotCommand & { category: string } = {
  name: "mute",
  description: "Rend muet un membre temporairement (ex: +mute @user 10m raison)",
  aliases: ["timeout", "tm"],
  usage: "+mute @utilisateur <durée: 1s/1m/1h/1d> [raison]",
  category: "Modération",
  async execute(message: Message, args: string[], client: BotClient) {
    if (!message.guild) return;

    if (!message.member?.permissions.has(PermissionFlagsBits.ModerateMembers)) {
      await message.reply("❌ Tu n'as pas la permission de rendre muet des membres.");
      return;
    }

    const target = message.mentions.members?.first() as GuildMember | undefined;
    if (!target) {
      await message.reply("❌ Mentionne un utilisateur. Exemple : `+mute @user 10m spam`");
      return;
    }

    const durationStr = args[1];
    if (!durationStr) {
      await message.reply("❌ Précise une durée. Exemple : `+mute @user 10m raison`");
      return;
    }

    const duration = parseDuration(durationStr);
    if (!duration) {
      await message.reply("❌ Durée invalide. Utilise : `10s`, `5m`, `2h`, `1d`");
      return;
    }

    if (duration > 28 * 24 * 3600000) {
      await message.reply("❌ La durée maximale est de 28 jours.");
      return;
    }

    const reason = args.slice(2).join(" ") || "Aucune raison fournie";

    await target.timeout(duration, reason);

    const untilTs = Math.floor((Date.now() + duration) / 1000);
    const embed = new EmbedBuilder()
      .setColor(0xfee75c)
      .setTitle("🔇 Membre muté")
      .addFields(
        { name: "Utilisateur", value: `${target.user.tag} (\`${target.id}\`)`, inline: true },
        { name: "Modérateur", value: `${message.author.tag}`, inline: true },
        { name: "Durée", value: durationStr, inline: true },
        { name: "Fin du mute", value: `<t:${untilTs}:R>`, inline: true },
        { name: "Raison", value: reason },
      )
      .setTimestamp()
      .setFooter({ text: "iHorizon Modération", iconURL: client.user?.displayAvatarURL() });

    await message.reply({ embeds: [embed] });
  },
};

export default command;
