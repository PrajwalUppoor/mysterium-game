import { VisionCard as VisionCardType } from '@/types/game';
import styles from '@/styles/VisionCard.module.css';

interface VisionCardProps {
  vision: VisionCardType;
  isSelected?: boolean;
  onClick?: () => void;
  size?: 'small' | 'medium' | 'large';
}

export default function VisionCard({ vision, isSelected, onClick, size = 'medium' }: VisionCardProps) {
  return (
    <div
      className={`${styles.visionCard} ${styles[size]} ${isSelected ? styles.selected : ''} ${onClick ? styles.clickable : ''}`}
      onClick={onClick}
    >
      <div className={styles.cardGlow}></div>
      <div className={styles.cardContent}>
        <div className={styles.cardImage}>{vision.image}</div>
        {vision.description && (
          <div className={styles.cardDescription}>{vision.description}</div>
        )}
      </div>
      <div className={styles.cardShimmer}></div>
    </div>
  );
}

