import { useState, useEffect } from 'react';
import { GameState, Player } from '@/types/game';
import { SUSPECTS, LOCATIONS, WEAPONS } from '@/lib/gameData';
import VisionCard from '@/components/VisionCard';
import styles from '@/styles/Game.module.css';

interface PsychicViewProps {
  gameState: GameState;
  currentPlayer: Player;
  socket: any;
}

export default function PsychicView({ gameState, currentPlayer, socket }: PsychicViewProps) {
  const [selectedSuspect, setSelectedSuspect] = useState<string | null>(
    gameState.guesses[currentPlayer.id]?.suspect || null
  );
  const [selectedLocation, setSelectedLocation] = useState<string | null>(
    gameState.guesses[currentPlayer.id]?.location || null
  );
  const [selectedWeapon, setSelectedWeapon] = useState<string | null>(
    gameState.guesses[currentPlayer.id]?.weapon || null
  );

  const receivedVisions = gameState.visions[currentPlayer.id] || [];
  const currentGuess = gameState.guesses[currentPlayer.id];
  const isCorrect = currentGuess?.isCorrect;

  useEffect(() => {
    if (currentGuess) {
      setSelectedSuspect(currentGuess.suspect);
      setSelectedLocation(currentGuess.location);
      setSelectedWeapon(currentGuess.weapon);
    }
  }, [currentGuess]);

  const handleMakeGuess = () => {
    socket.emit('make-guess', {
      gameId: gameState.id,
      playerId: currentPlayer.id,
      suspect: selectedSuspect,
      location: selectedLocation,
      weapon: selectedWeapon,
    });
  };

  const canSubmit = selectedSuspect && selectedLocation && selectedWeapon;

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
          <h2 className={styles.sectionTitle}>🔮 Your Vision Cards</h2>
          {receivedVisions.length > 0 ? (
            <div className={styles.visionCards}>
              {receivedVisions.map((vision) => (
                <VisionCard
                  key={vision.id}
                  vision={vision}
                  size="large"
                />
              ))}
            </div>
          ) : (
            <div className={styles.waitingMessage}>
              <p>Waiting for the ghost to send you vision cards...</p>
              <div className={styles.loadingSpinner}>🔮</div>
            </div>
          )}
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Make Your Guess</h2>
          <p style={{ marginBottom: '20px', color: '#666' }}>
            Use the vision cards to guess the suspect, location, and weapon
          </p>

          <div className={styles.guessSection}>
            <div className={styles.guessGroup}>
              <div className={styles.guessGroupTitle}>Suspect</div>
              <div className={styles.guessOptions}>
                {SUSPECTS.map((suspect) => (
                  <div
                    key={suspect.id}
                    className={`${styles.guessOption} ${
                      selectedSuspect === suspect.id ? styles.selected : ''
                    }`}
                    onClick={() => setSelectedSuspect(suspect.id)}
                  >
                    {suspect.name}
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.guessGroup}>
              <div className={styles.guessGroupTitle}>Location</div>
              <div className={styles.guessOptions}>
                {LOCATIONS.map((location) => (
                  <div
                    key={location.id}
                    className={`${styles.guessOption} ${
                      selectedLocation === location.id ? styles.selected : ''
                    }`}
                    onClick={() => setSelectedLocation(location.id)}
                  >
                    {location.name}
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.guessGroup}>
              <div className={styles.guessGroupTitle}>Weapon</div>
              <div className={styles.guessOptions}>
                {WEAPONS.map((weapon) => (
                  <div
                    key={weapon.id}
                    className={`${styles.guessOption} ${
                      selectedWeapon === weapon.id ? styles.selected : ''
                    }`}
                    onClick={() => setSelectedWeapon(weapon.id)}
                  >
                    {weapon.name}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {isCorrect && (
            <div className={styles.correctMessage}>
              <h3>🎉 Correct! You solved the mystery! 🎉</h3>
            </div>
          )}

          <button
            onClick={handleMakeGuess}
            disabled={!canSubmit || isCorrect}
            className={styles.button}
          >
            {isCorrect ? 'Already Correct!' : 'Submit Guess'}
          </button>

          {canSubmit && !isCorrect && (
            <p style={{ marginTop: '10px', color: '#666' }}>
              Your guess: {SUSPECTS.find(s => s.id === selectedSuspect)?.name}, {' '}
              {LOCATIONS.find(l => l.id === selectedLocation)?.name}, {' '}
              {WEAPONS.find(w => w.id === selectedWeapon)?.name}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

