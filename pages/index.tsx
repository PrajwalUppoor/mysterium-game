import { useState } from 'react';
import { useRouter } from 'next/router';
import styles from '@/styles/Home.module.css';

export default function Home() {
  const router = useRouter();
  const [playerName, setPlayerName] = useState('');
  const [gameCode, setGameCode] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);

  const handleCreateGame = () => {
    if (!playerName.trim()) {
      alert('Please enter your name');
      return;
    }
    setIsCreating(true);
    router.push({
      pathname: '/game',
      query: { action: 'create', name: playerName },
    });
  };

  const handleJoinGame = () => {
    if (!playerName.trim() || !gameCode.trim()) {
      alert('Please enter your name and game code');
      return;
    }
    setIsJoining(true);
    router.push({
      pathname: '/game',
      query: { action: 'join', name: playerName, code: gameCode.toUpperCase() },
    });
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>🔮 Mysterium</h1>
        <p className={styles.subtitle}>A cooperative mystery game</p>

        <div className={styles.inputGroup}>
          <input
            type="text"
            placeholder="Enter your name"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            className={styles.input}
            onKeyPress={(e) => e.key === 'Enter' && handleCreateGame()}
          />
        </div>

        <div className={styles.buttonGroup}>
          <button
            onClick={handleCreateGame}
            disabled={isCreating || isJoining}
            className={styles.button}
          >
            {isCreating ? 'Creating...' : 'Create Game (Ghost)'}
          </button>
        </div>

        <div className={styles.divider}>
          <span>OR</span>
        </div>

        <div className={styles.inputGroup}>
          <input
            type="text"
            placeholder="Enter game code"
            value={gameCode}
            onChange={(e) => setGameCode(e.target.value.toUpperCase())}
            className={styles.input}
            maxLength={6}
            onKeyPress={(e) => e.key === 'Enter' && handleJoinGame()}
          />
        </div>

        <div className={styles.buttonGroup}>
          <button
            onClick={handleJoinGame}
            disabled={isCreating || isJoining}
            className={styles.button}
          >
            {isJoining ? 'Joining...' : 'Join Game (Psychic)'}
          </button>
        </div>
      </div>
    </div>
  );
}

