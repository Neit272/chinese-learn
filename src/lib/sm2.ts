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
  const { interval, repetitions } = prev;

  let newInterval: number;
  let newRepetitions: number;

  if (q >= 3) {
    // Known / Passed
    newRepetitions = repetitions + 1;
    if (newRepetitions === 1) {
      newInterval = 1;
    } else if (newRepetitions === 2) {
      newInterval = 3;
    } else if (newRepetitions === 3) {
      newInterval = 7;
    } else {
      newInterval = Math.round(interval * 2);
    }
  } else {
    // Unknown / Failed
    newRepetitions = 0;
    newInterval = 1;
  }

  const nextReview = new Date();
  nextReview.setDate(nextReview.getDate() + newInterval);

  return {
    ease: 2.5, // Simple static ease
    interval: newInterval,
    repetitions: newRepetitions,
    nextReview,
  };
}

export function getQualityFromSwipe(direction: "left" | "right"): number {
  return direction === "right" ? 4 : 1;
}

