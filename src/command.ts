import type { ApplicationCommandOptionData, ChatInputCommandInteraction } from 'discord.js';

export interface Command {
  name: string;
  description: string;
  adminOnly?: boolean;
  options?: ApplicationCommandOptionData[];
  run(interaction: ChatInputCommandInteraction): Promise<void>;
}
