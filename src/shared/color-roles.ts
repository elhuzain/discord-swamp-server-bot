import type { Guild, Role } from 'discord.js';
import { colors } from './config.ts';

// The start of each dropdown's ID, which is followed by its number.
export const COLOR_SELECT_ID = 'color-select';

export function colorRoleName(colorName: string): string {
  return `・${colorName}`;
}

/** The server's color roles by color name, in the order of config.json. Colors without a role are left out. */
export async function fetchColorRoles(guild: Guild): Promise<Map<string, Role>> {
  const roles = await guild.roles.fetch();
  const colorRoles = new Map<string, Role>();
  for (const { name } of colors) {
    const role = roles.find((role) => role.name === colorRoleName(name));
    if (role) colorRoles.set(name, role);
  }
  return colorRoles;
}
