import type { ChatInputCommand, CommandData } from "commandkit";
import { EmbedBuilder, MessageFlags } from "discord.js";
import connectMongo from "../../mongo";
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
  const interaction = ctx.interaction;
  let mongoClient: Awaited<ReturnType<typeof connectMongo>>;

  if (!interaction.guild) {
    await interaction.reply({
      content: "This command can only be used in a guild.",
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  try {
    mongoClient = await connectMongo();
  } catch (error) {
    Logger.error(error);
    await interaction.reply({
      content: "An error occurred while connecting to the database.",
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  if (
    await mongoClient
      .db("serverLauncher")
      .collection("config")
      .findOne({ launcherEmbedMessageSent: true })
  ) {
    await interaction.reply({
      content: "The launcher embed message has already been sent.",
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  try {
    await interaction.deferReply();
    mongoClient = await connectMongo();
  } catch (error) {
    Logger.error(error);
    await interaction.editReply({
      content: "An error occurred while connecting to the database.",
    });
    return;
  }

  const embed = new EmbedBuilder()
    .setTitle("Server Launcher")
    .setDescription("Click the button below to configure the servers.");

  const buttonEU = {
    type: 2,
    style: 1,
    label: "Configure EU Server",
    custom_id: "configure_EU_server",
  };

  const buttonNA = {
    type: 2,
    style: 1,
    label: "Configure NA Server",
    custom_id: "configure_NA_server",
  };

  try {
    const message = await interaction.editReply({
      embeds: [embed],
      components: [{ type: 1, components: [buttonEU, buttonNA] }],
    });
    await mongoClient.db("serverLauncher").collection("config").insertOne({
      launcherEmbedMessageSent: true,
      launcherEmbedMessageId: message.id,
      launcherEmbedChannelId: message.channelId,
    });
  } catch (error) {
    Logger.error(error);
  }
};
