// A small seeded random number generator (mulberry32): the same seed gives the
// same game, which is what makes the screenshot scenes repeatable. Nothing in
// the simulation uses Math.random; decoration draws from streams built here.

export function createRandom(seed) {
  let a = seed | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A stable stream of `count` numbers in [0, 1) from one seed, for decoration. */
export function stream(seed, count) {
  const rand = createRandom(seed);
  const out = [];
  for (let i = 0; i < count; i += 1) out.push(rand());
  return out;
}
