import { fileURLToPath } from 'node:url';
import { EmbedBuilder, MessageFlags } from 'discord.js';
import type { Command } from '../types.ts';
import { EMBED_COLOR, rules } from '../shared/config.ts';
import { alignRight } from '../shared/lib.ts';

const RULES_IMAGE = fileURLToPath(new URL('../../images/rules.png', import.meta.url));
const SEPARATOR_IMAGE = fileURLToPath(new URL('../../images/separator.png', import.meta.url));

export default {
  name: 'rules',
  description: 'ابعت قوانين السيرفر',
  adminOnly: true,
  async run(interaction) {
    if (!interaction.channel?.isSendable()) {
      await interaction.reply({ content: 'مش قادر أبعت في القناة دي', flags: MessageFlags.Ephemeral });
      return;
    }

    // Discord allows 3 seconds to respond, and uploading the image can take longer.
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const imageEmbed = new EmbedBuilder().setColor(EMBED_COLOR).setImage('attachment://rules.png');
    const rulesEmbed = new EmbedBuilder()
      .setColor(EMBED_COLOR)
      .addFields(
        rules.map((rule, i) => ({
          name: alignRight(`${i + 1}. ${rule.title}`),
          value: alignRight(rule.description),
        })),
      )
      .setImage('attachment://separator.png');

    await interaction.channel.send({
      embeds: [imageEmbed, rulesEmbed],
      files: [RULES_IMAGE, SEPARATOR_IMAGE],
    });
    await interaction.editReply('تم إرسال القوانين');
  },
} satisfies Command;
