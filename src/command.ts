import type { ChatInputCommandInteraction } from 'discord.js';

export interface Command {
  name: string;
  description: string;
  adminOnly?: boolean;
  run(interaction: ChatInputCommandInteraction): Promise<void>;
}
