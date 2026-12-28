import { EmbedBuilder, Events } from 'discord.js';
import type { Handler } from '../types.ts';
import * as config from '../shared/config.ts';

export default {
  name: Events.GuildMemberRemove,
  async run(member) {
    console.log(`${member.user.tag} left`);

    const embed = new EmbedBuilder()
      .setColor(config.EMBED_COLOR)
      .setTitle('مع السلامة!')
      .setDescription(`هنفتقدك يا **${member.user.tag}**`)
      .setThumbnail(member.user.displayAvatarURL());

    try {
      const channel = await member.client.channels.fetch(config.WELCOME_CHANNEL_ID);
      if (!channel?.isSendable()) {
        throw new Error('WELCOME_CHANNEL_ID is not a channel the bot can send messages in');
      }
      await channel.send({ embeds: [embed] });
    } catch (error) {
      console.error(`Could not send the goodbye message for ${member.user.tag}:`, error);
    }
  },
} satisfies Handler;
