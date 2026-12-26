import { ApplicationCommandOptionType, MessageFlags } from 'discord.js';
import type { Command } from '../command.ts';

// The most messages Discord lets a bot delete at once.
const MAX_MESSAGES = 100;

export default {
  name: 'purge',
  description: 'امسح آخر رسايل في القناة',
  adminOnly: true,
  options: [
    {
      type: ApplicationCommandOptionType.Integer,
      name: 'count',
      description: `عدد الرسايل (من 1 لـ ${MAX_MESSAGES})`,
      required: true,
      minValue: 1,
      maxValue: MAX_MESSAGES,
    },
  ],
  async run(interaction) {
    if (!interaction.inCachedGuild() || !interaction.channel) return;

    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const count = interaction.options.getInteger('count', true);
    // "true" skips messages older than 14 days, which Discord doesn't allow deleting in bulk.
    const deleted = await interaction.channel.bulkDelete(count, true);

    let result = `عدد الرسايل اللي اتمسحت: \`${deleted.size}\``;
    if (deleted.size < count) result += '\nالرسايل الأقدم من 14 يوم مينفعش تتمسح.';
    await interaction.editReply(result);
  },
} satisfies Command;
