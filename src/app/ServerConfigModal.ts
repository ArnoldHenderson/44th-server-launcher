import {
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
} from "discord.js";
import { Logger } from "commandkit";

export const createServerConfigModal = (region: "EU" | "NA" = "EU") => {
  const modal = new ModalBuilder()
    .setCustomId(`serverConfigModal${region}`)
    .setTitle("Server Configuration");

  const serverNameInput = new TextInputBuilder()
    .setCustomId("serverName")
    .setLabel("Server Name")
    .setPlaceholder("Server Name")
    .setStyle(TextInputStyle.Paragraph);

  const serverPasswordInput = new TextInputBuilder()
    .setCustomId("serverPassword")
    .setLabel("Server Password")
    .setPlaceholder("Server Password")
    .setStyle(TextInputStyle.Short);

  const serverMotdInput = new TextInputBuilder()
    .setCustomId("serverMotd")
    .setLabel("Server MOTD")
    .setPlaceholder("Server Message of the Day")
    .setStyle(TextInputStyle.Paragraph)
    .setRequired(false);

  const actionRow1 = new ActionRowBuilder<TextInputBuilder>().addComponents(serverNameInput);
  const actionRow2 = new ActionRowBuilder<TextInputBuilder>().addComponents(serverPasswordInput);
  const actionRow3 = new ActionRowBuilder<TextInputBuilder>().addComponents(serverMotdInput);
  
  modal.addComponents(actionRow1, actionRow2, actionRow3);

  return modal;
};
