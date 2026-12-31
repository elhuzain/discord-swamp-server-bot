import { Events, type Client, type MessageCreateOptions } from 'discord.js';
import { GENERAL_CHAT_CHANNEL_ID } from '../../shared/config.ts';
import { MESSAGES, type ReviverMessage } from './messages.ts';

const CHECK_INTERVAL_MS = 10 * 60 * 1000;
const POLL_DURATION_HOURS = 1;

/** Regularly posts a conversation starter in the general chat, unless the last message there is from a bot. */
export function registerChatReviver(client: Client): void {
  client.once(Events.ClientReady, (readyClient) => {
    setInterval(async () => {
      try {
        await reviveChat(readyClient);
      } catch (error) {
        console.error('Chat reviver failed:', error);
      }
    }, CHECK_INTERVAL_MS);
  });

  // Temporary: add a message handler to immediately send a revive chat
  client.on(Events.MessageCreate, async (message) => {
    if (message.content === '!revive-chat') {

      await reviveChat(message.client, true);
    }
  });
}

async function reviveChat(client: Client<true>, immediate: boolean = false): Promise<void> {
  const channel = await client.channels.fetch(GENERAL_CHAT_CHANNEL_ID);
  if (!channel?.isSendable()) {
    throw new Error('GENERAL_CHAT_CHANNEL_ID is not a channel the bot can send messages in');
  }

  const lastMessage = (await channel.messages.fetch({ limit: 1 })).first();

  if (lastMessage?.author.bot && !immediate) {
    console.log('Last message in general chat was sent by a bot, skipping revival.');

    return;
  }

  const message = MESSAGES[Math.floor(Math.random() * MESSAGES.length)];

  await channel.send(toDiscordMessage(message));
}

function toDiscordMessage(message: ReviverMessage): MessageCreateOptions {
  switch (message.type) {
    case 'simple':
      return { content: message.content };
    case 'poll':
      return {
        poll: {
          question: { text: message.content.question },
          answers: message.content.options.map((text) => ({ text })),
          duration: POLL_DURATION_HOURS,
          allowMultiselect: false,
        },
      };
  }
}
