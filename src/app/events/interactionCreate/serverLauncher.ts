import type { EventHandler } from "commandkit";
import { Logger } from "commandkit/logger";
import { MessageFlags } from "discord.js";

const serverLauncher: EventHandler<"interactionCreate"> = async (
  interaction,
) => {
  if (
    !interaction.isButton() ||
    interaction.customId !== "configure_EU_server"
  ) {
    return;
  }

  await interaction.deferUpdate();

  await interaction.followUp({
    content: "Configuring EU server...",
    flags: MessageFlags.Ephemeral,
  });
};

export default serverLauncher;
