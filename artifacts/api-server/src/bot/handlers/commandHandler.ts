import type { BotClient, BotCommand } from "../index";
import { logger } from "../../lib/logger";

import help from "../commands/help";
import ping from "../commands/ping";
import userinfo from "../commands/userinfo";
import serverinfo from "../commands/serverinfo";
import avatar from "../commands/avatar";
import kick from "../commands/kick";
import ban from "../commands/ban";
import mute from "../commands/mute";
import clear from "../commands/clear";
import say from "../commands/say";
import embed from "../commands/embed";
import poll from "../commands/poll";
import eightball from "../commands/8ball";
import coinflip from "../commands/coinflip";
import roleinfo from "../commands/roleinfo";
import invite from "../commands/invite";
import botinfo from "../commands/botinfo";

const ALL_COMMANDS: BotCommand[] = [
  help, ping, userinfo, serverinfo, avatar,
  kick, ban, mute, clear, say, embed, poll,
  eightball, coinflip, roleinfo, invite, botinfo,
];

export async function loadCommands(client: BotClient): Promise<void> {
  for (const command of ALL_COMMANDS) {
    client.commands.set(command.name, command);
    if (command.aliases) {
      for (const alias of command.aliases) {
        client.aliases.set(alias, command.name);
      }
    }
    logger.info({ command: command.name }, "Loaded command");
  }
}
