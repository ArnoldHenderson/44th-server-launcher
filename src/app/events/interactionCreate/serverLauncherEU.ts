import type { EventHandler } from "commandkit";
import { Logger } from "commandkit/logger";
import { MessageFlags } from "discord.js";
import hasAdminRole from "../../hasAdminRole";

const serverLauncher: EventHandler<"interactionCreate"> = async (
  interaction,
) => {
  if (
    !interaction.isButton() ||
    interaction.customId !== "configure_EU_server"
  ) {
    return;
  }

  if (!(await hasAdminRole(interaction))) {
    await interaction.reply({
      content: "You do not have the required admin role to use this.",
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  await interaction.deferUpdate();

  await interaction.followUp({
    content: "Configuring EU server...",
    flags: MessageFlags.Ephemeral,
  });
};

export default serverLauncher;
