import { EmbedBuilder } from "discord.js";
import type { Message } from "discord.js";
import type { BotClient, BotCommand } from "../index";

const command: BotCommand & { category: string } = {
  name: "serverinfo",
  description: "Affiche les informations du serveur",
  aliases: ["si", "server", "guild"],
  usage: "+serverinfo",
  category: "Utilitaire",
  async execute(message: Message, _args: string[], client: BotClient) {
    const guild = message.guild;
    if (!guild) {
      await message.reply("❌ Cette commande est uniquement disponible dans un serveur.");
      return;
    }

    await guild.members.fetch();

    const totalMembers = guild.memberCount;
    const bots = guild.members.cache.filter((m) => m.user.bot).size;
    const humans = totalMembers - bots;
    const textChannels = guild.channels.cache.filter((c) => c.type === 0).size;
    const voiceChannels = guild.channels.cache.filter((c) => c.type === 2).size;

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle(`🏠 ${guild.name}`)
      .setThumbnail(guild.iconURL({ size: 256 }) ?? null)
      .addFields(
        { name: "🆔 ID", value: `\`${guild.id}\``, inline: true },
        { name: "👑 Propriétaire", value: `<@${guild.ownerId}>`, inline: true },
        { name: "📅 Créé", value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:R>`, inline: true },
        { name: "👥 Membres", value: `👤 ${humans} humains  🤖 ${bots} bots`, inline: true },
        { name: "💬 Salons", value: `📝 ${textChannels} texte  🔊 ${voiceChannels} vocal`, inline: true },
        { name: "😀 Emojis", value: `${guild.emojis.cache.size}`, inline: true },
        { name: "🎭 Rôles", value: `${guild.roles.cache.size}`, inline: true },
        { name: "🔒 Vérification", value: `Niveau ${guild.verificationLevel}`, inline: true },
        { name: "🚀 Boosts", value: `${guild.premiumSubscriptionCount ?? 0} (Niveau ${guild.premiumTier})`, inline: true },
      )
      .setFooter({ text: "iHorizon Bot", iconURL: client.user?.displayAvatarURL() })
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  },
};

export default command;
