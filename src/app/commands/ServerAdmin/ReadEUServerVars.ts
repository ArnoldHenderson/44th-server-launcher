import { CommandData, ChatInputCommand } from "commandkit";
import { Logger } from "commandkit/logger";
import readEUServerVars from "../../ReadServerVars";
import hasAdminRole from "../../hasAdminRole";

export const metadata = {
  guilds: [process.env["44TH_GUILD_ID"]!],
  userPermissions: ["Administrator"],
};

export const command: CommandData = {
  name: "read_eu_hf_server_vars",
  description: "Reads the EU Holdfast server variables.",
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

    const vars = await readEUServerVars();

    await interaction.reply(
      `EU Holdfast server variables:\n\`\`\`json\n${JSON.stringify(vars, null, 2)}\`\`\``,
    );
  } catch (error) {
    Logger.error(`Failed to read EU Holdfast server variables: ${error}`);
    await interaction.reply(
      `Failed to read EU Holdfast server variables: ${error}`,
    );
  }
};
