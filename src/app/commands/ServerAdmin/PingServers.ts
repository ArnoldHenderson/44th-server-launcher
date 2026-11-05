import { CommandData, ChatInputCommand } from "commandkit";
import hasAdminRole from "../../hasAdminRole";
import { Logger } from "commandkit/logger";
import { queryA2SInfo } from "../../A2SQuery";

export const metadata = {
  guilds: [process.env["44TH_GUILD_ID"], process.env["44TH_EVENT_GUILD_ID"]],
};

export const command: CommandData = {
  name: "ping_servers",
  description: "Pings EU and NA servers",
};

export const chatInput: ChatInputCommand = async (ctx) => {
  const interaction = ctx.interaction;

  if (!(await hasAdminRole(interaction))) {
    Logger.warn(
      `User ${interaction.user.id} attempted to execute command without admin role.`,
    );
    await interaction.reply(
      "You do not have the required admin role to execute this command.",
    );
    return;
  }

  Logger.info("Pinging EU and NA servers...");

  await interaction.deferReply();

  const targets = [
    {
      label: "EU",
      host: process.env.EU_HOLDFAST_QUERY_HOST,
      port: process.env.EU_HOLDFAST_QUERY_PORT,
    },
    {
      label: "NA",
      host: process.env.NA_HOLDFAST_QUERY_HOST,
      port: process.env.NA_HOLDFAST_QUERY_PORT,
    },
  ];

  // EU Ping is broken due to server not responding correctly to A2S queries

  const lines = await Promise.all(
    targets.map(async ({ label, host, port }) => {
      if (!host || !port) return `${label}: Not configured`;
      try {
        const info = await queryA2SInfo(host, Number(port));
        return `${label}: Server Online - ${info.name} (${info.map})`;
      } catch (error) {
        Logger.warn(`${label} A2S query failed: ${error}`);
        return `${label}: No response`;
      }
    }),
  );

  await interaction.editReply(lines.join("\n"));
};
