import type { EventHandler } from "commandkit";
import { Logger } from "commandkit/logger";

const handler: EventHandler<"clientReady"> = async (client) => {
  Logger.info(`Logged in as ${client.user.username}!`);
  Logger.info(
    `EU Holdfast REST Server ID: ${process.env.EU_HOLDFAST_SERVER_UUID ? process.env.EU_HOLDFAST_SERVER_UUID : "undefined"}`,
  );
  Logger.info(
    `NA Holdfast REST Server ID: ${process.env.NA_HOLDFAST_SERVER_UUID ? process.env.NA_HOLDFAST_SERVER_UUID : "undefined"}`,
  );
  Logger.info(
    `EU Holdfast REST URL: ${process.env.PSG_API_URL ? process.env.PSG_API_URL : "undefined"}`,
  );
  Logger.info(
    `NA Holdfast REST URL: ${process.env.BRUH_API_URL ? process.env.BRUH_API_URL : "undefined"}`,
  );
};

export default handler;
