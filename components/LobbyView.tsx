import { useState, useEffect } from 'react';
import { GameState, Player } from '@/types/game';
import styles from '@/styles/Game.module.css';

interface LobbyViewProps {
  gameState: GameState;
  currentPlayer: Player;
  socket: any;
}

export default function LobbyView({ gameState, currentPlayer, socket }: LobbyViewProps) {
  const [codeRotationNotice, setCodeRotationNotice] = useState<string | null>(null);
  const allPlayersReady = gameState.players.every(p => p.isReady);
  const canStart = gameState.players.length >= 2 && allPlayersReady && currentPlayer.role === 'ghost';

  useEffect(() => {
    const handleCodeRotated = ({ newCode, message }: { newCode: string, message: string }) => {
      setCodeRotationNotice(`Code updated! New code: ${newCode}`);
      setTimeout(() => {
        setCodeRotationNotice(null);
      }, 10000); // Hide after 10 seconds
    };

    socket?.on('code-rotated', handleCodeRotated);

    return () => {
      socket?.off('code-rotated', handleCodeRotated);
    };
  }, [socket]);

  const handleReady = () => {
    socket.emit('set-ready', {
      gameId: gameState.id,
      playerId: currentPlayer.id,
      isReady: !currentPlayer.isReady,
    });
  };

  const handleStartGame = () => {
    if (canStart) {
      socket.emit('start-game', { gameId: gameState.id });
    }
  };

  return (
    <div>
      {codeRotationNotice && (
        <div style={{
          background: '#4CAF50',
          color: 'white',
          padding: '15px',
          borderRadius: '10px',
          marginBottom: '20px',
          textAlign: 'center',
          fontWeight: 'bold',
          animation: 'fadeIn 0.5s'
        }}>
          🔄 {codeRotationNotice}
        </div>
      )}
      
      <div className={styles.gameHeader}>
        <div>
          <div className={styles.gameCode}>Game Code: {gameState.code}</div>
          <p style={{ marginTop: '10px', color: '#666' }}>
            Share this code with other players
          </p>
          <p style={{ marginTop: '5px', fontSize: '0.85rem', color: '#999' }}>
            Code rotates every 5 minutes for security
          </p>
        </div>
        <div className={styles.playersList}>
          {gameState.players.map((player) => (
            <div
              key={player.id}
              className={`${styles.playerBadge} ${styles[player.role]}`}
            >
              {player.name} {player.role === 'ghost' ? '👻' : '🔮'}
              {player.isReady && ' ✓'}
            </div>
          ))}
        </div>
      </div>

      <div className={styles.gameBoard}>
        <h2 className={styles.sectionTitle}>Waiting for players...</h2>
        <p style={{ marginBottom: '20px', color: '#666' }}>
          {gameState.players.length} player{gameState.players.length !== 1 ? 's' : ''} in game
        </p>

        <div style={{ marginBottom: '20px' }}>
          <button
            onClick={handleReady}
            className={styles.button}
            style={{ marginRight: '10px' }}
          >
            {currentPlayer.isReady ? 'Not Ready' : 'Ready'}
          </button>
        </div>

        {currentPlayer.role === 'ghost' && (
          <div>
            <button
              onClick={handleStartGame}
              disabled={!canStart}
              className={styles.button}
            >
              Start Game
            </button>
            {!canStart && (
              <p style={{ marginTop: '10px', color: '#999' }}>
                {gameState.players.length < 2
                  ? 'Need at least 2 players'
                  : !allPlayersReady
                  ? 'All players must be ready'
                  : ''}
              </p>
            )}
          </div>
        )}

        {currentPlayer.role === 'psychic' && (
          <p style={{ color: '#666' }}>
            Waiting for the ghost to start the game...
          </p>
        )}
      </div>
    </div>
  );
}

