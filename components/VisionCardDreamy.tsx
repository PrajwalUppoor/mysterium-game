import { useEffect, useRef } from 'react';
import styles from './VisionCardDreamy.module.css';

// Props: image - high-res dream artwork; title/desc for accessibility; sound for ambient; highlightType for color scheme
export default function VisionCardDreamy({
  image,
  title,
  description,
  soundUrl,
  highlightType = 'dream', // can be scene, character, object, or dream
  onAppear,
}: {
  image: string;
  title?: string;
  description?: string;
  soundUrl?: string;
  highlightType?: 'location' | 'character' | 'object' | 'dream';
  onAppear?: () => void;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (soundUrl) {
      // Play ambient dream sound when card appears
      audioRef.current = new Audio(soundUrl);
      audioRef.current.loop = true;
      audioRef.current.volume = 0.2;
      audioRef.current.play();
      onAppear?.();
      return () => {
        audioRef.current?.pause();
      };
    }
  }, [soundUrl, onAppear]);
  
  return (
    <div className={`${styles.visionCard} ${styles[highlightType]}`}>
      <div className={styles.visionGlow}></div>
      <img src={image} alt={title || 'Vision card'} className={styles.visionImg} />
      <div className={styles.visionDescCloud}>
        <div className={styles.visionTitle}>{title}</div>
        {description && <div className={styles.visionDesc}>{description}</div>}
      </div>
      {/* Ghostly mist/particle overlays */}
      <div className={styles.mistOverlay}></div>
    </div>
  );
}