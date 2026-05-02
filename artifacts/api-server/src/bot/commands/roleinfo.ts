import { EmbedBuilder } from "discord.js";
import type { Message } from "discord.js";
import type { BotClient, BotCommand } from "../index";

const command: BotCommand & { category: string } = {
  name: "roleinfo",
  description: "Affiche les informations d'un rôle",
  aliases: ["ri", "role"],
  usage: "+roleinfo @role",
  category: "Utilitaire",
  async execute(message: Message, args: string[], client: BotClient) {
    if (!message.guild) return;

    const role = message.mentions.roles.first() ??
      message.guild.roles.cache.find((r) => r.name.toLowerCase() === args.join(" ").toLowerCase());

    if (!role) {
      await message.reply("❌ Mentionne un rôle ou donne son nom. Exemple : `+roleinfo @Modérateur`");
      return;
    }

    const embed = new EmbedBuilder()
      .setColor(role.color || 0x5865f2)
      .setTitle(`🎭 Rôle : ${role.name}`)
      .addFields(
        { name: "🆔 ID", value: `\`${role.id}\``, inline: true },
        { name: "🎨 Couleur", value: role.hexColor, inline: true },
        { name: "📌 Mentionnable", value: role.mentionable ? "Oui" : "Non", inline: true },
        { name: "📌 Affiché séparément", value: role.hoist ? "Oui" : "Non", inline: true },
        { name: "👥 Membres", value: `${role.members.size}`, inline: true },
        { name: "📅 Créé", value: `<t:${Math.floor(role.createdTimestamp / 1000)}:R>`, inline: true },
        { name: "📍 Position", value: `${role.position}`, inline: true },
        { name: "🤖 Géré par intégration", value: role.managed ? "Oui" : "Non", inline: true },
      )
      .setTimestamp()
      .setFooter({ text: "iHorizon Bot", iconURL: client.user?.displayAvatarURL() });

    await message.reply({ embeds: [embed] });
  },
};

export default command;
