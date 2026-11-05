import { fetchHFConfigNamesAndValues } from "@/app/FetchHFConfigs";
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
    `EU Holdfast REST URL: ${process.env.EU_API_URL ? process.env.EU_API_URL : "undefined"}`,
  );
  Logger.info(
    `NA Holdfast REST URL: ${process.env.NA_API_URL ? process.env.NA_API_URL : "undefined"}`,
  );
  Logger.info(
    `Registered HOLDFAST_CONFIG Environment Variables (SERVER MUST BE RESTARTED TO UPDATE):\n ${JSON.stringify(fetchHFConfigNamesAndValues(), null, 2)}`,
  );
};

export default handler;
