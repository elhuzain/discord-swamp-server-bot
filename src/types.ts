import type { ApplicationCommandOptionData, ChatInputCommandInteraction, ClientEvents } from 'discord.js';

export interface Command {
  name: string;
  description: string;
  adminOnly?: boolean;
  options?: ApplicationCommandOptionData[];
  run(interaction: ChatInputCommandInteraction): Promise<void>;
}

// The event name decides which arguments run() receives.
export type Handler = {
  [Name in keyof ClientEvents]: {
    name: Name;
    run(...args: ClientEvents[Name]): Promise<void>;
  };
}[keyof ClientEvents];
