import config from '../../config.json' with { type: 'json' };

export const { CLIENT_ID, GUILD_ID, WELCOME_CHANNEL_ID, RULES_CHANNEL_ID, GENERAL_CHAT_CHANNEL_ID, COLOR_CHANNEL_ID, icons, colors, games, rules } = config;

// Stored as a hex string in config.json; discord.js takes a number.
export const EMBED_COLOR = Number.parseInt(config.EMBED_COLOR.replace('#', ''), 16);
