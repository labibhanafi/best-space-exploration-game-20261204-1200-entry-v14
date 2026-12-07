// CHOIRLIGHT — one seeded random stream for the whole game.
//
// Every roll the game makes (bearing error, chorus drift, work yields,
// Hush damage) draws from a single mulberry32 stream seeded at creation,
// so a seed always plays the same Reach. The stream keeps its state in a
// plain object ({ a }) so a save slot can snapshot it and recall it
// exactly. Nothing here touches Math.random.

export function createStream(seed) {
  return { a: seed >>> 0 };
}

export function nextFloat(stream) {
  stream.a = (stream.a + 0x6d2b79f5) | 0;
  let t = Math.imul(stream.a ^ (stream.a >>> 15), 1 | stream.a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function pick(stream, list) {
  return list[Math.floor(nextFloat(stream) * list.length)];
}

export function between(stream, lo, hi) {
  return lo + nextFloat(stream) * (hi - lo);
}
