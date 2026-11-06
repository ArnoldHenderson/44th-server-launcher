import { ActivityType } from "discord.js";
import packageJson from "../../../../package.json" with { type: "json" };
import { EventHandler } from "commandkit";

const handler: EventHandler<"clientReady"> = async (client) => {
  const botVersion = packageJson.version;

  client.user?.setPresence({
    status: "online",
    activities: [
      {
        name: `Managing 44th Holdfast Servers - v${botVersion}`,
        type: ActivityType.Playing,
      },
    ],
  });
};

export default handler;
