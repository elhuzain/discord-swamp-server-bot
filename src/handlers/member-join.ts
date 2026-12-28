import { fileURLToPath } from 'node:url';
import { AttachmentBuilder, EmbedBuilder, Events } from 'discord.js';
import type { Handler } from '../types.ts';
import * as config from '../shared/config.ts';

const JOIN_IMAGE = fileURLToPath(new URL('../../images/join.png', import.meta.url));

export default {
  name: Events.GuildMemberAdd,
  async run(member) {
    console.log(`${member.user.tag} joined`);

    const description = [
      `السيرفر نوّر بيك يا ${member}`,
      'مبسوطين إنك معانا، والمستنقع بيتك ومطرحك! 🐸',
      '',
      `قبل أي حاجة، ياريت قراية القوانين في <#${config.RULES_CHANNEL_ID}>`,
      `وبعدها مستنيين سلامك علينا في <#${config.GENERAL_CHAT_CHANNEL_ID}>`,
    ].join('\n');

    const embed = new EmbedBuilder()
      .setColor(config.EMBED_COLOR)
      .setTitle('أهلاً وسهلاً!')
      .setDescription(description)
      .setThumbnail(member.user.displayAvatarURL())
      .setImage('attachment://image.png');
    const image = new AttachmentBuilder(JOIN_IMAGE, { name: 'image.png' });

    try {
      const channel = await member.client.channels.fetch(config.WELCOME_CHANNEL_ID);
      if (!channel?.isSendable()) {
        throw new Error('WELCOME_CHANNEL_ID is not a channel the bot can send messages in');
      }
      await channel.send({ embeds: [embed], files: [image] });
    } catch (error) {
      console.error(`Could not send the welcome message for ${member.user.tag}:`, error);
    }
  },
} satisfies Handler;
