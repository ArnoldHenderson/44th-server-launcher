import { CommandData, ChatInputCommand } from "commandkit";
import { Logger } from "commandkit/logger";
import connectMongo from "../../mongo";

export const metadata = {
  guilds: [process.env["44TH_GUILD_ID"], process.env["44TH_EVENT_GUILD_ID"]],
  userPermissions: ["Administrator"],
};

export const command: CommandData = {
  name: "readadminrole",
  description: "Reads the server config role for the guild.",
};

export const chatInput: ChatInputCommand = async (ctx) => {
  const interaction = ctx.interaction;

  try {
    const client = await connectMongo();
    const db = client.db("serverLauncher");
    const collection = db.collection("guild_configs");

    const config = await collection.findOne({ guildId: ctx.guildId });

    if (config && config.adminRoleId) {
      const adminRole = interaction.guild?.roles.cache.get(config.adminRoleId);
      await interaction.reply(
        `Admin role is ${adminRole?.name ?? "not found"}`,
      );
    } else {
      await interaction.reply(`Admin role is not set`);
    }
  } catch (error) {
    Logger.error(`Failed to read admin role: ${error}`);
    await ctx.interaction.reply(`Failed to read admin role: ${error}`);
  }
};
