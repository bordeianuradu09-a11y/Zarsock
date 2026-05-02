import {
  Client,
  GatewayIntentBits,
  Collection,
  Partials,
} from "discord.js";
import { logger } from "../lib/logger";
import { loadCommands } from "./handlers/commandHandler";
import { loadEvents } from "./handlers/eventHandler";

export interface BotCommand {
  name: string;
  description: string;
  aliases?: string[];
  usage?: string;
  execute: (message: import("discord.js").Message, args: string[], client: BotClient) => Promise<void>;
}

export class BotClient extends Client {
  public commands: Collection<string, BotCommand> = new Collection();
  public aliases: Collection<string, string> = new Collection();
  public prefix: string = "+";

  constructor() {
    super({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.DirectMessages,
      ],
      partials: [Partials.Channel, Partials.Message, Partials.Reaction],
    });
  }
}

export async function startBot(): Promise<void> {
  const token = process.env["DISCORD_TOKEN"];
  if (!token) {
    logger.warn("DISCORD_TOKEN not set — bot will not start");
    return;
  }

  const client = new BotClient();

  await loadCommands(client);
  await loadEvents(client);

  await client.login(token);
}
