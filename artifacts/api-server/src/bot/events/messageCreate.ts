import type { Message } from "discord.js";
import { logger } from "../../lib/logger";
import type { BotClient } from "../index";

export default {
  name: "messageCreate",
  once: false,
  async execute(message: Message, client: BotClient) {
    if (message.author.bot) return;
    if (!message.content.startsWith(client.prefix)) return;

    const args = message.content.slice(client.prefix.length).trim().split(/\s+/);
    const commandName = args.shift()?.toLowerCase();
    if (!commandName) return;

    const command =
      client.commands.get(commandName) ??
      client.commands.get(client.aliases.get(commandName) ?? "");

    if (!command) {
      await message.reply({
        content: `❌ Commande inconnue : \`${commandName}\`. Tape \`+help\` pour la liste des commandes.`,
      });
      return;
    }

    try {
      await command.execute(message, args, client);
    } catch (err) {
      logger.error({ err, command: commandName }, "Error executing command");
      await message.reply({ content: "❌ Une erreur est survenue lors de l'exécution de la commande." });
    }
  },
};
