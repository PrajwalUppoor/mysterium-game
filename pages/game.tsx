import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/router';
import { getSocket, disconnectSocket } from '@/lib/socket';
import { GameState, Player } from '@/types/game';
import GhostView from '@/components/GhostView';
import PsychicView from '@/components/PsychicView';
import LobbyView from '@/components/LobbyView';
import WinScreen from '@/components/WinScreen';
import BackgroundMusic from '@/components/BackgroundMusic';
import styles from '@/styles/Game.module.css';

export default function GamePage() {
  const router = useRouter();
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
  const [socket, setSocket] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<string>('Connecting...');
  const hasEmittedActionRef = useRef(false);

  useEffect(() => {
    // Wait for router to be ready
    if (!router.isReady) {
      return;
    }

    const { action, name, code } = router.query;
    
    if (!action || !name) {
      setError('Missing game parameters. Please go back and try again.');
      return;
    }

    const socketInstance = getSocket();
    setSocket(socketInstance);

    // Function to emit game action (only once)
    const emitGameAction = () => {
      if (hasEmittedActionRef.current) {
        console.log('Already emitted game action, skipping');
        return;
      }
      
      if (action === 'create') {
        console.log('Emitting create-game');
        hasEmittedActionRef.current = true;
        socketInstance.emit('create-game', { playerName: String(name) });
      } else if (action === 'join' && code) {
        console.log('Emitting join-game');
        hasEmittedActionRef.current = true;
        socketInstance.emit('join-game', { gameCode: String(code), playerName: String(name) });
      }
    };

    // Set up connection handler
    const handleConnect = () => {
      console.log('Socket connected');
      setConnectionStatus('Connected');
      emitGameAction();
    };

    // If already connected, emit immediately
    if (socketInstance.connected) {
      handleConnect();
    } else {
      // Otherwise wait for connection
      socketInstance.once('connect', handleConnect);
    }

    // Also listen for future connections (reconnections)
    socketInstance.on('connect', () => {
      setConnectionStatus('Connected');
    });

    socketInstance.on('disconnect', () => {
      console.log('Socket disconnected');
      setConnectionStatus('Disconnected');
      if (gameState) {
        setError('Connection lost. Please refresh the page.');
      }
    });

    socketInstance.on('connect_error', (err) => {
      console.error('Connection error:', err);
      setConnectionStatus('Connection failed');
      setError('Failed to connect. Please check your connection and try again.');
    });

    socketInstance.on('reconnect', () => {
      console.log('Socket reconnected');
      setConnectionStatus('Reconnected');
      // Retry the game action
      emitGameAction();
    });

    socketInstance.on('reconnect_attempt', () => {
      setConnectionStatus('Reconnecting...');
    });

    socketInstance.on('error', ({ message }: { message: string }) => {
      setError(message);
    });

    // Timeout after 30 seconds if no response (increased for mobile)
    // Only show timeout if socket is actually disconnected AND no game state received
    let timeoutId: NodeJS.Timeout;
    
    const clearConnectionTimeout = () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = undefined as any;
      }
    };

    // Set timeout that checks connection status
    timeoutId = setTimeout(() => {
      // Only show timeout if:
      // 1. No game state received yet
      // 2. No error already shown
      // 3. Socket is not connected
      if (!gameState && !error) {
        const isConnected = socketInstance && socketInstance.connected;
        if (!isConnected) {
          setError('Connection timeout. Please check your connection and try again.');
        }
      }
    }, 30000);

    socketInstance.on('game-created', (game: GameState) => {
      console.log('Game created:', game);
      clearConnectionTimeout();
      setGameState(game);
      setCurrentPlayer(game.players.find(p => p.role === 'ghost') || null);
    });

    socketInstance.on('game-joined', (game: GameState) => {
      console.log('Game joined:', game);
      clearConnectionTimeout();
      setGameState(game);
      const playerName = String(name);
      const player = game.players.find(p => p.name === playerName) || null;
      setCurrentPlayer(player);
    });

    socketInstance.on('game-state', (game: GameState) => {
      // Clear timeout on first game state received
      if (!gameState) {
        clearConnectionTimeout();
      }
      setGameState(game);
      setCurrentPlayer((prevPlayer) => {
        if (prevPlayer) {
          const updatedPlayer = game.players.find(p => p.id === prevPlayer.id);
          return updatedPlayer || prevPlayer;
        }
        // If no previous player, try to find by name
        const playerName = String(name);
        return game.players.find(p => p.name === playerName) || null;
      });
    });

    socketInstance.on('join-error', ({ message }: { message: string }) => {
      clearConnectionTimeout();
      setError(message);
      setTimeout(() => {
        router.push('/');
      }, 3000);
    });

    socketInstance.on('code-rotated', ({ oldCode, newCode, message }: { oldCode: string, newCode: string, message: string }) => {
      console.log('Code rotated:', oldCode, '->', newCode);
      // Update game state will come via game-state event
      // But we can show a notification if needed
      if (gameState) {
        // Code will be updated in next game-state event
      }
    });

    return () => {
      clearConnectionTimeout();
      // Remove event listeners to prevent duplicates
      socketInstance.off('connect');
      socketInstance.off('disconnect');
      socketInstance.off('connect_error');
      socketInstance.off('reconnect');
      socketInstance.off('reconnect_attempt');
      socketInstance.off('error');
      socketInstance.off('game-created');
      socketInstance.off('game-joined');
      socketInstance.off('game-state');
      socketInstance.off('join-error');
    };
  }, [router.isReady, router.query]);

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>
          <h2>Error: {error}</h2>
          <p>Redirecting to home...</p>
        </div>
      </div>
    );
  }

  if (!router.isReady) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Initializing...</div>
      </div>
    );
  }

  if (!gameState || !currentPlayer) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>
          <div>Loading game...</div>
          <div style={{ marginTop: '20px', fontSize: '0.9rem', opacity: 0.7 }}>
            {connectionStatus}
          </div>
          {socket && !socket.connected && (
            <div style={{ marginTop: '10px', fontSize: '0.8rem', opacity: 0.6 }}>
              If this takes too long, try refreshing the page
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <BackgroundMusic />
      {gameState.phase === 'waiting' && (
        <LobbyView gameState={gameState} currentPlayer={currentPlayer} socket={socket} />
      )}
      {(gameState.phase === 'won' || gameState.phase === 'lost') && (
        <WinScreen gameState={gameState} currentPlayer={currentPlayer} />
      )}
      {gameState.phase === 'playing' && currentPlayer.role === 'ghost' && (
        <GhostView gameState={gameState} currentPlayer={currentPlayer} socket={socket} />
      )}
      {gameState.phase === 'playing' && currentPlayer.role === 'psychic' && (
        <PsychicView gameState={gameState} currentPlayer={currentPlayer} socket={socket} />
      )}
    </div>
  );
}

