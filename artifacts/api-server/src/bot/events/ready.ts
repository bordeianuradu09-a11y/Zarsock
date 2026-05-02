import { ActivityType, type Client } from "discord.js";
import { logger } from "../../lib/logger";

export default {
  name: "ready",
  once: true,
  execute(client: Client) {
    logger.info({ tag: client.user?.tag }, "Bot is ready");
    client.user?.setActivity("iHorizon | +help", { type: ActivityType.Watching });
  },
};
