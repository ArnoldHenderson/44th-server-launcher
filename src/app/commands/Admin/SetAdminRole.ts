import { CommandData, ChatInputCommand } from "commandkit";
import { Logger } from "commandkit/logger";
import readEUServerVars from "../../ReadServerVars";
import connectMongo from "../../mongo";

export const metadata = {
  guilds: [process.env["44TH_GUILD_ID"]],
  userPermissions: ["Administrator"],
};

export const command: CommandData = {
  name: "setadminrole",
  description: "Sets the server config role for the guild.",
  options: [
    {
      name: "role",
      description: "The role to set as admin",
      type: 8, // Role type
      required: true,
    },
  ],
};

export const chatInput: ChatInputCommand = async (ctx) => {
  const role = ctx.options.getRole("role", true);

  try {
    const client = await connectMongo();
    const db = client.db("serverLauncher");
    const collection = db.collection("guild_configs");

    await collection.updateOne(
      { guildId: ctx.guildId },
      { $set: { adminRoleId: role.id } },
      { upsert: true },
    );

    await ctx.interaction.reply(`Admin role set to ${role.name}`);
  } catch (error) {
    Logger.error(`Failed to set admin role: ${error}`);
    await ctx.interaction.reply(`Failed to set admin role: ${error}`);
  }
};
