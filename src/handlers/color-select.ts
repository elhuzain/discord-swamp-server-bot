import { Events, MessageFlags } from 'discord.js';
import type { StringSelectMenuInteraction } from 'discord.js';
import type { Handler } from '../types.ts';
import { COLOR_SELECT_ID, fetchColorRoles } from '../shared/color-roles.ts';

export default {
  name: Events.InteractionCreate,
  async run(interaction) {
    if (!interaction.isStringSelectMenu() || !interaction.customId.startsWith(COLOR_SELECT_ID)) return;
    if (!interaction.inCachedGuild()) return;

    try {
      await interaction.deferReply({ flags: MessageFlags.Ephemeral });
      await interaction.editReply(await changeColor(interaction));
    } catch (error) {
      console.error(`Could not change the color of ${interaction.user.tag}:`, error);
      await interaction.editReply('حصلت مشكلة، جرب تاني').catch(console.error);
    }
  },
} satisfies Handler;

/** Gives the member the color they picked, in place of their old one. Returns the reply. */
async function changeColor(interaction: StringSelectMenuInteraction<'cached'>): Promise<string> {
  const { member } = interaction;
  const colorRoles = await fetchColorRoles(interaction.guild);

  const newRole = colorRoles.get(interaction.values[0]);
  if (!newRole) return 'اللون ده مبقاش موجود، اختار لون تاني';

  const oldRoles = [...colorRoles.values()].filter((role) => role !== newRole && member.roles.cache.has(role.id));

  // Added before removing, so a failure doesn't leave the member without a color.
  await member.roles.add(newRole);
  // One at a time: removing an array replaces the member's whole role list with a cached one,
  // which may not have the new role yet.
  for (const role of oldRoles) await member.roles.remove(role);

  return `لونك بقى ${newRole}`;
}
