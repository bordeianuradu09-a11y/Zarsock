import type { GuildMember } from "discord.js";
import { EmbedBuilder } from "discord.js";

export default {
  name: "guildMemberAdd",
  once: false,
  async execute(member: GuildMember) {
    const channel = member.guild.systemChannel;
    if (!channel) return;

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle("👋 Bienvenue !")
      .setDescription(`Bienvenue sur **${member.guild.name}**, ${member.user}! Nous sommes maintenant **${member.guild.memberCount}** membres.`)
      .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
      .setTimestamp();

    await channel.send({ embeds: [embed] });
  },
};
