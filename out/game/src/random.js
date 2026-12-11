// Mulberry32: every procedural and tactical roll uses this stream.
export function createRandom(seed) {
 let value = seed >>> 0;
 const random = () => { let t = value += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15,t | 1); t ^= t + Math.imul(t ^ t >>> 7,t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
 random.reset = () => { value = seed >>> 0; };
 return random;
}
