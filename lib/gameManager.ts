import { GameState, Player, PlayerRole } from '@/types/game';
import { generateGameCode, getRandomElement, SUSPECTS, LOCATIONS, WEAPONS } from './gameData';
import { v4 as uuidv4 } from 'uuid';

export class GameManager {
  private games: Map<string, GameState> = new Map();

  createGame(hostName: string): GameState {
    const gameId = uuidv4();
    const code = generateGameCode();
    
    const host: Player = {
      id: uuidv4(),
      name: hostName,
      role: 'ghost',
      isReady: false,
    };

    const gameState: GameState = {
      id: gameId,
      code,
      players: [host],
      ghostId: host.id,
      round: 1,
      phase: 'waiting',
      solution: null,
      visions: {},
      guesses: {},
      maxRounds: 7,
    };

    this.games.set(gameId, gameState);
    return gameState;
  }

  joinGame(gameCode: string, playerName: string): GameState | null {
    const game = this.findGameByCode(gameCode);
    if (!game) return null;

    const newPlayer: Player = {
      id: uuidv4(),
      name: playerName,
      role: 'psychic',
      isReady: false,
    };

    game.players.push(newPlayer);
    game.guesses[newPlayer.id] = {
      suspect: null,
      location: null,
      weapon: null,
    };

    return game;
  }

  findGameByCode(code: string): GameState | null {
    for (const game of this.games.values()) {
      if (game.code === code) return game;
    }
    return null;
  }

  getGame(gameId: string): GameState | null {
    return this.games.get(gameId) || null;
  }

  startGame(gameId: string): GameState | null {
    const game = this.getGame(gameId);
    if (!game || game.players.length < 2) return null;

    // Generate solution
    game.solution = {
      suspect: getRandomElement(SUSPECTS).id,
      location: getRandomElement(LOCATIONS).id,
      weapon: getRandomElement(WEAPONS).id,
    };

    game.phase = 'playing';
    return game;
  }

  sendVision(gameId: string, ghostPlayerId: string, targetPlayerId: string, visionCardIds: string[]): GameState | null {
    const game = this.getGame(gameId);
    if (!game || game.ghostId !== ghostPlayerId) return null;

    // Import VISION_CARDS dynamically to avoid circular dependency issues
    const { VISION_CARDS } = require('./gameData');
    const visions = visionCardIds.map(id => {
      const visionCard = VISION_CARDS.find((v: any) => v.id === id);
      return visionCard || { id, type: 'vision' as const, name: `Vision ${id}`, image: '🔮', description: 'Mysterious vision' };
    });

    // Store visions for the target psychic player
    game.visions[targetPlayerId] = visions;
    return game;
  }

  makeGuess(gameId: string, playerId: string, suspect: string | null, location: string | null, weapon: string | null): GameState | null {
    const game = this.getGame(gameId);
    if (!game || !game.solution) return null;

    // Check if guess is correct
    const isCorrect = game.solution.suspect === suspect &&
                     game.solution.location === location &&
                     game.solution.weapon === weapon;

    game.guesses[playerId] = { suspect, location, weapon, isCorrect };

    // Check if all psychics have correct guesses
    const psychicPlayers = game.players.filter(p => p.role === 'psychic');
    const allCorrect = psychicPlayers.every(psychic => {
      const guess = game.guesses[psychic.id];
      return guess && guess.isCorrect;
    });

    if (allCorrect && psychicPlayers.length > 0) {
      game.phase = 'won';
      game.winner = playerId;
      game.correctGuesses = {};
      psychicPlayers.forEach(p => {
        game.correctGuesses![p.id] = true;
      });
    } else if (game.round >= game.maxRounds) {
      game.phase = 'lost';
    }

    return game;
  }

  checkWinCondition(gameId: string): GameState | null {
    const game = this.getGame(gameId);
    if (!game || !game.solution) return null;

    const psychicPlayers = game.players.filter(p => p.role === 'psychic');
    const allCorrect = psychicPlayers.every(psychic => {
      const guess = game.guesses[psychic.id];
      return guess && guess.isCorrect;
    });

    if (allCorrect && psychicPlayers.length > 0) {
      game.phase = 'won';
      game.correctGuesses = {};
      psychicPlayers.forEach(p => {
        game.correctGuesses![p.id] = true;
      });
    }

    return game;
  }

  setPlayerReady(gameId: string, playerId: string, isReady: boolean): GameState | null {
    const game = this.getGame(gameId);
    if (!game) return null;

    const player = game.players.find(p => p.id === playerId);
    if (player) {
      player.isReady = isReady;
    }

    return game;
  }

  removePlayer(gameId: string, playerId: string): void {
    const game = this.getGame(gameId);
    if (!game) return;

    game.players = game.players.filter(p => p.id !== playerId);
    delete game.guesses[playerId];
    delete game.visions[playerId];

    if (game.players.length === 0) {
      this.games.delete(gameId);
    }
  }
}

// Singleton instance
export const gameManager = new GameManager();

