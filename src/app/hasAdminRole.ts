import connectMongo from "./mongo";

// Structural type: CommandKit resolves a different discord.js copy than this project.
type GuildInteraction = {
  guildId: string | null;
  member: { roles: unknown } | null;
};

export default async function hasAdminRole(
  interaction: GuildInteraction,
): Promise<boolean> {
  if (!interaction.guildId) return false;

  const client = await connectMongo();
  const config = await client
    .db("serverLauncher")
    .collection("guild_configs")
    .findOne({ guildId: interaction.guildId });

  const adminRoleId = config?.adminRoleId;
  if (!adminRoleId) return false;

  const roles = interaction.member?.roles as
    | string[]
    | { cache: { has(id: string): boolean } }
    | undefined;
  return Array.isArray(roles)
    ? roles.includes(adminRoleId)
    : !!roles?.cache.has(adminRoleId);
}
