import { fileURLToPath } from 'node:url';
import { ActionRowBuilder, EmbedBuilder, MessageFlags, StringSelectMenuBuilder } from 'discord.js';
import type { Command } from '../types.ts';
import { COLOR_SELECT_ID, fetchColorRoles } from '../shared/color-roles.ts';
import { COLOR_CHANNEL_ID, EMBED_COLOR, colors } from '../shared/config.ts';
import { alignRight } from '../shared/lib.ts';

const COLORS_IMAGE = fileURLToPath(new URL('../../images/colors.png', import.meta.url));
const SEPARATOR_IMAGE = fileURLToPath(new URL('../../images/separator.png', import.meta.url));

// The most options Discord allows in a dropdown.
const MAX_OPTIONS = 25;
const COLORS_PER_ROW = 3;

export default {
  name: 'send-colors',
  description: 'ابعت رسالة اختيار الألوان',
  adminOnly: true,
  async run(interaction) {
    if (!interaction.inCachedGuild()) return;

    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const channel = COLOR_CHANNEL_ID ? await interaction.client.channels.fetch(COLOR_CHANNEL_ID) : null;
    if (!channel?.isSendable()) {
      await interaction.editReply('قناة الألوان مش مظبوطة، راجع `COLOR_CHANNEL_ID` في `config.json`');
      return;
    }

    const roles = await fetchColorRoles(interaction.guild);
    if (roles.size < colors.length) {
      await interaction.editReply('فيه ألوان ملهاش رولات، استخدم `/setup-colors` الأول');
      return;
    }

    const imageEmbed = new EmbedBuilder().setColor(EMBED_COLOR).setImage('attachment://colors.png');
    // Role mentions show in the role's color, and don't ping anyone inside an embed.
    const list = [...roles.values()].map((role, i) => `**${i + 1}.** ${role}`);
    // Each field is a column, because an embed can't have more than 25 fields, so one per color doesn't fit.
    const columns = Array.from({ length: COLORS_PER_ROW }, (_, column) => ({
      name: '\u200B', // Discord requires a name, so this one is invisible.
      value: list.filter((_, i) => i % COLORS_PER_ROW === column).join('\n'),
      inline: true,
    }));
    const embed = new EmbedBuilder()
      .setColor(EMBED_COLOR)
      .setTitle(alignRight('اختار لونك 🎨'))
      .addFields(columns)
      .setImage('attachment://separator.png');

    const options = [...roles.keys()].map((name, i) => ({ label: `${i + 1}. ${name}`, value: name }));
    // Split evenly, so 26 colors become 13 and 13 instead of 25 and 1.
    const optionsPerSelect = Math.ceil(options.length / Math.ceil(options.length / MAX_OPTIONS));
    const rows: ActionRowBuilder<StringSelectMenuBuilder>[] = [];
    for (let start = 0; start < options.length; start += optionsPerSelect) {
      const selectOptions = options.slice(start, start + optionsPerSelect);
      const select = new StringSelectMenuBuilder()
        .setCustomId(`${COLOR_SELECT_ID}-${rows.length + 1}`)
        .setPlaceholder(`اختار لون (من ${start + 1} لـ ${start + selectOptions.length})`)
        .addOptions(selectOptions);
      rows.push(new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(select));
    }

    const message = {
      embeds: [imageEmbed, embed],
      files: [COLORS_IMAGE, SEPARATOR_IMAGE],
      components: rows,
    };

    // Update the message from last time, if there is one, so the channel only ever has one.
    const recentMessages = await channel.messages.fetch({ limit: 50 });
    const oldMessage = recentMessages.find(
      ({ author, embeds, components }) =>
        author.id === interaction.client.user.id &&
        embeds.length > 0 &&
        JSON.stringify(components).includes(COLOR_SELECT_ID),
    );
    // The empty list removes the old images, which are uploaded again.
    if (oldMessage) await oldMessage.edit({ ...message, attachments: [] });
    else await channel.send(message);

    let result = oldMessage ? 'تم تحديث رسالة الألوان' : 'تم إرسال رسالة الألوان';
    if ([...roles.values()].some((role) => !role.editable)) {
      result += '\n⚠️ مش هقدر أدي الألوان لحد. اديني صلاحية Manage Roles، وارفع الرول بتاعي فوق رولات الألوان.';
    }
    await interaction.editReply(result);
  },
} satisfies Command;
