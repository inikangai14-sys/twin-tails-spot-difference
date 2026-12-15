// Level catalogue for Twin Tails. Each level is one richly detailed scene
// drawn twice; the right-hand twin quietly carries the differences listed
// in differences.js. Difficulty rises through subtler changes, more of
// them, and a tighter clock -- never through unfair, invisible edits.
export const LEVELS = [
  {
    id: 'village',
    number: 1,
    name: 'Sunny Village',
    subtitle: 'Warm-up lane',
    seconds: 180,
    hints: 3,
    seed: 1207,
    blurb: 'Nine friendly changes hide around the cottages.',
  },
  {
    id: 'harbor',
    number: 2,
    name: 'Harbor at Dusk',
    subtitle: 'Salt, sails & lanterns',
    seconds: 210,
    hints: 3,
    seed: 4413,
    blurb: 'Ten smaller changes drift between boats and buoys.',
  },
  {
    id: 'camp',
    number: 3,
    name: 'Starlight Camp',
    subtitle: 'The quiet, tricky one',
    seconds: 240,
    hints: 2,
    seed: 9021,
    blurb: 'Eleven whisper-quiet changes under the string lights.',
  },
];

export function levelById(id) {
  return LEVELS.find((level) => level.id === id) || LEVELS[0];
}

export function nextLevelId(id) {
  const index = LEVELS.findIndex((level) => level.id === id);
  return LEVELS[Math.min(index + 1, LEVELS.length - 1)].id;
}
