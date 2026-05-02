import { EmbedBuilder } from "discord.js";
import type { Message } from "discord.js";
import type { BotClient, BotCommand } from "../index";

const command: BotCommand & { category: string } = {
  name: "poll",
  description: "Crée un sondage rapide (oui/non) ou à choix multiples",
  aliases: ["vote", "sondage"],
  usage: "+poll <question> | [choix1] | [choix2] ...",
  category: "Fun",
  async execute(message: Message, args: string[], client: BotClient) {
    const fullText = args.join(" ");
    const parts = fullText.split("|").map((p) => p.trim()).filter(Boolean);

    if (parts.length === 0) {
      await message.reply("❌ Format : `+poll Ma question` ou `+poll Question | Choix A | Choix B | Choix C`");
      return;
    }

    const question = parts[0];
    const choices = parts.slice(1);

    const EMOJIS = ["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣", "6️⃣", "7️⃣", "8️⃣", "9️⃣", "🔟"];

    await message.delete().catch(() => null);

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle("📊 Sondage")
      .setDescription(`**${question}**`)
      .setTimestamp()
      .setFooter({ text: `Sondage par ${message.author.tag}`, iconURL: message.author.displayAvatarURL() });

    if (choices.length >= 2) {
      embed.addFields({
        name: "Choix",
        value: choices.slice(0, 10).map((c, i) => `${EMOJIS[i]} ${c}`).join("\n"),
      });
    }

    const pollMessage = await message.channel.send({ embeds: [embed] });

    if (choices.length >= 2) {
      for (let i = 0; i < Math.min(choices.length, 10); i++) {
        await pollMessage.react(EMOJIS[i]);
      }
    } else {
      await pollMessage.react("✅");
      await pollMessage.react("❌");
    }
  },
};

export default command;
