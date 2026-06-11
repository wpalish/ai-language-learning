export interface Card { id: string; word: string; translation: string; easeFactor: number; interval: number; nextReview: number; }
export type Rating = "again" | "hard" | "good" | "easy";
const EASE_DELTA: Record<Rating, number> = { again: -0.2, hard: -0.15, good: 0, easy: 0.15 };
const INTERVAL_MULT: Record<Rating, number> = { again: 0, hard: 0.5, good: 1, easy: 1.5 };
export function reviewCard(card: Card, rating: Rating): Card {
  const ease = Math.max(1.3, card.easeFactor + EASE_DELTA[rating]);
  const interval = rating === "again" ? 1 : Math.max(1, Math.round(card.interval * ease * INTERVAL_MULT[rating]));
  return { ...card, easeFactor: ease, interval, nextReview: Date.now() + interval * 86400000 };
}
export function getDueCards(cards: Card[]): Card[] {
  return cards.filter(c => c.nextReview <= Date.now());
}
