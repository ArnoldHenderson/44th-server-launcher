import { Logger } from "commandkit";
import { Client } from "discord.js";
import cron from "node-cron";
import connectMongo from "./app/mongo";
import { getRequest, putRequest } from "./app/RESTClient";
import {
  fetchHFConfigNamesAndValues,
  fetchHFConfigAmount,
} from "./app/FetchHFConfigs";

let isReady = false;

const client = new Client({
  intents: ["Guilds", "GuildMembers", "GuildMessages", "MessageContent"],
});

// Surface failures that would otherwise go unnoticed silently in production
process.on("unhandledRejection", (reason, promise) => {
  Logger.error(`Unhandled Rejection at: ${promise}, reason: ${reason}`);
  process.exit(1);
});

process.on("uncaughtException", (error) => {
  Logger.error(`Uncaught Exception: ${error}`);
  process.exit(1);
});

connectMongo().catch((error) => {
  Logger.error(`Failed to connect to MongoDB: ${error}`);
  process.exit(1);
});

// Log to Uptime Kuma every minute if the bot is ready and the URL is set
client.once("clientReady", () => {
  if (process.env.UPTIME_KUMA_URL) {
    Logger.info(
      `Uptime Kuma Push URL is set. Will log to Uptime Kuma or any service that supports it.`,
    );
  }
  isReady = true;
});

cron.schedule("* * * * *", async () => {
  if (isReady) {
    if (process.env.UPTIME_KUMA_URL) {
      try {
        const response = await fetch(process.env.UPTIME_KUMA_URL!, {
          signal: AbortSignal.timeout(10_000),
        });
        if (!response.ok) {
          Logger.error(`Failed to log to Uptime Kuma: ${response.statusText}`);
        }
      } catch (error) {
        Logger.error(`Error logging to Uptime Kuma: ${error}`);
      }
    }
  }
});

/*
 * The following code is a debug GET request to read the Holdfast server variables.
 * It is currently commented out.
 */
/*
getRequest(
  process.env.NA_API_URL!,
  process.env.NA_HOLDFAST_SERVER_UUID!,
  "/startup",
  process.env.NA_TOKEN!,
)
  .then((data) => Logger.debug(JSON.stringify(data, null, 2)))
  .catch((error) => Logger.error(`NA request failed: ${error}`));
*/

/*
 * Gets config names and numbers from the ENV file. This is to debug.
 */
/*
Logger.debug(
  `Config Names and Values: ${JSON.stringify(fetchHFConfigNamesAndValues(), null, 2)}`,
);
Logger.debug(`Config Amount: ${fetchHFConfigAmount()}`);
*/

/*
 * Debug to test PUT Requests to the Holdfast servers (Replace EU with NA if needed)
 */
/*
const newServerName = "44th Regiment of Foot | Test Server Name";

const serverNamePUT = { key: "SERVER_NAME", value: newServerName };

const result = await putRequest(
  process.env.EU_API_URL!,
  process.env.EU_HOLDFAST_SERVER_UUID!,
  "/startup/variable",
  process.env.EU_TOKEN!,
  serverNamePUT,
);

Logger.debug(`PUT request result: ${JSON.stringify(result, null, 2)}`);
*/

export default client;
