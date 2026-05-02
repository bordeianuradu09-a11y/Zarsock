import { EmbedBuilder } from "discord.js";
import type { Message } from "discord.js";
import type { BotClient, BotCommand } from "../index";

const RESPONSES = [
  { text: "C'est certain.", positive: true },
  { text: "Oui, sans aucun doute.", positive: true },
  { text: "Tu peux compter dessus.", positive: true },
  { text: "Absolument !", positive: true },
  { text: "Je dirais que oui.", positive: true },
  { text: "Les signes pointent vers oui.", positive: true },
  { text: "Oui !", positive: true },
  { text: "Les perspectives sont bonnes.", positive: true },
  { text: "Très probablement.", positive: true },
  { text: "Les perspectives sont favorables.", positive: true },
  { text: "Essaie à nouveau plus tard.", positive: false },
  { text: "Je ne peux pas te répondre maintenant.", positive: false },
  { text: "Il vaut mieux ne pas prédire ça.", positive: false },
  { text: "Ma réponse est non.", positive: false },
  { text: "Les perspectives ne sont pas bonnes.", positive: false },
  { text: "Très douteux.", positive: false },
  { text: "Non.", positive: false },
  { text: "Je ne le pense pas.", positive: false },
  { text: "Mes sources disent non.", positive: false },
  { text: "Ne compte pas là-dessus.", positive: false },
];

const command: BotCommand & { category: string } = {
  name: "8ball",
  description: "Pose une question à la boule magique",
  aliases: ["boule", "magic", "8b"],
  usage: "+8ball <question>",
  category: "Fun",
  async execute(message: Message, args: string[], client: BotClient) {
    const question = args.join(" ");
    if (!question) {
      await message.reply("❌ Pose une question ! Exemple : `+8ball Est-ce que je vais gagner ?`");
      return;
    }

    const response = RESPONSES[Math.floor(Math.random() * RESPONSES.length)];

    const embed = new EmbedBuilder()
      .setColor(response.positive ? 0x57f287 : 0xed4245)
      .setTitle("🎱 La Boule Magique")
      .addFields(
        { name: "❓ Question", value: question },
        { name: "🔮 Réponse", value: response.text },
      )
      .setTimestamp()
      .setFooter({ text: "iHorizon Fun", iconURL: client.user?.displayAvatarURL() });

    await message.reply({ embeds: [embed] });
  },
};

export default command;
