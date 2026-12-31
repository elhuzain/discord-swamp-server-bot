# Swamp Bot

A Discord bot for a single server, built with [discord.js](https://discord.js.org) and TypeScript.

## Features

- **Welcome and goodbye messages** when members join or leave.
- **Guess the word**, a group game where players question the bot, which answers using Google Gemini.
- **Chat reviver**, which posts questions and "would you rather" polls in the general chat. They come from the [Truth or Dare API](https://api.truthordarebot.xyz) and are translated to Egyptian Arabic using Google Gemini.
- **Color roles**, which members pick from a dropdown to change the color of their name.
- **Server rules**, posted by an admin with one command.
- **Bulk message deletion** for admins.

## Commands

| Command | Who | What it does |
|---|---|---|
| `/خمن` | Everyone | Starts a round of guess the word |
| `/استسلام` | Whoever started the round | Ends the round and reveals the word |
| `/rules` | Admins | Posts the server rules in the current channel |
| `/setup-colors` | Admins | Creates a role for each color in `config.json`, with no permissions. Skips roles that already exist |
| `/send-colors` | Admins | Posts the color picker in the color channel, or updates it if it's already there. Run `/setup-colors` first |
| `/purge count` | Admins | Deletes the last 1 to 100 messages in the channel. Skips messages older than 14 days, which Discord doesn't allow deleting in bulk |

## Setup

You need [Node.js](https://nodejs.org) 22.18 or newer, which runs TypeScript directly, so there is no build step.

### 1. Create the bot

In the [Discord Developer Portal](https://discord.com/developers/applications), create an application, then:

1. Under **Bot**, turn on **Server Members Intent** and **Message Content Intent**. The bot can't log in without them.
2. Invite it to your server with the `bot` and `applications.commands` scopes.
3. Give it these permissions:

| Permission | Where | What it's for |
|---|---|---|
| View Channels | Every channel the bot uses | Seeing the channels and their messages |
| Send Messages | Every channel the bot uses | All of the bot's messages |
| Read Message History | General chat, color channel, and wherever the game or `/purge` is used | Replying to players, checking the last message in the chat, updating the color picker, and finding messages to delete |
| Embed Links | Welcome, rules and color channels | Welcome and goodbye messages, the rules, and the color picker |
| Attach Files | Welcome, rules and color channels | The images in those messages |
| Use External Emojis | Wherever the game is played | The `icons` from `config.json`, if they come from another server |
| Create Polls | General chat | The chat reviver's "would you rather" polls |
| Manage Messages | Wherever `/purge` is used | Deleting messages in bulk |
| Manage Roles | The whole server | Creating the color roles, and giving them to members |

The bot doesn't need the Administrator permission.

For the color roles to work, drag the bot's own role above them in the server's role settings, and drag them above any other colored roles.

### 2. Install

```sh
git clone https://github.com/elhuzain/discord-swamp-server-bot.git
cd discord-swamp-server-bot
npm ci
cp .env.example .env
cp .config.example.json config.json
```

### 3. Configure

Neither file is committed to git.

**`.env`** holds the secrets:

| Key | Where to find it |
|---|---|
| `DISCORD_TOKEN` | Developer Portal > Bot > Reset Token |
| `GEMINI_API_KEY` | [Google AI Studio](https://aistudio.google.com) > API keys |

**`config.json`** holds everything else:

| Key | What it is |
|---|---|
| `CLIENT_ID` | The application ID, from the Developer Portal |
| `GUILD_ID` | Your server's ID |
| `WELCOME_CHANNEL_ID` | The channel for welcome and goodbye messages |
| `RULES_CHANNEL_ID` | The rules channel, linked in the welcome message |
| `GENERAL_CHAT_CHANNEL_ID` | The main chat channel, linked in the welcome message |
| `COLOR_CHANNEL_ID` | The channel where `/send-colors` posts the color picker |
| `EMBED_COLOR` | The color of the bot's embeds, as a hex code |
| `icons` | The emojis used in replies. The bot must be in the server they come from |
| `colors` | The colors `/setup-colors` creates roles for, each with a `name` and a `hex` code |
| `games` | The number of attempts and questions per round |
| `rules` | The title and description of each rule, up to 10 |

To copy IDs, turn on **Developer Mode** in Discord's advanced settings, then right-click a server or channel.

### 4. Run

```sh
npm run start
```

Slash commands are registered each time the bot starts. Restart it after changing the code or `config.json`.

## Project structure

```
images/                 Images used in messages
src/
  index.ts              Starts the bot, loads handlers and commands
  types.ts              The shapes of command and handler files
  commands/             One file per slash command
  handlers/             One file per server event, such as a member joining
  features/
    guess-word/         The game: its commands, messages, state and word list
    chat-reviver/       Posts questions and polls: the timer, the API client and the translation
  shared/               Config, Gemini and helper functions
```

## Adding a command

Create a file in `src/commands/` and restart the bot. It is loaded automatically.

```ts
import type { Command } from '../types.ts';

export default {
  name: 'ping',
  description: 'بيرد عليك',
  async run(interaction) {
    await interaction.reply('pong!');
  },
} satisfies Command;
```

Two fields are optional: `adminOnly: true` limits the command to admins, and `options` adds inputs, as in `purge.ts`.
