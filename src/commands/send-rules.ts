import { fileURLToPath } from 'node:url';
import { EmbedBuilder, MessageFlags } from 'discord.js';
import type { Command } from '../command.ts';
import { EMBED_COLOR, rules } from '../config.ts';

const RULES_IMAGE = fileURLToPath(new URL('../../images/rules.png', import.meta.url));
const SEPARATOR_IMAGE = fileURLToPath(new URL('../../images/separator.png', import.meta.url));

// Starts the line with an invisible right-to-left mark, so Discord aligns it to the right.
function alignRight(text: string): string {
  return `\u200F${text}`;
}

export default {
  name: 'send-rules',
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
    // One embed per rule: embed titles are larger than normal text and, unlike ### headings, can align right.
    const ruleEmbeds = rules.map((rule, i) =>
      new EmbedBuilder()
        .setColor(EMBED_COLOR)
        .setTitle(alignRight(`${i + 1}. ${rule.title}`))
        .setDescription(alignRight(rule.description))
        .setImage('attachment://separator.png'),
    );

    await interaction.channel.send({ embeds: [imageEmbed], files: [RULES_IMAGE] });
    await interaction.channel.send({ embeds: ruleEmbeds, files: [SEPARATOR_IMAGE] });
    await interaction.editReply('تم إرسال القوانين');
  },
} satisfies Command;
