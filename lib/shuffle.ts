export const SHUFFLE_INTERVAL = 5 * 60 * 1000;
export function shuffled<T>(source: readonly T[], random = Math.random): T[] {
  const result = [...source];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  if (result.length > 1 && result.every((item, i) => item === source[i])) result.push(result.shift()!);
  return result;
}

function randomForSlot(slot: number) {
  let state = (slot ^ 0x9e3779b9) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffledForSlot<T>(source: readonly T[], slot: number, key: (item: T) => string): T[] {
  const result = shuffled(source, randomForSlot(slot));
  const previous = shuffled(source, randomForSlot(slot - 1));
  if (result.length > 1 && result.every((item, index) => key(item) === key(previous[index]))) result.push(result.shift()!);
  return result;
}
export function profileForSlot<T>(profiles: readonly T[], slot: number): T | undefined {
  return profiles.length ? profiles[slot % profiles.length] : undefined;
}
