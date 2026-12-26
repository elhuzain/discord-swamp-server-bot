import { readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import {
  AttachmentBuilder,
  Client,
  EmbedBuilder,
  Events,
  GatewayIntentBits,
  MessageFlags,
  Partials,
  PermissionFlagsBits,
} from 'discord.js';
import type { User } from 'discord.js';
import type { Command } from './command.ts';
import * as config from './shared/config.ts';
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
  const description = [
    `السيرفر نوّر بيك يا ${member}`,
    'مبسوطين إنك معانا، والمستنقع بيتك ومطرحك! 🐸',
    '',
    `قبل أي حاجة، ياريت قراية القوانين في <#${config.RULES_CHANNEL_ID}>`,
    `وبعدها مستنيين سلامك علينا في <#${config.GENERAL_CHAT_CHANNEL_ID}>`,
  ].join('\n');
  await sendMemberEmbed(member.user, 'أهلاً وسهلاً!', description, JOIN_IMAGE);
});

client.on(Events.GuildMemberRemove, async (member) => {
  console.log(`${member.user.tag} left`);
  await sendMemberEmbed(member.user, 'مع السلامة!', `هنفتقدك يا **${member.user.tag}**`);
});

registerGuessWord(client);

// Every file in src/commands is a command.
const commands = new Map<string, Command>();
const commandsFolder = new URL('./commands/', import.meta.url);

for (const file of await readdir(commandsFolder)) {
  if (!file.endsWith('.ts')) continue;
  const command: Command | undefined = (await import(new URL(file, commandsFolder).href)).default;
  if (!command?.name || !command.description || typeof command.run !== 'function') {
    throw new Error(`src/commands/${file} must export a name, description and run function`);
  }
  if (commands.has(command.name)) throw new Error(`src/commands/${file}: /${command.name} already exists`);
  commands.set(command.name, command);
}

// Register commands
client.once(Events.ClientReady, async (readyClient) => {
  for (const { name, description, adminOnly, options } of commands.values()) {
    try {
      // Added one by one, because the guess-word game registers its own commands.
      await readyClient.application.commands.create(
        { name, description, options, defaultMemberPermissions: adminOnly ? PermissionFlagsBits.Administrator : null },
        config.GUILD_ID,
      );
    } catch (error) {
      console.error(`Could not register /${name}:`, error);
    }
  }
});

// Handle commands
client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  const command = commands.get(interaction.commandName);
  if (!command) return;

  try {
    if (command.adminOnly && !interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
      await interaction.reply({ content: 'الأمر ده للأدمن بس!', flags: MessageFlags.Ephemeral });
      return;
    }
    await command.run(interaction);
  } catch (error) {
    console.error(`/${command.name} failed:`, error);
    const message = 'حصلت مشكلة، جرب تاني';
    const reply =
      interaction.deferred || interaction.replied
        ? interaction.editReply(message)
        : interaction.reply({ content: message, flags: MessageFlags.Ephemeral });
    await reply.catch(console.error);
  }
});

client.login(process.env.DISCORD_TOKEN);
