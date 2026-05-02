import type { BotClient } from "../index";
import { logger } from "../../lib/logger";

import ready from "../events/ready";
import messageCreate from "../events/messageCreate";
import guildMemberAdd from "../events/guildMemberAdd";

type AnyEvent = {
  name: string;
  once: boolean;
  execute: (...args: unknown[]) => unknown;
};

const ALL_EVENTS: AnyEvent[] = [
  ready as AnyEvent,
  messageCreate as AnyEvent,
  guildMemberAdd as AnyEvent,
];

export async function loadEvents(client: BotClient): Promise<void> {
  for (const event of ALL_EVENTS) {
    if (event.once) {
      client.once(event.name, (...args) => event.execute(...args, client));
    } else {
      client.on(event.name, (...args) => event.execute(...args, client));
    }
    logger.info({ event: event.name }, "Loaded event");
  }
}
