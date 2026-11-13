import type { ChatInputCommand, CommandData } from "commandkit";
import { EmbedBuilder } from "discord.js";

export const metadata = {
  guilds: [process.env["44TH_GUILD_ID"], process.env["44TH_EVENT_GUILD_ID"]],
};

export const command: CommandData = {
  name: "help",
  description: "Displays commands for the bot.",
};

export const chatInput: ChatInputCommand = async (ctx) => {
  const embed = new EmbedBuilder()
    .setTitle("Help")
    .setDescription("List of available commands for the bot.")
    .addFields(
      {
        name: "/ping",
        value: "`ping` - Pings the bot to check if it's online.",
      },
      {
        name: "/help",
        value:
          "`help` - Displays this embed with the list of available commands for the bot.",
      },
      {
        name: "/setadminrole",
        value: "`setadminrole` - Sets the server config role for the guild.",
      },
      {
        name: "/readadminrole",
        value: "`readadminrole` - Reads the server config role for the guild.",
      },
      {
        name: "/createembed",
        value: "`createembed` - Creates the embed to configure servers.",
      },
      {
        name: "/removeembed",
        value: "`removeembed` - Deletes the embed to configure servers.",
      },
      {
        name: "/ping_servers",
        value:
          "`ping_servers` - Pings the servers to check if they are online and display what map they are on.",
      },
      {
        name: "/read_eu_hf_server_vars",
        value: "`read_eu_hf_server_vars` - Reads the EU HF server variables.",
      },
      {
        name: "/read_na_hf_server_vars",
        value: "`read_na_hf_server_vars` - Reads the NA HF server variables.",
      },
      {
        name: "/list-registered-configs",
        value:
          "`list-registered-configs` - Lists all registered server config files.",
      },
      {
        name: "/testdatabase",
        value: "`testdatabase` - Tests the connection to the bot database.",
      },
    )
    .setColor("Blue");

  await ctx.interaction.reply({ embeds: [embed] });
};
