import { Card, VisionCard } from '@/types/game';

// Sample game data - in a real game, you'd have more cards
export const SUSPECTS: Card[] = [
  { id: 'suspect-1', type: 'suspect', name: 'The Butler' },
  { id: 'suspect-2', type: 'suspect', name: 'The Maid' },
  { id: 'suspect-3', type: 'suspect', name: 'The Gardener' },
  { id: 'suspect-4', type: 'suspect', name: 'The Chef' },
  { id: 'suspect-5', type: 'suspect', name: 'The Guest' },
  { id: 'suspect-6', type: 'suspect', name: 'The Doctor' },
];

export const LOCATIONS: Card[] = [
  { id: 'location-1', type: 'location', name: 'Library' },
  { id: 'location-2', type: 'location', name: 'Kitchen' },
  { id: 'location-3', type: 'location', name: 'Garden' },
  { id: 'location-4', type: 'location', name: 'Bedroom' },
  { id: 'location-5', type: 'location', name: 'Study' },
  { id: 'location-6', type: 'location', name: 'Dining Room' },
];

export const WEAPONS: Card[] = [
  { id: 'weapon-1', type: 'weapon', name: 'Candlestick' },
  { id: 'weapon-2', type: 'weapon', name: 'Knife' },
  { id: 'weapon-3', type: 'weapon', name: 'Rope' },
  { id: 'weapon-4', type: 'weapon', name: 'Poison' },
  { id: 'weapon-5', type: 'weapon', name: 'Revolver' },
  { id: 'weapon-6', type: 'weapon', name: 'Axe' },
];

// Vision cards with dream-like mystical representations
export const VISION_CARDS: VisionCard[] = [
  { id: 'vision-1', type: 'vision', name: 'Moonlight', image: '🌙', description: 'A pale moon in the midnight sky' },
  { id: 'vision-2', type: 'vision', name: 'Crystal Ball', image: '🔮', description: 'Mysterious visions swirl within' },
  { id: 'vision-3', type: 'vision', name: 'Phantom', image: '👻', description: 'An ethereal presence lingers' },
  { id: 'vision-4', type: 'vision', name: 'Candle', image: '🕯️', description: 'Flickering flame in darkness' },
  { id: 'vision-5', type: 'vision', name: 'Waves', image: '🌊', description: 'Turbulent waters flow' },
  { id: 'vision-6', type: 'vision', name: 'Flame', image: '🔥', description: 'Burning passion and intensity' },
  { id: 'vision-7', type: 'vision', name: 'Forest', image: '🌲', description: 'Ancient trees whisper secrets' },
  { id: 'vision-8', type: 'vision', name: 'Lightning', image: '⚡', description: 'Sudden revelation strikes' },
  { id: 'vision-9', type: 'vision', name: 'Flower', image: '🌺', description: 'Beauty hides in shadows' },
  { id: 'vision-10', type: 'vision', name: 'Mask', image: '🎭', description: 'Truth behind the disguise' },
  { id: 'vision-11', type: 'vision', name: 'Butterfly', image: '🦋', description: 'Transformation and change' },
  { id: 'vision-12', type: 'vision', name: 'Galaxy', image: '🌌', description: 'Infinite possibilities' },
  { id: 'vision-13', type: 'vision', name: 'Circus', image: '🎪', description: 'Chaos and spectacle' },
  { id: 'vision-14', type: 'vision', name: 'Owl', image: '🦉', description: 'Wisdom in the night' },
  { id: 'vision-15', type: 'vision', name: 'Shooting Star', image: '🌠', description: 'A fleeting moment of clarity' },
  { id: 'vision-16', type: 'vision', name: 'Skull', image: '💀', description: 'Death and finality' },
  { id: 'vision-17', type: 'vision', name: 'Rose', image: '🌹', description: 'Love and betrayal' },
  { id: 'vision-18', type: 'vision', name: 'Key', image: '🗝️', description: 'The answer lies within' },
  { id: 'vision-19', type: 'vision', name: 'Clock', image: '🕐', description: 'Time is running out' },
  { id: 'vision-20', type: 'vision', name: 'Mirror', image: '🪞', description: 'Reflections of truth' },
];

export function generateGameCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

export function getRandomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

