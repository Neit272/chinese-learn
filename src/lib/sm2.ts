export interface SM2State {
  ease: number;
  interval: number;
  repetitions: number;
  nextReview: Date;
}

export function calculateSM2(
  quality: number,
  prev: SM2State
): SM2State {
  const q = Math.max(0, Math.min(5, Math.round(quality)));
  const { ease, interval, repetitions } = prev;

  let newEase = ease;
  let newInterval: number;
  let newRepetitions: number;

  if (q >= 3) {
    if (repetitions === 0) {
      newInterval = 1;
    } else if (repetitions === 1) {
      newInterval = 6;
    } else {
      newInterval = Math.round(interval * ease);
    }
    newRepetitions = repetitions + 1;
  } else {
    newInterval = 1;
    newRepetitions = 0;
  }

  newEase = ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  if (newEase < 1.3) newEase = 1.3;

  const nextReview = new Date();
  nextReview.setDate(nextReview.getDate() + newInterval);

  return {
    ease: Math.round(newEase * 100) / 100,
    interval: newInterval,
    repetitions: newRepetitions,
    nextReview,
  };
}

export function getQualityFromSwipe(direction: "left" | "right"): number {
  return direction === "right" ? 4 : 1;
}
