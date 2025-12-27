export type PlayerRole = 'ghost' | 'psychic';

export type CardType = 'suspect' | 'location' | 'weapon' | 'vision';

export interface Card {
  id: string;
  type: CardType;
  name: string;
  image?: string;
}

export interface VisionCard extends Card {
  type: 'vision';
  image: string;
  description?: string;
}

export interface Player {
  id: string;
  name: string;
  role: PlayerRole;
  isReady: boolean;
}

export interface GameState {
  id: string;
  code: string;
  players: Player[];
  ghostId: string | null;
  round: number;
  phase: 'waiting' | 'setup' | 'playing' | 'finished' | 'won' | 'lost';
  solution: {
    suspect: string;
    location: string;
    weapon: string;
  } | null;
  visions: Record<string, VisionCard[]>; // playerId -> vision cards
  guesses: Record<string, {
    suspect: string | null;
    location: string | null;
    weapon: string | null;
    isCorrect?: boolean;
  }>;
  maxRounds: number;
  winner?: string; // playerId who won
  correctGuesses?: Record<string, boolean>; // playerId -> has correct guess
}

export interface GameRoom {
  gameState: GameState;
  createdAt: number;
}

