import type { EventHandler } from "commandkit";
import { Logger } from "commandkit/logger";
import {
  MessageFlags,
  EmbedBuilder,
  StringSelectMenuBuilder,
  ActionRowBuilder,
  StringSelectMenuOptionBuilder,
} from "discord.js";
import hasAdminRole from "../../hasAdminRole";
import { fetchHFConfigNamesAndValues } from "../../FetchHFConfigs";
import { createServerConfigModal } from "../../ServerConfigModal";
import { putRequest, postRequest } from "../../RESTClient";

const serverLauncher: EventHandler<"interactionCreate"> = async (
  interaction,
) => {
  // Handle button click to show modal
  if (
    interaction.isButton() &&
    interaction.customId === "configure_EU_server"
  ) {
    Logger.info("Button clicked - showing modal");
    if (!(await hasAdminRole(interaction))) {
      await interaction.reply({
        content: "You do not have the required admin role to use this.",
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    const modal = createServerConfigModal("EU");
    await interaction.showModal(modal);
    return;
  }

  // Handle modal submission
  if (
    interaction.isModalSubmit() &&
    interaction.customId === "serverConfigModalEU"
  ) {
    Logger.info("Modal submitted - handling submission");
    if (!(await hasAdminRole(interaction))) {
      await interaction.reply({
        content: "You do not have the required admin role to use this.",
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const serverName = interaction.fields.getTextInputValue("serverName");
    const serverPassword =
      interaction.fields.getTextInputValue("serverPassword");
    const serverMOTD = interaction.fields.getTextInputValue("serverMotd") || "";

    const configs = fetchHFConfigNamesAndValues();
    const configOptions = Object.entries(configs).map(([key, value]) =>
      new StringSelectMenuOptionBuilder()
        .setLabel(value)
        .setValue(value)
        .setDescription(key.replace("HOLDFAST_CONFIG_", "")),
    );

    if (configOptions.length === 0) {
      await interaction.editReply({
        content: "No server configs available.",
      });
      return;
    }

    const configSelect = new StringSelectMenuBuilder()
      .setCustomId("serverConfigSelectEU")
      .setPlaceholder("Select a server config")
      .addOptions(configOptions);

    const actionRow =
      new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(
        configSelect,
      );

    await interaction.editReply({
      content: `Server Name: **${serverName}**\nServer Password: **${serverPassword}**\nServer MOTD: **${serverMOTD}**\n\nPlease select a server config:`,
      components: [actionRow],
    });
    return;
  }

  // Handle config selection
  if (
    interaction.isStringSelectMenu() &&
    interaction.customId === "serverConfigSelectEU"
  ) {
    if (!(await hasAdminRole(interaction))) {
      await interaction.reply({
        content: "You do not have the required admin role to use this.",
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const selectedConfig = interaction.values[0];
    const message = interaction.message;
    const content = message.content;

    const serverNameMatch = content.match(/Server Name: \*\*(.+?)\*\*/);
    const serverPasswordMatch = content.match(/Server Password: \*\*(.+?)\*\*/);

    const serverName = serverNameMatch ? serverNameMatch[1] : "Unknown";
    const serverPassword = serverPasswordMatch
      ? serverPasswordMatch[1]
      : "Unknown";
    const serverMOTDMatch = content.match(/Server MOTD: \*\*(.+?)\*\*/);
    const serverMOTD = serverMOTDMatch ? serverMOTDMatch[1] : "Unknown";

    Logger.info(
      `Attempting to PUT EU Server Config - Name: ${serverName}, Password: ${serverPassword}, Config: ${selectedConfig}`,
    );

    try {
      const serverNamePUT = { key: "SERVER_NAME", value: serverName };

      const nameResult = await putRequest(
        process.env.EU_API_URL!,
        process.env.EU_HOLDFAST_SERVER_UUID!,
        "/startup/variable",
        process.env.EU_TOKEN!,
        serverNamePUT,
      );

      const passwordPUT = { key: "SERVER_PASS", value: serverPassword };

      const passwordResult = await putRequest(
        process.env.EU_API_URL!,
        process.env.EU_HOLDFAST_SERVER_UUID!,
        "/startup/variable",
        process.env.EU_TOKEN!,
        passwordPUT,
      );

      const configPUT = { key: "SERVER_CONFIG_PATH", value: selectedConfig };

      const configResult = await putRequest(
        process.env.EU_API_URL!,
        process.env.EU_HOLDFAST_SERVER_UUID!,
        "/startup/variable",
        process.env.EU_TOKEN!,
        configPUT,
      );

      const motdPUT = { key: "MOTD", value: serverMOTD };

      const motdResult = await putRequest(
        process.env.EU_API_URL!,
        process.env.EU_HOLDFAST_SERVER_UUID!,
        "/startup/variable",
        process.env.EU_TOKEN!,
        motdPUT,
      );

      Logger.debug(
        `SERVER_NAME PUT request result: ${JSON.stringify(nameResult, null, 2)}`,
      );
      Logger.debug(
        `SERVER_PASS PUT request result: ${JSON.stringify(passwordResult, null, 2)}`,
      );
      Logger.debug(
        `SERVER_CONFIG PUT request result: ${JSON.stringify(configResult, null, 2)}`,
      );
      Logger.debug(
        `SERVER_MOTD PUT request result: ${JSON.stringify(motdResult, null, 2)}`,
      );

      await interaction.editReply({
        content: `✅ Configuration saved, rebooting server:\n**Server Name:** ${serverName}\n**Server Password:** ${serverPassword}\n**Server MOTD:** ${serverMOTD}\n**Config:** ${selectedConfig}`,
        components: [],
      });

      await new Promise((resolve) => setTimeout(resolve, 2000)); // Wait for 2 seconds before sending the kill command
      await interaction.editReply({
        content: `⏳ Rebooting server...`,
        components: [],
      });

      Logger.info("Configuration saved, rebooting server");

      const killCommand = { signal: "kill" };

      await postRequest(
        process.env.EU_API_URL!,
        process.env.EU_HOLDFAST_SERVER_UUID!,
        "/power",
        process.env.EU_TOKEN!,
        killCommand,
      );

      await new Promise((resolve) => setTimeout(resolve, 5000)); // Wait for 5 seconds after sending the kill command

      await postRequest(
        process.env.EU_API_URL!,
        process.env.EU_HOLDFAST_SERVER_UUID!,
        "/power",
        process.env.EU_TOKEN!,
        { signal: "start" },
      );

      await interaction.editReply({
        content: `✅ Server rebooted successfully`,
        components: [],
      });

      const logChannel = await interaction.client.channels.fetch(
        process.env["44TH_LOG_CHANNEL_ID"]!,
      );

      if (logChannel?.isSendable()) {
        const embed = new EmbedBuilder()
          .setTitle(
            "EU Holdfast Server Rebooted Successfully with new configuration",
          )
          .setDescription(
            `EU server configuration updated and rebooted successfully.`,
          )
          .addFields(
            {
              name: "Server Name",
              value: serverName ?? "Unknown",
              inline: true,
            },
            {
              name: "Server Password",
              value: serverPassword ?? "Unknown",
              inline: true,
            },
            {
              name: "Server MOTD",
              value: serverMOTD ?? "Unknown",
              inline: true,
            },
            {
              name: "Config",
              value: selectedConfig ?? "Unknown",
              inline: true,
            },
            {
              name: "Rebooted By",
              value: interaction.user.tag ?? "Unknown",
              inline: true,
            },
          )
          .setTimestamp()
          .setFooter({ text: "44th Server Launcher - 44th Henderson" })
          .setColor(0x00ff00);
        await logChannel.send({ embeds: [embed] });
      }
    } catch (error) {
      Logger.error(`Error updating server configuration: ${error}`);
      await interaction.editReply({
        content: `❌ Error updating configuration:\n ${error}`,
        components: [],
      });
    }
  }
};

export default serverLauncher;
