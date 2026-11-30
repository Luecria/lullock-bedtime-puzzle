// A repeatable mulberry32 stream. Randomness only places the quiet sky decoration.
export function createRandom(seed = 19) {
  let word = seed | 0;
  return function random() {
    word = (word + 0x6d2b79f5) | 0;
    let mixed = Math.imul(word ^ (word >>> 15), word | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}
