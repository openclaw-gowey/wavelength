// Wavelength-style scoring: closer to target = more points.
// Dial spans 180°. Distance 0 = bullseye, >90 = opposite (0 pts).
export const SCORE_LABELS = ['Opposite', 'Far', 'Near', 'Close', 'Bullseye'];

function shortArc(a, b) {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

export function score(guess, target) {
  const diff = shortArc(guess, target);
  if (diff <= 17.5) return 4;
  if (diff <= 35) return 3;
  if (diff <= 52.5) return 2;
  if (diff <= 90) return 1;
  return 0;
}
