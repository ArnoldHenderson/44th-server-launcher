import { EmbedBuilder } from "discord.js";
import {
  fetchHFConfigNamesAndValues,
  fetchHFConfigAmount,
} from "../../FetchHFConfigs";
import hasAdminRole from "../../hasAdminRole";
import { CommandData, ChatInputCommand } from "commandkit";
import { Logger } from "commandkit";

export const metadata = {
  guilds: [process.env["44TH_GUILD_ID"], process.env["44TH_EVENT_GUILD_ID"]],
};

export const command: CommandData = {
  name: "list-registered-configs",
  description:
    "Lists all registered HOLDFAST_CONFIG_ environment variables and their values.",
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

  const configs = fetchHFConfigNamesAndValues();
  const amount = fetchHFConfigAmount();

  const embed = new EmbedBuilder()
    .setTitle("Registered HOLDFAST_CONFIG Environment Variables")
    .setDescription(`Total Configs: ${amount}`)
    .addFields(
      Object.entries(configs).map(([name, value]) => ({
        name,
        value: String(value),
        inline: false,
      })),
    );

  await interaction.reply({
    embeds: [embed],
  });
};
