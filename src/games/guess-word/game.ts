import { WORDS } from './words.ts';
import type { Word } from './words.ts';

export class Game {
  isRunning = false;
  initiatorId = '';
  secretWord: Word = this.pickWord();
  attempts = 0;
  questions = 0;
  guesses: string[] = [];

  canStartGame(): boolean {
    return !this.isRunning;
  }

  start(initiatorId: string): void {
    this.isRunning = true;
    this.initiatorId = initiatorId;
    this.secretWord = this.pickWord();
  }

  endGame(): void {
    this.isRunning = false;
    this.initiatorId = '';
    this.attempts = 0;
    this.questions = 0;
    this.guesses = [];
  }

  pickWord(): Word {
    return WORDS[Math.floor(Math.random() * WORDS.length)];
  }

  isCorrect(guess: string): boolean {
    return guess === this.secretWord.word || this.secretWord.aliases.includes(guess);
  }
}
