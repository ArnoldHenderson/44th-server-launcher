import type { ChatInputCommand, CommandData } from "commandkit";
import { EmbedBuilder } from "discord.js";
import { Logger } from "commandkit/logger";

export const metadata = {
  guilds: [process.env["44TH_GUILD_ID"]],
  userPermissions: "Administrator",
};

export const command: CommandData = {
  name: "createembed",
  description: "Creates the embed message for users to launch the server.",
};

export const chatInput: ChatInputCommand = async (ctx) => {
  const embed = new EmbedBuilder().setDescription("Embed created.");

  try {
    await ctx.interaction.reply({ embeds: [embed] });
  } catch (error) {
    Logger.error(error);
  }
};
