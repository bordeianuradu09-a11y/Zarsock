import { EmbedBuilder } from "discord.js";
import type { Message } from "discord.js";
import type { BotClient, BotCommand } from "../index";

const command: BotCommand = {
  name: "help",
  description: "Affiche la liste de toutes les commandes disponibles",
  aliases: ["h", "aide"],
  usage: "+help [commande]",
  async execute(message: Message, args: string[], client: BotClient) {
    if (args[0]) {
      const cmd =
        client.commands.get(args[0].toLowerCase()) ??
        client.commands.get(client.aliases.get(args[0].toLowerCase()) ?? "");
      if (!cmd) {
        await message.reply(`❌ Commande \`${args[0]}\` introuvable.`);
        return;
      }
      const embed = new EmbedBuilder()
        .setColor(0x5865f2)
        .setTitle(`📖 Commande : ${client.prefix}${cmd.name}`)
        .setDescription(cmd.description)
        .addFields(
          { name: "Utilisation", value: `\`${cmd.usage ?? client.prefix + cmd.name}\``, inline: true },
          { name: "Aliases", value: cmd.aliases?.map((a) => `\`${a}\``).join(", ") || "Aucun", inline: true },
        )
        .setFooter({ text: "iHorizon Bot", iconURL: client.user?.displayAvatarURL() });
      await message.reply({ embeds: [embed] });
      return;
    }

    const categories: Record<string, BotCommand[]> = {};
    for (const cmd of client.commands.values()) {
      const cat = (cmd as BotCommand & { category?: string }).category ?? "Général";
      if (!categories[cat]) categories[cat] = [];
      categories[cat].push(cmd);
    }

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle("📚 Liste des commandes — iHorizon")
      .setDescription(`Préfixe : \`${client.prefix}\`  •  Tape \`+help <commande>\` pour plus de détails.`)
      .setThumbnail(client.user?.displayAvatarURL() ?? null)
      .setTimestamp()
      .setFooter({ text: `${client.commands.size} commandes disponibles`, iconURL: client.user?.displayAvatarURL() });

    for (const [cat, cmds] of Object.entries(categories)) {
      embed.addFields({
        name: `${cat}`,
        value: cmds.map((c) => `\`${client.prefix}${c.name}\``).join("  "),
      });
    }

    await message.reply({ embeds: [embed] });
  },
};

export default command;
