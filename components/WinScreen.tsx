import { GameState, Player } from '@/types/game';
import { SUSPECTS, LOCATIONS, WEAPONS } from '@/lib/gameData';
import styles from '@/styles/Game.module.css';

interface WinScreenProps {
  gameState: GameState;
  currentPlayer: Player;
}

export default function WinScreen({ gameState, currentPlayer }: WinScreenProps) {
  const solutionSuspect = SUSPECTS.find(s => s.id === gameState.solution?.suspect);
  const solutionLocation = LOCATIONS.find(l => l.id === gameState.solution?.location);
  const solutionWeapon = WEAPONS.find(w => w.id === gameState.solution?.weapon);

  const isWinner = currentPlayer.role === 'psychic' && gameState.correctGuesses?.[currentPlayer.id];

  return (
    <div className={styles.winScreen}>
      <div className={styles.winContent}>
        {gameState.phase === 'won' ? (
          <>
            <div className={styles.winAnimation}>
              <h1 className={styles.winTitle}>🎉 Mystery Solved! 🎉</h1>
              <p className={styles.winSubtitle}>
                {isWinner 
                  ? 'Congratulations! You solved the mystery!' 
                  : 'The psychics have solved the mystery!'}
              </p>
            </div>
            
            <div className={styles.solutionReveal}>
              <h2>The Solution Was:</h2>
              <div className={styles.solutionCard}>
                <p><strong>Suspect:</strong> {solutionSuspect?.name}</p>
                <p><strong>Location:</strong> {solutionLocation?.name}</p>
                <p><strong>Weapon:</strong> {solutionWeapon?.name}</p>
              </div>
            </div>

            <div className={styles.playersResults}>
              <h3>Results:</h3>
              {gameState.players
                .filter(p => p.role === 'psychic')
                .map((player) => {
                  const guess = gameState.guesses[player.id];
                  const isCorrect = guess?.isCorrect;
                  return (
                    <div key={player.id} className={`${styles.playerResult} ${isCorrect ? styles.correct : styles.incorrect}`}>
                      <strong>{player.name}:</strong> {isCorrect ? '✅ Correct!' : '❌ Incorrect'}
                    </div>
                  );
                })}
            </div>
          </>
        ) : (
          <>
            <h1 className={styles.loseTitle}>⏰ Time Ran Out</h1>
            <p className={styles.loseSubtitle}>The mystery remains unsolved...</p>
            
            <div className={styles.solutionReveal}>
              <h2>The Solution Was:</h2>
              <div className={styles.solutionCard}>
                <p><strong>Suspect:</strong> {solutionSuspect?.name}</p>
                <p><strong>Location:</strong> {solutionLocation?.name}</p>
                <p><strong>Weapon:</strong> {solutionWeapon?.name}</p>
              </div>
            </div>
          </>
        )}
        
        <button
          onClick={() => window.location.href = '/'}
          className={styles.button}
          style={{ marginTop: '30px' }}
        >
          Play Again
        </button>
      </div>
    </div>
  );
}

