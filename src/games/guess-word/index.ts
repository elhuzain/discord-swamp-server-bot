import { Events, MessageFlags } from 'discord.js';
import type { Client, Message } from 'discord.js';
import { GUILD_ID, icons } from '../../config.ts';
import { Game } from './game.ts';
import { askGemini } from './gemini.ts';

const MAX_QUESTION_WORDS = 10;

const START_MESSAGE = `**اللعبة بدأت!** 🐸
أنا بفكر في كلمة، وعليكم تعرفوها.

**سؤال:** اسألني عن الكلمة وأنا هجاوبك
مثال: \`سؤال: هل هو حيوان؟\`

**خمن:** لو عرفت الكلمة، قول تخمينك
مثال: \`خمن: قطة\``;

const game = new Game();

export function registerGuessWord(client: Client): void {
  client.once(Events.ClientReady, async (readyClient) => {
    await readyClient.application.commands.create({ name: 'خمن', description: 'ابدأ لعبة خمن الكلمة' }, GUILD_ID);
    await readyClient.application.commands.create({ name: 'استسلام', description: 'أنهي اللعبة واكشف الكلمة' }, GUILD_ID);
  });

  client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isChatInputCommand() || interaction.commandName !== 'خمن') return;

    if (!game.canStartGame()) {
      await interaction.reply({ content: 'فيه لعبة شغالة دلوقتي!', flags: MessageFlags.Ephemeral });
      return;
    }

    game.start(interaction.user.id);
    await interaction.reply(START_MESSAGE);
  });

  client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isChatInputCommand() || interaction.commandName !== 'استسلام') return;
    if (!game.isRunning) {
      await interaction.reply({ content: 'مفيش لعبة شغالة دلوقتي!', flags: MessageFlags.Ephemeral });
      return;
    }
    if (interaction.user.id !== game.initiatorId) {
      await interaction.reply({ content: 'اللي بدأ اللعبة بس يقدر ينهيها!', flags: MessageFlags.Ephemeral });
      return;
    }

    game.endGame();
    await interaction.reply(`اللعبة انتهت! الكلمة كانت ${game.secretWord.word}`);
  });

  client.on(Events.MessageCreate, async (message) => {
    if (message.author.bot || !game.isRunning || !message.content.startsWith('خمن:')) return;

    const guess = message.content.slice('خمن:'.length).trim();
    if (!guess) return;

    game.guesses.push(guess);
    const correct = game.isCorrect(guess);
    if (correct) game.endGame();
    await message.reply(correct ? `${icons.check} صح! الكلمة هي ${game.secretWord.word}` : `${icons.x} غلط`).catch(console.error);
  });

  client.on(Events.MessageCreate, handleQuestion);

  client.on(Events.MessageUpdate, async (oldMessage, newMessage) => {
    if (oldMessage.content === newMessage.content) return;
    await handleQuestion(newMessage);
  });
}

async function handleQuestion(message: Message): Promise<void> {
  if (message.author.bot || !game.isRunning || !message.content.startsWith('سؤال:')) return;

  const question = message.content.slice('سؤال:'.length).trim();
  if (!question) return;

  if (question.split(/\s+/).length > MAX_QUESTION_WORDS) {
    await message.reply(`السؤال طويل أوي! آخرك ${MAX_QUESTION_WORDS} كلمات`).catch(console.error);
    return;
  }

  const reply = await message.reply(`جايلك اهو.. ${icons.loading}`).catch(console.error);
  if (!reply) return;

  try {
    const answer = await askGemini(game.secretWord.word, question);
    game.questions.push(question);

    await reply.edit({ content: answer, allowedMentions: { parse: [] } });
  } catch (error) {
    console.error(error);
    await reply.edit('حصلت مشكلة، جرب تاني').catch(console.error);
  }
}
