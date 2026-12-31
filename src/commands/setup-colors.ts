import { MessageFlags, PermissionFlagsBits, type ColorResolvable } from 'discord.js';
import type { Command } from '../types.ts';
import { colorRoleName } from '../shared/color-roles.ts';
import { colors } from '../shared/config.ts';

// Two runs at the same time could each create the same role.
let isRunning = false;

export default {
  name: 'setup-colors',
  description: 'اعمل رولات الألوان',
  adminOnly: true,
  async run(interaction) {
    if (!interaction.inCachedGuild()) return;

    // Creating all the roles takes longer than the 3 seconds Discord allows to respond.
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    if (!interaction.appPermissions.has(PermissionFlagsBits.ManageRoles)) {
      await interaction.editReply('محتاج صلاحية Manage Roles الأول');
      return;
    }

    if (isRunning) {
      await interaction.editReply('الأمر شغال دلوقتي، استنى لما يخلص');
      return;
    }

    let created = 0;
    isRunning = true;
    try {
      // Loads every role into the cache. Roles created below are added to it too.
      await interaction.guild.roles.fetch();

      for (const { name, hex } of colors) {
        const roleName = colorRoleName(name);
        if (interaction.guild.roles.cache.some((role) => role.name === roleName)) continue;

        // Discord treats #000000 as no color, so use the closest one to it.
        const color = hex === '#000000' ? '#000001' : hex;
        await interaction.guild.roles.create({
          name: roleName,
          colors: { primaryColor: color as ColorResolvable },
          // Without this, the role gets the same permissions as @everyone.
          permissions: [],
        });
        created++;
      }
    } finally {
      isRunning = false;
    }

    let result = `عدد الرولات اللي اتعملت: \`${created}\``;
    if (created < colors.length) result += `\nموجودين من قبل كده: \`${colors.length - created}\``;
    await interaction.editReply(result);
  },
} satisfies Command;
