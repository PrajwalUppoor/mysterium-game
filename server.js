const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { Server } = require('socket.io');

const dev = process.env.NODE_ENV !== 'production';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error occurred handling', req.url, err);
      res.statusCode = 500;
      res.end('internal server error');
    }
  });

  const io = new Server(httpServer, {
    path: '/api/socket',
    cors: {
      origin: process.env.NODE_ENV === 'production' 
        ? (process.env.ALLOWED_ORIGINS?.split(',') || false)
        : '*',
      methods: ['GET', 'POST'],
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  // Import game manager
  const { gameManager } = require('./lib/gameManager');

  // Rate limiting map
  const rateLimitMap = new Map();
  const RATE_LIMIT = 10; // max 10 requests per minute
  const RATE_LIMIT_WINDOW = 60000; // 1 minute

  // Track socket to player/game mapping
  const socketToGame = new Map(); // socketId -> { gameId, playerId }
  const playerToSocket = new Map(); // playerId -> socketId

  function checkRateLimit(socketId) {
    const now = Date.now();
    const userRequests = rateLimitMap.get(socketId) || [];
    const recentRequests = userRequests.filter(time => now - time < RATE_LIMIT_WINDOW);
    
    if (recentRequests.length >= RATE_LIMIT) {
      return false;
    }
    
    recentRequests.push(now);
    rateLimitMap.set(socketId, recentRequests);
    return true;
  }

  function sanitizeInput(input) {
    if (typeof input !== 'string') return '';
    return input.trim().slice(0, 50); // Max 50 characters
  }

  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    socket.on('create-game', ({ playerName }) => {
      if (!checkRateLimit(socket.id)) {
        socket.emit('error', { message: 'Rate limit exceeded' });
        return;
      }
      
      const sanitizedName = sanitizeInput(playerName);
      if (!sanitizedName) {
        socket.emit('error', { message: 'Invalid player name' });
        return;
      }
      
      // Check if this socket already has a game
      const existing = socketToGame.get(socket.id);
      if (existing) {
        const existingGame = gameManager.getGame(existing.gameId);
        if (existingGame) {
          socket.join(existingGame.id);
          socket.emit('game-created', existingGame);
          socket.emit('game-state', existingGame);
          return;
        }
      }
      
      const game = gameManager.createGame(sanitizedName);
      const ghostPlayer = game.players.find(p => p.role === 'ghost');
      
      // Track socket mapping
      socketToGame.set(socket.id, { gameId: game.id, playerId: ghostPlayer.id });
      playerToSocket.set(ghostPlayer.id, socket.id);
      
      // Set up code rotation with notification callback
      gameManager.setupCodeRotation(game.id, 300000, (gameId, oldCode, newCode) => {
        // Notify all players in the game about code rotation
        io.to(gameId).emit('code-rotated', { 
          oldCode, 
          newCode,
          message: 'Game code has been rotated for security. New code: ' + newCode
        });
        // Also send updated game state
        const updatedGame = gameManager.getGame(gameId);
        if (updatedGame) {
          io.to(gameId).emit('game-state', updatedGame);
        }
      });
      
      socket.join(game.id);
      socket.emit('game-created', game);
      socket.emit('game-state', game);
    });

    socket.on('join-game', ({ gameCode, playerName }) => {
      if (!checkRateLimit(socket.id)) {
        socket.emit('join-error', { message: 'Rate limit exceeded' });
        return;
      }
      
      const sanitizedCode = sanitizeInput(gameCode);
      const sanitizedName = sanitizeInput(playerName);
      
      if (!sanitizedCode || !sanitizedName) {
        socket.emit('join-error', { message: 'Invalid game code or player name' });
        return;
      }
      
      const game = gameManager.findGameByCode(sanitizedCode);
      if (!game) {
        socket.emit('join-error', { message: 'Game not found' });
        return;
      }
      
      // Check if player with this name already exists
      let existingPlayer = game.players.find(p => p.name === sanitizedName && p.role === 'psychic');
      
      if (existingPlayer) {
        // Player already exists - rejoin them
        const oldSocketId = playerToSocket.get(existingPlayer.id);
        if (oldSocketId && oldSocketId !== socket.id) {
          // Remove old socket mapping
          socketToGame.delete(oldSocketId);
          const oldSocket = io.sockets.sockets.get(oldSocketId);
          if (oldSocket) {
            oldSocket.leave(game.id);
          }
        }
        
        // Update socket mapping
        socketToGame.set(socket.id, { gameId: game.id, playerId: existingPlayer.id });
        playerToSocket.set(existingPlayer.id, socket.id);
        
        socket.join(game.id);
        socket.emit('game-joined', game);
        io.to(game.id).emit('game-state', game);
        return;
      }
      
      // New player - add them
      const newGame = gameManager.joinGame(sanitizedCode, sanitizedName);
      if (newGame) {
        const newPlayer = newGame.players.find(p => p.name === sanitizedName && p.role === 'psychic');
        if (newPlayer) {
          socketToGame.set(socket.id, { gameId: newGame.id, playerId: newPlayer.id });
          playerToSocket.set(newPlayer.id, socket.id);
        }
        
        socket.join(newGame.id);
        socket.emit('game-joined', newGame);
        io.to(newGame.id).emit('game-state', newGame);
      } else {
        socket.emit('join-error', { message: 'Failed to join game' });
      }
    });

    socket.on('start-game', ({ gameId }) => {
      const game = gameManager.startGame(gameId);
      if (game) {
        io.to(gameId).emit('game-state', game);
      }
    });

    socket.on('send-vision', ({ gameId, playerId, targetPlayerId, visionCardIds }) => {
      const game = gameManager.sendVision(gameId, playerId, targetPlayerId, visionCardIds);
      if (game) {
        io.to(gameId).emit('game-state', game);
      }
    });

    socket.on('make-guess', ({ gameId, playerId, suspect, location, weapon }) => {
      const game = gameManager.makeGuess(gameId, playerId, suspect, location, weapon);
      if (game) {
        io.to(gameId).emit('game-state', game);
      }
    });

    socket.on('set-ready', ({ gameId, playerId, isReady }) => {
      const game = gameManager.setPlayerReady(gameId, playerId, isReady);
      if (game) {
        io.to(gameId).emit('game-state', game);
      }
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
      rateLimitMap.delete(socket.id);
      
      // Handle player disconnection
      const mapping = socketToGame.get(socket.id);
      if (mapping) {
        const { gameId, playerId } = mapping;
        const game = gameManager.getGame(gameId);
        
        if (game) {
          // Only remove player if game is in waiting phase
          // During gameplay, we keep them in case of temporary disconnection
          if (game.phase === 'waiting') {
            gameManager.removePlayer(gameId, playerId);
            playerToSocket.delete(playerId);
            // Notify other players
            io.to(gameId).emit('game-state', game);
          }
        }
        
        socketToGame.delete(socket.id);
      }
    });
  });

  httpServer
    .once('error', (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, '0.0.0.0', () => {
      const os = require('os');
      const networkInterfaces = os.networkInterfaces();
      let localIP = 'YOUR_LOCAL_IP';
      
      // Try to find a local network IP
      for (const interfaceName in networkInterfaces) {
        const addresses = networkInterfaces[interfaceName];
        for (const addr of addresses) {
          if (addr.family === 'IPv4' && !addr.internal && addr.address.startsWith('192.168.')) {
            localIP = addr.address;
            break;
          }
        }
        if (localIP !== 'YOUR_LOCAL_IP') break;
      }
      
      console.log(`> Ready on http://localhost:${port}`);
      console.log(`> Network access: http://${localIP}:${port}`);
      console.log(`> Access from other devices on your local network using the IP above`);
      console.log(`> Make sure all devices are on the same WiFi network`);
    });
});

