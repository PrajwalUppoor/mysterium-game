const { v4: uuidv4 } = require('uuid');

function generateGameCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

function getRandomElement(array) {
  return array[Math.floor(Math.random() * array.length)];
}

// These should match the TypeScript version
const SUSPECTS = [
  { id: 'suspect-1', type: 'suspect', name: 'The Butler' },
  { id: 'suspect-2', type: 'suspect', name: 'The Maid' },
  { id: 'suspect-3', type: 'suspect', name: 'The Gardener' },
  { id: 'suspect-4', type: 'suspect', name: 'The Chef' },
  { id: 'suspect-5', type: 'suspect', name: 'The Guest' },
  { id: 'suspect-6', type: 'suspect', name: 'The Doctor' },
];

const LOCATIONS = [
  { id: 'location-1', type: 'location', name: 'Library' },
  { id: 'location-2', type: 'location', name: 'Kitchen' },
  { id: 'location-3', type: 'location', name: 'Garden' },
  { id: 'location-4', type: 'location', name: 'Bedroom' },
  { id: 'location-5', type: 'location', name: 'Study' },
  { id: 'location-6', type: 'location', name: 'Dining Room' },
];

const WEAPONS = [
  { id: 'weapon-1', type: 'weapon', name: 'Candlestick' },
  { id: 'weapon-2', type: 'weapon', name: 'Knife' },
  { id: 'weapon-3', type: 'weapon', name: 'Rope' },
  { id: 'weapon-4', type: 'weapon', name: 'Poison' },
  { id: 'weapon-5', type: 'weapon', name: 'Revolver' },
  { id: 'weapon-6', type: 'weapon', name: 'Axe' },
];

const VISION_CARDS = [
  { id: 'vision-1', type: 'vision', name: 'Moonlight', image: '🌙', description: 'A pale moon in the midnight sky' },
  { id: 'vision-2', type: 'vision', name: 'Crystal Ball', image: '🔮', description: 'Mysterious visions swirl within' },
  { id: 'vision-3', type: 'vision', name: 'Phantom', image: '👻', description: 'An ethereal presence lingers' },
  { id: 'vision-4', type: 'vision', name: 'Candle', image: '🕯️', description: 'Flickering flame in darkness' },
  { id: 'vision-5', type: 'vision', name: 'Waves', image: '🌊', description: 'Turbulent waters flow' },
  { id: 'vision-6', type: 'vision', name: 'Flame', image: '🔥', description: 'Burning passion and intensity' },
  { id: 'vision-7', type: 'vision', name: 'Forest', image: '🌲', description: 'Ancient trees whisper secrets' },
  { id: 'vision-8', type: 'vision', name: 'Lightning', image: '⚡', description: 'Sudden revelation strikes' },
  { id: 'vision-9', type: 'vision', name: 'Flower', image: '🌺', description: 'Beauty hides in shadows' },
  { id: 'vision-10', type: 'vision', name: 'Mask', image: '🎭', description: 'Truth behind the disguise' },
  { id: 'vision-11', type: 'vision', name: 'Butterfly', image: '🦋', description: 'Transformation and change' },
  { id: 'vision-12', type: 'vision', name: 'Galaxy', image: '🌌', description: 'Infinite possibilities' },
  { id: 'vision-13', type: 'vision', name: 'Circus', image: '🎪', description: 'Chaos and spectacle' },
  { id: 'vision-14', type: 'vision', name: 'Owl', image: '🦉', description: 'Wisdom in the night' },
  { id: 'vision-15', type: 'vision', name: 'Shooting Star', image: '🌠', description: 'A fleeting moment of clarity' },
  { id: 'vision-16', type: 'vision', name: 'Skull', image: '💀', description: 'Death and finality' },
  { id: 'vision-17', type: 'vision', name: 'Rose', image: '🌹', description: 'Love and betrayal' },
  { id: 'vision-18', type: 'vision', name: 'Key', image: '🗝️', description: 'The answer lies within' },
  { id: 'vision-19', type: 'vision', name: 'Clock', image: '🕐', description: 'Time is running out' },
  { id: 'vision-20', type: 'vision', name: 'Mirror', image: '🪞', description: 'Reflections of truth' },
];

class GameManager {
  constructor() {
    this.games = new Map();
    this.codeToGameId = new Map(); // Map old codes to gameId for lookup
    this.gameCodeTimers = new Map(); // Track timers for each game
  }

  createGame(hostName) {
    const gameId = uuidv4();
    const code = generateGameCode();
    
    const host = {
      id: uuidv4(),
      name: hostName,
      role: 'ghost',
      isReady: false,
    };

    const gameState = {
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
      createdAt: Date.now(),
      codeRotatedAt: Date.now(),
    };

    this.games.set(gameId, gameState);
    this.codeToGameId.set(code, gameId);
    
    // Note: Code rotation will be set up by server with callback
    // this.setupCodeRotation(gameId, 300000);
    
    return gameState;
  }

  setupCodeRotation(gameId, interval, onCodeRotated) {
    // Clear existing timer if any
    const existingTimer = this.gameCodeTimers.get(gameId);
    if (existingTimer) {
      clearInterval(existingTimer);
    }

    const timer = setInterval(() => {
      const game = this.games.get(gameId);
      if (!game) {
        clearInterval(timer);
        this.gameCodeTimers.delete(gameId);
        return;
      }

      // Only rotate code if game is in waiting phase
      if (game.phase === 'waiting') {
        const oldCode = game.code;
        const newCode = generateGameCode();
        
        // Remove old code mapping (keep it for a short grace period)
        // We'll keep old code for 1 minute after rotation
        
        // Update game code
        game.code = newCode;
        game.codeRotatedAt = Date.now();
        
        // Add new code mapping
        this.codeToGameId.set(newCode, gameId);
        
        // Keep old code for 1 minute grace period
        setTimeout(() => {
          this.codeToGameId.delete(oldCode);
        }, 60000);
        
        console.log(`Game ${gameId} code rotated from ${oldCode} to ${newCode}`);
        
        // Notify callback if provided
        if (onCodeRotated) {
          onCodeRotated(gameId, oldCode, newCode);
        }
      } else {
        // Game is playing, stop rotation
        clearInterval(timer);
        this.gameCodeTimers.delete(gameId);
      }
    }, interval);

    this.gameCodeTimers.set(gameId, timer);
  }

  stopCodeRotation(gameId) {
    const timer = this.gameCodeTimers.get(gameId);
    if (timer) {
      clearInterval(timer);
      this.gameCodeTimers.delete(gameId);
    }
  }

  joinGame(gameCode, playerName) {
    const game = this.findGameByCode(gameCode);
    if (!game) return null;

    const newPlayer = {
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

  findGameByCode(code) {
    // First try current codes
    for (const game of this.games.values()) {
      if (game.code === code) return game;
    }
    
    // Then try code mapping (for old codes during grace period)
    const gameId = this.codeToGameId.get(code);
    if (gameId) {
      return this.games.get(gameId) || null;
    }
    
    return null;
  }

  getGame(gameId) {
    return this.games.get(gameId) || null;
  }

  startGame(gameId) {
    const game = this.getGame(gameId);
    if (!game || game.players.length < 2) return null;

    // Stop code rotation when game starts
    this.stopCodeRotation(gameId);

    // Generate solution
    game.solution = {
      suspect: getRandomElement(SUSPECTS).id,
      location: getRandomElement(LOCATIONS).id,
      weapon: getRandomElement(WEAPONS).id,
    };

    game.phase = 'playing';
    return game;
  }

  sendVision(gameId, ghostPlayerId, targetPlayerId, visionCardIds) {
    const game = this.getGame(gameId);
    if (!game || game.ghostId !== ghostPlayerId) return null;

    // Map vision card IDs to actual vision card objects
    const visions = visionCardIds.map(id => {
      const visionCard = VISION_CARDS.find(v => v.id === id);
      return visionCard || { id, type: 'vision', name: `Vision ${id}`, image: '🔮', description: 'Mysterious vision' };
    });

    // Store visions for the target psychic player
    game.visions[targetPlayerId] = visions;
    return game;
  }

  makeGuess(gameId, playerId, suspect, location, weapon) {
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
        game.correctGuesses[p.id] = true;
      });
    } else if (game.round >= game.maxRounds) {
      game.phase = 'lost';
    }

    return game;
  }

  checkWinCondition(gameId) {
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
        game.correctGuesses[p.id] = true;
      });
    }

    return game;
  }

  setPlayerReady(gameId, playerId, isReady) {
    const game = this.getGame(gameId);
    if (!game) return null;

    const player = game.players.find(p => p.id === playerId);
    if (player) {
      player.isReady = isReady;
    }

    return game;
  }

  removePlayer(gameId, playerId) {
    const game = this.getGame(gameId);
    if (!game) return;

    game.players = game.players.filter(p => p.id !== playerId);
    delete game.guesses[playerId];
    delete game.visions[playerId];

    if (game.players.length === 0) {
      // Clean up when game is empty
      this.stopCodeRotation(gameId);
      this.codeToGameId.delete(game.code);
      this.games.delete(gameId);
    }
  }
}

// Singleton instance
const gameManager = new GameManager();

module.exports = { gameManager, VISION_CARDS };

