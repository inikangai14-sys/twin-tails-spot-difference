// The hidden changes, one list per level. Coordinates live in panel space
// (600 x 470) so the same spot can be clicked on either twin. `radius` is
// the generous click target; the painted change itself is smaller, which
// keeps hunting fair without making the marker ring look sloppy.
// Kinds are mixed on purpose: a missing object, a recoloured one, a moved
// one and a changed expression all ask the eye to work differently.
export const DIFFERENCES = {
  village: [
    { id: 'sun-rays', x: 512, y: 66, radius: 46, label: 'The sun lost its long rays' },
    { id: 'small-cloud', x: 150, y: 58, radius: 42, label: 'A small cloud drifted away' },
    { id: 'roof', x: 300, y: 150, radius: 52, label: 'The cottage roof changed colour' },
    { id: 'chimney-smoke', x: 392, y: 104, radius: 38, label: 'One smoke puff is missing' },
    { id: 'window-curtain', x: 238, y: 232, radius: 36, label: 'The left curtains changed' },
    { id: 'door-wreath', x: 322, y: 278, radius: 38, label: 'The door wreath vanished' },
    { id: 'apple-tree', x: 96, y: 238, radius: 50, label: 'Apples ripened on the tree' },
    { id: 'mailbox-flag', x: 478, y: 330, radius: 36, label: 'The mailbox flag dropped' },
    { id: 'cat-scarf', x: 520, y: 398, radius: 42, label: "Miso's scarf changed colour" },
  ],
  harbor: [
    { id: 'lighthouse-beam', x: 512, y: 92, radius: 48, label: 'The lighthouse beam went dark' },
    { id: 'gull', x: 178, y: 74, radius: 38, label: 'A gull left the sky' },
    { id: 'sail-stripe', x: 268, y: 196, radius: 52, label: 'The sail lost its stripe' },
    { id: 'boat-flag', x: 330, y: 118, radius: 34, label: 'The mast flag changed colour' },
    { id: 'buoy', x: 118, y: 348, radius: 38, label: 'The buoy turned green' },
    { id: 'lantern', x: 452, y: 252, radius: 36, label: 'A dock lantern went out' },
    { id: 'crate-star', x: 392, y: 392, radius: 40, label: 'The crate marking changed' },
    { id: 'bucket', x: 196, y: 404, radius: 36, label: 'The bucket moved along the dock' },
    { id: 'starfish', x: 84, y: 428, radius: 34, label: 'A starfish appeared on the sand' },
    { id: 'dock-cat', x: 536, y: 404, radius: 42, label: 'Miso is winking now' },
  ],
  camp: [
    { id: 'moon', x: 516, y: 64, radius: 44, label: 'The moon thinned to a crescent' },
    { id: 'bright-star', x: 128, y: 62, radius: 34, label: 'The brightest star faded' },
    { id: 'string-bulb', x: 300, y: 148, radius: 38, label: 'One string-light bulb went dark' },
    { id: 'tent-door', x: 196, y: 318, radius: 52, label: 'The tent door closed' },
    { id: 'owl-eyes', x: 462, y: 188, radius: 38, label: 'The owl fell asleep' },
    { id: 'campfire', x: 336, y: 356, radius: 48, label: 'A log left the campfire' },
    { id: 'mug', x: 420, y: 398, radius: 34, label: 'The enamel mug changed colour' },
    { id: 'mushroom', x: 92, y: 404, radius: 36, label: 'Mushroom spots multiplied' },
    { id: 'sign-arrow', x: 540, y: 318, radius: 38, label: 'The trail sign flipped' },
    { id: 'backpack', x: 258, y: 398, radius: 40, label: 'A backpack pocket opened' },
    { id: 'camp-cat', x: 492, y: 420, radius: 42, label: "Miso's tail stripes changed" },
  ],
};

export function differencesFor(levelId) {
  return DIFFERENCES[levelId] || [];
}

// Nearest unfound difference to a panel-space point, or null when the
// click lands on honest scenery.
export function differenceAt(levelId, foundIds, px, py) {
  let best = null;
  let bestDistance = Infinity;
  for (const diff of differencesFor(levelId)) {
    if (foundIds.has(diff.id)) continue;
    const distance = Math.hypot(px - diff.x, py - diff.y);
    if (distance <= diff.radius && distance < bestDistance) {
      best = diff;
      bestDistance = distance;
    }
  }
  return best;
}
