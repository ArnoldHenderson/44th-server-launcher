import type { ChatInputCommand, CommandData } from "commandkit";
import connectMongo from "../../mongo";
import { Logger } from "commandkit/logger";
import { MessageFlags } from "discord.js";

export const metadata = {
  guilds: [process.env["44TH_GUILD_ID"]],
  userPermissions: "Administrator",
};

export const command: CommandData = {
  name: "removeembed",
  description: "Removes the embed message for users to launch the server.",
};

export const chatInput: ChatInputCommand = async (ctx) => {
  const interaction = ctx.interaction;
  let mongoClient: Awaited<ReturnType<typeof connectMongo>>;

  try {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    mongoClient = await connectMongo();
  } catch (error) {
    Logger.error(error);
    await interaction.editReply({
      content: "An error occurred while connecting to the database.",
    });
    return;
  }

  const config = await mongoClient
    .db("serverLauncher")
    .collection("config")
    .findOne({ launcherEmbedMessageSent: true });

  if (!config) {
    await interaction.editReply({
      content: "No launcher embed message has been sent.",
    });
    return;
  }

  try {
    const channel = await interaction.client.channels.fetch(
      config.launcherEmbedChannelId,
    );
    if (channel?.isTextBased()) {
      // Message may already be deleted manually.
      await channel.messages
        .delete(config.launcherEmbedMessageId)
        .catch(() => null);
    }

    const result = await mongoClient
      .db("serverLauncher")
      .collection("config")
      .deleteMany({});
    await interaction.editReply({
      content: `Removed ${result.deletedCount} embed configuration(s).`,
    });
  } catch (error) {
    Logger.error(error);
    await interaction.editReply({
      content: "An error occurred while removing the embed configuration.",
    });
  }
};
