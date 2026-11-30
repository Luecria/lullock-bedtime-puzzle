// Stable little stars; decoration never influences the puzzle.
export function createRandom(seed = 19) {
  let value = seed >>> 0;
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}
export function createStars(seed) {
  const random = createRandom(seed);
  return Array.from({ length: 76 }, () => ({ x: random() * 1280, y: random() * 640, size: .4 + random() * 1.2, alpha: .12 + random() * .3 }));
}
