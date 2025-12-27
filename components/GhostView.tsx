import { useState, useEffect } from 'react';
import { GameState, Player } from '@/types/game';
import { VISION_CARDS, SUSPECTS, LOCATIONS, WEAPONS } from '@/lib/gameData';
import VisionCard from '@/components/VisionCard';
import styles from '@/styles/Game.module.css';

interface GhostViewProps {
  gameState: GameState;
  currentPlayer: Player;
  socket: any;
}

export default function GhostView({ gameState, currentPlayer, socket }: GhostViewProps) {
  const [selectedVisions, setSelectedVisions] = useState<string[]>([]);
  const [targetPlayerId, setTargetPlayerId] = useState<string | null>(null);

  const psychicPlayers = gameState.players.filter(p => p.role === 'psychic');

  useEffect(() => {
    if (psychicPlayers.length > 0 && !targetPlayerId) {
      setTargetPlayerId(psychicPlayers[0].id);
    }
  }, [psychicPlayers.length, targetPlayerId]);

  const handleVisionSelect = (visionId: string) => {
    setSelectedVisions((prev) =>
      prev.includes(visionId)
        ? prev.filter((id) => id !== visionId)
        : [...prev, visionId]
    );
  };

  const handleSendVision = () => {
    if (targetPlayerId && selectedVisions.length > 0) {
      socket.emit('send-vision', {
        gameId: gameState.id,
        playerId: currentPlayer.id,
        targetPlayerId: targetPlayerId,
        visionCardIds: selectedVisions,
      });
      setSelectedVisions([]);
    }
  };

  if (!gameState.solution) {
    return <div className={styles.loading}>Loading game...</div>;
  }

  const solutionSuspect = SUSPECTS.find(s => s.id === gameState.solution!.suspect);
  const solutionLocation = LOCATIONS.find(l => l.id === gameState.solution!.location);
  const solutionWeapon = WEAPONS.find(w => w.id === gameState.solution!.weapon);

  return (
    <div>
      <div className={styles.gameHeader}>
        <div>
          <div className={styles.gameCode}>Game Code: {gameState.code}</div>
          <p style={{ marginTop: '10px', color: '#666' }}>Round {gameState.round}</p>
        </div>
        <div className={styles.playersList}>
          {gameState.players.map((player) => (
            <div
              key={player.id}
              className={`${styles.playerBadge} ${styles[player.role]}`}
            >
              {player.name} {player.role === 'ghost' ? '👻' : '🔮'}
            </div>
          ))}
        </div>
      </div>

      <div className={styles.gameBoard}>
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>🔍 The Solution (Only you can see this)</h2>
          <div style={{ background: '#f0f4ff', padding: '20px', borderRadius: '10px', marginBottom: '20px' }}>
            <p><strong>Suspect:</strong> {solutionSuspect?.name}</p>
            <p><strong>Location:</strong> {solutionLocation?.name}</p>
            <p><strong>Weapon:</strong> {solutionWeapon?.name}</p>
          </div>
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Send Vision Cards</h2>
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold' }}>
              Select Psychic:
            </label>
            <select
              value={targetPlayerId || ''}
              onChange={(e) => setTargetPlayerId(e.target.value)}
              style={{
                padding: '10px',
                borderRadius: '8px',
                border: '2px solid #e0e0e0',
                fontSize: '1rem',
                width: '100%',
                maxWidth: '300px',
              }}
            >
              {psychicPlayers.map((player) => (
                <option key={player.id} value={player.id}>
                  {player.name}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.cardsGrid}>
            {VISION_CARDS.map((vision) => (
              <VisionCard
                key={vision.id}
                vision={vision}
                isSelected={selectedVisions.includes(vision.id)}
                onClick={() => handleVisionSelect(vision.id)}
                size="medium"
              />
            ))}
          </div>

          {selectedVisions.length > 0 && (
            <div>
              <p style={{ marginBottom: '10px' }}>
                Selected {selectedVisions.length} vision card(s)
              </p>
              <button
                onClick={handleSendVision}
                className={styles.button}
              >
                Send Vision to {psychicPlayers.find(p => p.id === targetPlayerId)?.name}
              </button>
            </div>
          )}
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Psychic Guesses</h2>
          {psychicPlayers.map((player) => {
            const guess = gameState.guesses[player.id];
            if (!guess) return null;

            const isCorrect = guess.isCorrect;
            return (
              <div 
                key={player.id} 
                className={`${styles.guessDisplay} ${isCorrect ? styles.correctGuess : ''}`}
              >
                <strong>{player.name}:</strong>
                {isCorrect && <span className={styles.correctBadge}>✅ Correct!</span>}
                <div style={{ marginTop: '10px' }}>
                  <p className={guess.suspect === gameState.solution?.suspect ? styles.correct : ''}>
                    Suspect: {guess.suspect ? SUSPECTS.find(s => s.id === guess.suspect)?.name : 'Not guessed'}
                  </p>
                  <p className={guess.location === gameState.solution?.location ? styles.correct : ''}>
                    Location: {guess.location ? LOCATIONS.find(l => l.id === guess.location)?.name : 'Not guessed'}
                  </p>
                  <p className={guess.weapon === gameState.solution?.weapon ? styles.correct : ''}>
                    Weapon: {guess.weapon ? WEAPONS.find(w => w.id === guess.weapon)?.name : 'Not guessed'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

