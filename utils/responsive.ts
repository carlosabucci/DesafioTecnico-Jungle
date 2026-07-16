export function clamp(min: number, value: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function scale(width: number, factor: number, min: number, max: number) {
  return clamp(min, width * factor, max);
}
