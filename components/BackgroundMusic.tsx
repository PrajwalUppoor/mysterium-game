import { useEffect, useState } from 'react';

export default function BackgroundMusic() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Create audio element with a spooky/mysterious background track
    // Using a free music service or you can add your own track
    const audioElement = new Audio();
    
    // Using a free ambient music URL (you can replace with your own)
    // For now, we'll use a data URI or you can host your own music file
    audioElement.loop = true;
    audioElement.volume = 0.3;
    
    // Try to load a free ambient track (you should replace this with your own hosted file)
    // For now, we'll create a silent audio and let users know they can add music
    setAudio(audioElement);

    return () => {
      if (audioElement) {
        audioElement.pause();
        audioElement.src = '';
      }
    };
  }, []);

  const toggleMusic = () => {
    if (!audio) return;
    
    if (isPlaying) {
      audio.pause();
    } else {
      // You can add your music file here: audio.src = '/music/ambient.mp3';
      // For now, we'll just show the button
      audio.play().catch(() => {
        // If autoplay is blocked, just toggle the state
        console.log('Autoplay blocked');
      });
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <button
      onClick={toggleMusic}
      style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        zIndex: 1000,
        padding: '12px 16px',
        borderRadius: '50%',
        border: 'none',
        background: 'rgba(102, 126, 234, 0.9)',
        color: 'white',
        fontSize: '1.5rem',
        cursor: 'pointer',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)',
        transition: 'transform 0.2s',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'scale(1.1)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'scale(1)';
      }}
      title={isPlaying ? 'Pause Music' : 'Play Music'}
    >
      {isPlaying ? '🔊' : '🔇'}
    </button>
  );
}

