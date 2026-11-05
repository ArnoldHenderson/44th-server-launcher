import { CommandData, ChatInputCommand } from "commandkit";
import { Logger } from "commandkit/logger";
import { readNAServerVars } from "../../ReadServerVars";
import hasAdminRole from "../../hasAdminRole";
import { EmbedBuilder } from "discord.js";

export const metadata = {
  guilds: [process.env["44TH_GUILD_ID"], process.env["44TH_EVENT_GUILD_ID"]],
};

export const command: CommandData = {
  name: "read_na_hf_server_vars",
  description: "Reads the NA Holdfast server variables.",
};

export const chatInput: ChatInputCommand = async (ctx) => {
  const interaction = ctx.interaction;

  try {
    if (!(await hasAdminRole(interaction))) {
      Logger.warn(
        `User ${interaction.user.id} attempted to execute command without admin role.`,
      );
      await interaction.reply(
        "You do not have the required admin role to execute this command.",
      );
      return;
    }

    // Removed manual role checking as hasAdminRole handles it

    // Read EU server variables
    const vars = await readNAServerVars();

    const serverName = vars.data.find(
      (v: any) => v.attributes.env_variable === "SERVER_NAME",
    )?.attributes.server_value;

    const serverConfig = vars.data.find(
      (v: any) => v.attributes.env_variable === "SERVER_CONFIG_PATH",
    )?.attributes.server_value;

    const serverPassword = vars.data.find(
      (v: any) => v.attributes.env_variable === "SERVER_PASS",
    )?.attributes.server_value;

    const serverMOTD = vars.data.find(
      (v: any) => v.attributes.env_variable === "MOTD",
    )?.attributes.server_value;

    const serverVarEmbed = new EmbedBuilder()
      .setTitle(`Server Name: ${serverName}`)
      .addFields(
        { name: "Server Config", value: serverConfig ?? "undefined" },
        { name: "Server Password", value: serverPassword ?? "undefined" },
        { name: "Server MOTD", value: serverMOTD ?? "undefined" },
      )
      .setColor(0x00ff00)
      .setTimestamp()
      .setFooter({
        text: "EU Holdfast Server Variables - 44th Server Launcher - 44th | Henderson",
      });

    await interaction.reply({
      content:
        "EU Holdfast Server Variables, use /ping_servers to check if the server is up and what map it is running.",
      embeds: [serverVarEmbed],
    });
  } catch (error) {
    Logger.error(`Failed to read EU Holdfast server variables: ${error}`);
    await interaction.reply(
      `Failed to read EU Holdfast server variables: ${error}`,
    );
  }
};
