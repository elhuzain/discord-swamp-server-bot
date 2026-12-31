import { readdir } from 'node:fs/promises';
import {
  Client,
  Events,
  GatewayIntentBits,
  MessageFlags,
  Partials,
  PermissionFlagsBits,
} from 'discord.js';
import type { Command, Handler } from './types.ts';
import * as config from './shared/config.ts';
import { registerGuessWord } from './features/guess-word/index.ts';
import { registerChatReviver } from './features/chat-reviver/index.ts';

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

client.once(Events.ClientReady, (readyClient) => {
  console.log(`Logged in as ${readyClient.user.tag}`);
});

registerGuessWord(client);
registerChatReviver(client);

// Every file in src/handlers handles one event.
const handlersFolder = new URL('./handlers/', import.meta.url);

for (const file of await readdir(handlersFolder)) {
  if (!file.endsWith('.ts')) continue;
  const handler: Handler | undefined = (await import(new URL(file, handlersFolder).href)).default;
  if (!handler?.name || typeof handler.run !== 'function') {
    throw new Error(`src/handlers/${file} must export a name and run function`);
  }
  // TypeScript can't tell which event a loaded file is for, so the arguments are untyped here.
  client.on(handler.name, handler.run as (...args: any[]) => Promise<void>);
}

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
