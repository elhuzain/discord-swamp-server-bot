import { fileURLToPath } from 'node:url';
import { AttachmentBuilder, Client, EmbedBuilder, Events, GatewayIntentBits, Partials } from 'discord.js';
import type { User } from 'discord.js';
import * as config from './config.ts';
import { registerGuessWord } from './games/guess-word/index.ts';

const JOIN_IMAGE = fileURLToPath(new URL('../images/join.png', import.meta.url));

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
  // Without this, leaves are missed for members who aren't in the cache.
  partials: [Partials.GuildMember],
});

async function sendMemberEmbed(
  user: User,
  title: string,
  description: string,
  imagePath?: string,
): Promise<void> {
  const embed = new EmbedBuilder()
    .setColor(config.EMBED_COLOR)
    .setTitle(title)
    .setDescription(description)
    .setThumbnail(user.displayAvatarURL());
  const files: AttachmentBuilder[] = [];

  if (imagePath) {
    files.push(new AttachmentBuilder(imagePath, { name: 'image.png' }));
    embed.setImage('attachment://image.png');
  }

  try {
    const channel = await client.channels.fetch(config.WELCOME_CHANNEL_ID);
    if (!channel?.isSendable()) {
      throw new Error('WELCOME_CHANNEL_ID is not a channel the bot can send messages in');
    }
    await channel.send({ embeds: [embed], files });
  } catch (error) {
    console.error(`Could not send "${title}" embed for ${user.tag}:`, error);
  }
}

client.once(Events.ClientReady, (readyClient) => {
  console.log(`Logged in as ${readyClient.user.tag}`);
});

client.on(Events.GuildMemberAdd, async (member) => {
  console.log(`${member.user.tag} joined`);
  await sendMemberEmbed(member.user, 'أهلاً وسهلاً!', `السيرفر نوّر بيك يا ${member}`, JOIN_IMAGE);
});

client.on(Events.GuildMemberRemove, async (member) => {
  console.log(`${member.user.tag} left`);
  await sendMemberEmbed(member.user, 'مع السلامة!', `هنفتقدك يا **${member.user.tag}**`);
});

registerGuessWord(client);

client.login(process.env.DISCORD_TOKEN);
