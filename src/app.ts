import { Logger } from "commandkit";
import { Client } from "discord.js";
import cron from "node-cron";
import connectMongo from "./app/mongo";
import getPsgRequest from "./app/RESTClient";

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
 * The following code is a debug PSG request to read the EU Holdfast server variables.
 * It is currently commented out.
 */

/*
getPsgRequest(
  process.env.PSG_API_URL!,
  process.env.EU_HOLDFAST_SERVER_UUID!,
  "/startup",
  process.env.PSG_TOKEN!,
)
  .then((data) => Logger.debug(JSON.stringify(data, null, 2)))
  .catch((error) => Logger.error(`PSG request failed: ${error}`));

*/
export default client;
