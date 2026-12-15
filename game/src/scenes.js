// Procedural scene painting. Every scene is drawn from the same code for
// both twins; the right twin receives a set of active difference ids and
// each painter checks that set at exactly the object it changes. Detail is
// seeded, so grass tufts, flowers and stars land identically on both
// sides -- the only differences are the designed ones.

function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function rounded(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function triangle(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function cloud(ctx, x, y, scale, fill = 'rgba(255,255,255,0.95)') {
  ellipse(ctx, x, y, 42 * scale, 17 * scale, fill);
  ellipse(ctx, x - 26 * scale, y + 5 * scale, 27 * scale, 13 * scale, fill);
  ellipse(ctx, x + 28 * scale, y + 5 * scale, 30 * scale, 14 * scale, fill);
  ellipse(ctx, x + 2 * scale, y - 11 * scale, 26 * scale, 16 * scale, fill);
}

function bird(ctx, x, y, scale, stroke) {
  ctx.beginPath();
  ctx.arc(x - 9 * scale, y, 9 * scale, Math.PI * 1.08, Math.PI * 1.92);
  ctx.arc(x + 9 * scale, y, 9 * scale, Math.PI * 1.08, Math.PI * 1.92);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.6 * scale;
  ctx.lineCap = 'round';
  ctx.stroke();
}

// Miso, the orange cat who supervises every scene. Mood changes her eyes
// and mouth; the scarf and tail stripes are favourite hiding places for
// differences, so both are parameters.
export function drawCat(ctx, x, y, scale, options = {}) {
  const mood = options.mood || 'happy';
  const scarf = options.scarf || '#e4572e';
  const stripes = options.stripes ?? 3;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Tail curling up beside her, stripes across it.
  ctx.beginPath();
  ctx.moveTo(24, 26);
  ctx.quadraticCurveTo(52, 22, 48, -14);
  ctx.strokeStyle = '#f08c2e';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = '#b85c14';
  ctx.lineWidth = 4;
  for (let i = 0; i < stripes; i++) {
    const ty = 8 - i * 11;
    line(ctx, 42, ty, 53, ty - 3, '#b85c14', 4);
  }
  // Body and chest.
  ellipse(ctx, 0, 16, 27, 24, '#f59b3c');
  ellipse(ctx, 0, 24, 15, 15, '#ffe3c2');
  // Paws.
  ellipse(ctx, -15, 38, 10, 6, '#f59b3c');
  ellipse(ctx, 15, 38, 10, 6, '#f59b3c');
  // Head with ears.
  triangle(ctx, -24, -18, -27, -42, -6, -28, '#f59b3c');
  triangle(ctx, 24, -18, 27, -42, 6, -28, '#f59b3c');
  triangle(ctx, -21, -24, -23, -37, -11, -28, '#ffb3a0');
  triangle(ctx, 21, -24, 23, -37, 11, -28, '#ffb3a0');
  circle(ctx, 0, -12, 27, '#f8a94b');
  // Forehead stripes.
  line(ctx, -9, -36, -8, -28, '#c96a1b', 3.4);
  line(ctx, 0, -38, 0, -29, '#c96a1b', 3.4);
  line(ctx, 9, -36, 8, -28, '#c96a1b', 3.4);
  // Eyes by mood.
  ctx.strokeStyle = '#40260f';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  if (mood === 'wink' || mood === 'sleepy') {
    ctx.beginPath(); ctx.arc(-11, -13, 5, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  } else if (mood === 'wow') {
    circle(ctx, -11, -14, 5.5, '#40260f');
    circle(ctx, -13, -16, 1.8, '#ffffff');
  } else {
    circle(ctx, -11, -14, 4.2, '#40260f');
    circle(ctx, -12.5, -15.5, 1.4, '#ffffff');
  }
  if (mood === 'sleepy') {
    ctx.beginPath(); ctx.arc(11, -13, 5, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  } else if (mood === 'wow') {
    circle(ctx, 11, -14, 5.5, '#40260f');
    circle(ctx, 9, -16, 1.8, '#ffffff');
  } else {
    circle(ctx, 11, -14, 4.2, '#40260f');
    circle(ctx, 9.5, -15.5, 1.4, '#ffffff');
  }
  // Nose, mouth, whiskers, cheeks.
  triangle(ctx, -3.4, -6, 3.4, -6, 0, -2.4, '#e56b7f');
  ctx.beginPath();
  if (mood === 'wow') {
    ctx.arc(0, 2, 4.4, 0, Math.PI * 2);
    ctx.fillStyle = '#8c3b2e';
    ctx.fill();
  } else if (mood === 'oops') {
    ctx.arc(0, 5, 4, Math.PI * 1.15, Math.PI * 1.85);
    ctx.strokeStyle = '#40260f';
    ctx.stroke();
  } else {
    ctx.arc(-3.4, 0, 3.6, Math.PI * 0.1, Math.PI * 0.95);
    ctx.arc(3.4, 0, 3.6, Math.PI * 0.05, Math.PI * 0.9);
    ctx.strokeStyle = '#40260f';
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }
  ellipse(ctx, -19, -4, 6, 3.6, 'rgba(255,140,120,0.55)');
  ellipse(ctx, 19, -4, 6, 3.6, 'rgba(255,140,120,0.55)');
  line(ctx, -16, -5, -32, -8, 'rgba(90,55,25,0.65)', 1.6);
  line(ctx, -16, -1, -31, 1, 'rgba(90,55,25,0.65)', 1.6);
  line(ctx, 16, -5, 32, -8, 'rgba(90,55,25,0.65)', 1.6);
  line(ctx, 16, -1, 31, 1, 'rgba(90,55,25,0.65)', 1.6);
  // Scarf with a dangling tail.
  rounded(ctx, -19, 8, 38, 10, 5, scarf);
  rounded(ctx, 8, 15, 11, 22, 4, scarf);
  line(ctx, 10, 34, 17, 34, 'rgba(255,255,255,0.75)', 2.4);
  ctx.restore();
}

function flowersAndGrass(ctx, seed, groundY, palette) {
  const rand = seededRandom(seed);
  for (let i = 0; i < 90; i++) {
    const x = 8 + rand() * 584;
    const y = groundY + rand() * (462 - groundY);
    const h = 6 + rand() * 9;
    line(ctx, x, y, x - 3, y - h, palette.grass, 2);
    line(ctx, x, y, x + 3, y - h * 0.8, palette.grass, 2);
  }
  for (let i = 0; i < 46; i++) {
    const x = 12 + rand() * 576;
    const y = groundY + 8 + rand() * (450 - groundY);
    const colour = palette.flowers[Math.floor(rand() * palette.flowers.length)];
    for (let petal = 0; petal < 5; petal++) {
      const angle = (petal / 5) * Math.PI * 2;
      circle(ctx, x + Math.cos(angle) * 3.4, y + Math.sin(angle) * 3.4, 2.8, colour);
    }
    circle(ctx, x, y, 2.1, '#fff3b0');
  }
}

function paintVillage(ctx, changed, seed) {
  const sky = ctx.createLinearGradient(0, 0, 0, 330);
  sky.addColorStop(0, '#7ec8f7');
  sky.addColorStop(0.65, '#bfe7ff');
  sky.addColorStop(1, '#e8f9e3');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 600, 470);
  // Sun, with or without its long rays.
  if (!changed.has('sun-rays')) {
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.3;
      line(ctx, 512 + Math.cos(a) * 40, 66 + Math.sin(a) * 40,
        512 + Math.cos(a) * 58, 66 + Math.sin(a) * 58, '#ffb703', 6);
    }
  }
  circle(ctx, 512, 66, 34, '#ffd60a');
  circle(ctx, 512, 66, 27, '#ffe45e');
  circle(ctx, 502, 60, 3.4, '#8a6100');
  circle(ctx, 522, 60, 3.4, '#8a6100');
  ctx.beginPath();
  ctx.arc(512, 68, 10, Math.PI * 0.15, Math.PI * 0.85);
  ctx.strokeStyle = '#8a6100';
  ctx.lineWidth = 3;
  ctx.stroke();
  cloud(ctx, 330, 52, 0.9);
  cloud(ctx, 452, 96, 0.62, 'rgba(255,255,255,0.85)');
  if (!changed.has('small-cloud')) cloud(ctx, 150, 58, 0.72);
  bird(ctx, 238, 66, 1, '#33658a');
  bird(ctx, 282, 88, 0.75, '#33658a');
  bird(ctx, 96, 108, 0.65, '#33658a');
  // Rolling hills behind the lane.
  ellipse(ctx, 70, 356, 250, 105, '#8fd07a');
  ellipse(ctx, 540, 366, 270, 115, '#79c465');
  ellipse(ctx, 300, 430, 380, 120, '#69b857');
  // Distant cottages for depth.
  for (const [x, y, s, wall, roof] of [
    [52, 252, 0.55, '#ffe8d6', '#c96f4a'],
    [492, 238, 0.62, '#e3f2fd', '#7a5c9e'],
    [430, 272, 0.45, '#fff3c4', '#b56576'],
  ]) {
    rounded(ctx, x, y, 74 * s, 56 * s, 4, wall);
    triangle(ctx, x - 8 * s, y + 2, x + 37 * s, y - 34 * s, x + 82 * s, y + 2, roof);
    rounded(ctx, x + 12 * s, y + 16 * s, 18 * s, 18 * s, 3, '#aee1f9');
    rounded(ctx, x + 44 * s, y + 24 * s, 16 * s, 32 * s, 3, '#8d5a3b');
  }
  // Main cottage.
  rounded(ctx, 196, 196, 208, 150, 8, '#fff1d6');
  rounded(ctx, 196, 196, 208, 16, 8, '#f2d8a7');
  for (let i = 0; i < 5; i++) line(ctx, 210, 232 + i * 24, 390, 232 + i * 24, 'rgba(190,150,95,0.35)', 2);
  // Chimney and its smoke puffs.
  rounded(ctx, 372, 116, 30, 58, 4, '#b5654d');
  rounded(ctx, 366, 110, 42, 12, 4, '#8d4a36');
  circle(ctx, 392, 92, 13, 'rgba(255,255,255,0.92)');
  if (!changed.has('chimney-smoke')) circle(ctx, 406, 70, 17, 'rgba(255,255,255,0.82)');
  circle(ctx, 424, 48, 12, 'rgba(255,255,255,0.66)');
  // Roof: terracotta on the left twin, teal on the right.
  const roofColour = changed.has('roof') ? '#1d8a99' : '#d95d39';
  const roofShade = changed.has('roof') ? '#146c78' : '#b8431f';
  triangle(ctx, 178, 202, 300, 112, 422, 202, roofColour);
  triangle(ctx, 300, 112, 422, 202, 300, 202, roofShade);
  for (let i = 0; i < 4; i++) {
    line(ctx, 216 + i * 8, 182 - i * 17, 384 - i * 8, 182 - i * 17, 'rgba(255,255,255,0.28)', 4);
  }
  circle(ctx, 300, 112, 7, '#ffd60a');
  // Windows with curtains and flower boxes.
  for (const wx of [220, 342]) {
    rounded(ctx, wx, 222, 38, 44, 6, '#ffffff');
    rounded(ctx, wx + 4, 226, 30, 36, 4, '#aee1f9');
    const curtain = wx === 220 && changed.has('window-curtain') ? '#7b2d8b' : '#ef476f';
    triangle(ctx, wx + 4, 226, wx + 18, 226, wx + 4, 262, curtain);
    triangle(ctx, wx + 34, 226, wx + 20, 226, wx + 34, 262, curtain);
    line(ctx, wx + 19, 226, wx + 19, 262, '#ffffff', 3);
    rounded(ctx, wx - 2, 266, 42, 10, 4, '#8d5a3b');
    for (let f = 0; f < 4; f++) circle(ctx, wx + 6 + f * 10, 264, 4.4, ['#ef476f', '#ffd166', '#f78c6b', '#c77dff'][f]);
  }
  // Door, wreath and step.
  rounded(ctx, 286, 246, 52, 100, 22, '#7a4a21');
  rounded(ctx, 293, 253, 38, 86, 16, '#96602e');
  circle(ctx, 328, 300, 4.6, '#ffd60a');
  if (!changed.has('door-wreath')) {
    ctx.beginPath();
    ctx.arc(312, 278, 14, 0, Math.PI * 2);
    ctx.strokeStyle = '#2d7a3e';
    ctx.lineWidth = 8;
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circle(ctx, 312 + Math.cos(a) * 14, 278 + Math.sin(a) * 14, 3.4, '#e63946');
    }
  }
  rounded(ctx, 276, 344, 72, 12, 5, '#c9b8a3');
  // Apple tree.
  line(ctx, 96, 330, 96, 252, '#7a4a21', 17);
  line(ctx, 96, 282, 62, 240, '#7a4a21', 9);
  line(ctx, 96, 276, 132, 236, '#7a4a21', 9);
  for (const [x, y, r, c] of [
    [96, 206, 56, '#3e9b4f'], [58, 232, 38, '#4cb05e'], [134, 230, 40, '#359147'],
    [82, 176, 36, '#55b96a'], [120, 180, 34, '#43a857'],
  ]) circle(ctx, x, y, r, c);
  const appleColour = changed.has('apple-tree') ? '#ffd60a' : '#e63946';
  const rand = seededRandom(seed + 5);
  for (let i = 0; i < 14; i++) {
    const a = rand() * Math.PI * 2;
    const d = 14 + rand() * 48;
    circle(ctx, 96 + Math.cos(a) * d, 212 + Math.sin(a) * d * 0.78, 6, appleColour);
    circle(ctx, 94 + Math.cos(a) * d, 210 + Math.sin(a) * d * 0.78, 2, 'rgba(255,255,255,0.7)');
  }
  // Second, plainer tree and bushes.
  line(ctx, 548, 332, 548, 262, '#7a4a21', 13);
  circle(ctx, 548, 228, 44, '#3e9b4f');
  circle(ctx, 518, 252, 30, '#4cb05e');
  circle(ctx, 578, 250, 30, '#359147');
  for (const [x, y] of [[176, 348], [428, 352], [40, 366], [566, 372]]) {
    ellipse(ctx, x, y, 34, 20, '#2f8f46');
    ellipse(ctx, x - 14, y - 10, 20, 14, '#43a857');
    for (let i = 0; i < 5; i++) circle(ctx, x - 20 + i * 10, y - 6 + (i % 2) * 9, 3.6, '#ef476f');
  }
  // Winding path and picket fence.
  ctx.beginPath();
  ctx.moveTo(286, 470);
  ctx.quadraticCurveTo(300, 400, 306, 352);
  ctx.lineTo(330, 352);
  ctx.quadraticCurveTo(348, 408, 372, 470);
  ctx.closePath();
  ctx.fillStyle = '#ecd9b0';
  ctx.fill();
  for (let i = 0; i < 7; i++) {
    const x = 128 + i * 24;
    rounded(ctx, x, 352, 11, 44, 4, '#ffffff');
    triangle(ctx, x, 356, x + 5.5, 342, x + 11, 356, '#ffffff');
  }
  line(ctx, 124, 366, 282, 366, '#e8e3d5', 6);
  line(ctx, 124, 384, 282, 384, '#e8e3d5', 6);
  for (let i = 0; i < 5; i++) {
    const x = 420 + i * 24;
    rounded(ctx, x, 352, 11, 44, 4, '#ffffff');
    triangle(ctx, x, 356, x + 5.5, 342, x + 11, 356, '#ffffff');
  }
  line(ctx, 416, 366, 532, 366, '#e8e3d5', 6);
  line(ctx, 416, 384, 532, 384, '#e8e3d5', 6);
  // Mailbox, flag up or down.
  line(ctx, 478, 392, 478, 348, '#6d4c2f', 8);
  rounded(ctx, 452, 316, 54, 34, 15, '#4361ee');
  rounded(ctx, 452, 316, 54, 12, 6, '#5a7bff');
  circle(ctx, 494, 334, 4, '#ffd60a');
  if (changed.has('mailbox-flag')) {
    rounded(ctx, 500, 328, 8, 26, 3, '#e63946');
  } else {
    rounded(ctx, 500, 294, 8, 34, 3, '#e63946');
    rounded(ctx, 474, 294, 34, 13, 4, '#e63946');
  }
  // Bicycle leaning by the fence, watering can, stepping stones.
  ctx.strokeStyle = '#5a3d99';
  ctx.lineWidth = 4;
  for (const wx of [150, 196]) {
    ctx.beginPath(); ctx.arc(wx, 424, 17, 0, Math.PI * 2); ctx.stroke();
  }
  line(ctx, 150, 424, 172, 398, '#5a3d99', 4);
  line(ctx, 172, 398, 196, 424, '#5a3d99', 4);
  line(ctx, 172, 398, 190, 396, '#5a3d99', 4);
  line(ctx, 196, 424, 190, 396, '#5a3d99', 4);
  rounded(ctx, 164, 390, 18, 6, 3, '#40260f');
  rounded(ctx, 428, 416, 30, 24, 6, '#2a9d8f');
  line(ctx, 458, 422, 478, 408, '#2a9d8f', 6);
  for (const [x, y] of [[252, 438], [404, 444], [96, 448]]) ellipse(ctx, x, y, 20, 7, '#d8cbb2');
  flowersAndGrass(ctx, seed, 372, {
    grass: '#2f8f46',
    flowers: ['#ef476f', '#ffd166', '#ffffff', '#c77dff', '#ff8fab'],
  });
  drawCat(ctx, 520, 398, 0.92, { scarf: changed.has('cat-scarf') ? '#4361ee' : '#e4572e' });
}

function paintHarbor(ctx, changed, seed) {
  const sky = ctx.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, '#3a4a8c');
  sky.addColorStop(0.45, '#b56576');
  sky.addColorStop(0.78, '#f2a65a');
  sky.addColorStop(1, '#ffd9a0');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 600, 470);
  circle(ctx, 300, 262, 44, '#ffb703');
  circle(ctx, 300, 262, 36, '#ffd60a');
  cloud(ctx, 110, 66, 0.85, 'rgba(255,205,190,0.9)');
  cloud(ctx, 420, 48, 0.7, 'rgba(255,190,190,0.8)');
  cloud(ctx, 250, 108, 0.55, 'rgba(255,220,200,0.75)');
  bird(ctx, 120, 128, 0.9, '#2b2d5c');
  bird(ctx, 330, 84, 0.7, '#2b2d5c');
  if (!changed.has('gull')) bird(ctx, 178, 74, 1.05, '#2b2d5c');
  bird(ctx, 452, 140, 0.65, '#2b2d5c');
  // Headland and lighthouse.
  ellipse(ctx, 560, 330, 170, 120, '#4a3f63');
  ellipse(ctx, 40, 344, 150, 96, '#5c4a72');
  if (!changed.has('lighthouse-beam')) {
    ctx.beginPath();
    ctx.moveTo(512, 92);
    ctx.lineTo(356, 52);
    ctx.lineTo(366, 128);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,240,170,0.42)';
    ctx.fill();
  }
  for (let i = 0; i < 4; i++) {
    const w = 40 - i * 4;
    rounded(ctx, 512 - w / 2, 238 - i * 34, w, 34, 3, i % 2 ? '#e63946' : '#ffffff');
  }
  rounded(ctx, 492, 88, 40, 24, 4, '#2b2d5c');
  circle(ctx, 512, 100, 9, changed.has('lighthouse-beam') ? '#8d99ae' : '#ffe45e');
  triangle(ctx, 486, 90, 512, 64, 538, 90, '#2b2d5c');
  rounded(ctx, 503, 204, 18, 34, 8, '#2b2d5c');
  // Sea with sun glitter.
  const sea = ctx.createLinearGradient(0, 272, 0, 470);
  sea.addColorStop(0, '#f2a65a');
  sea.addColorStop(0.25, '#7a6aa8');
  sea.addColorStop(1, '#274067');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 272, 600, 198);
  const rand = seededRandom(seed);
  for (let i = 0; i < 70; i++) {
    const y = 284 + rand() * 150;
    const spread = 26 + (y - 272) * 0.55;
    const x = 300 + (rand() - 0.5) * 2 * spread;
    line(ctx, x - 8 - rand() * 14, y, x + 8 + rand() * 14, y, 'rgba(255,214,120,0.75)', 3);
  }
  for (let i = 0; i < 44; i++) {
    const x = rand() * 600;
    const y = 286 + rand() * 160;
    line(ctx, x, y, x + 18 + rand() * 22, y, 'rgba(200,225,255,0.4)', 2.4);
  }
  // Sailboat.
  line(ctx, 330, 286, 330, 112, '#6d4c2f', 6);
  triangle(ctx, 338, 126, 338, 262, 414, 262, '#ffffff');
  triangle(ctx, 322, 140, 322, 262, 252, 262, '#ffe8d6');
  if (!changed.has('sail-stripe')) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(322, 140); ctx.lineTo(322, 262); ctx.lineTo(252, 262); ctx.closePath();
    ctx.clip();
    ctx.fillStyle = '#e63946';
    ctx.fillRect(246, 196, 82, 26);
    ctx.restore();
  }
  triangle(ctx, 330, 112, 362, 121, 330, 132, changed.has('boat-flag') ? '#2a9d8f' : '#e63946');
  ctx.beginPath();
  ctx.moveTo(232, 268);
  ctx.lineTo(434, 268);
  ctx.lineTo(404, 304);
  ctx.lineTo(262, 304);
  ctx.closePath();
  ctx.fillStyle = '#8d4a36';
  ctx.fill();
  ctx.fillStyle = '#c96f4a';
  ctx.fillRect(232, 268, 202, 10);
  circle(ctx, 292, 288, 7, '#ffd60a');
  circle(ctx, 336, 288, 7, '#ffd60a');
  circle(ctx, 380, 288, 7, '#ffd60a');
  // Small rowboat and buoy.
  ctx.beginPath();
  ctx.moveTo(52, 330); ctx.lineTo(156, 330); ctx.lineTo(138, 354); ctx.lineTo(70, 354); ctx.closePath();
  ctx.fillStyle = '#2a9d8f';
  ctx.fill();
  line(ctx, 96, 330, 66, 306, '#6d4c2f', 5);
  const buoyColour = changed.has('buoy') ? '#2fbf71' : '#e63946';
  triangle(ctx, 118, 322, 98, 356, 138, 356, buoyColour);
  rounded(ctx, 104, 340, 28, 9, 4, '#ffffff');
  circle(ctx, 118, 318, 6, '#ffd60a');
  ellipse(ctx, 118, 362, 30, 6, 'rgba(255,255,255,0.45)');
  // Dock planks across the foreground.
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(0, 386, 600, 84);
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i % 2 ? '#86603a' : '#75502e';
    ctx.fillRect(i * 62, 386, 58, 84);
    line(ctx, i * 62 + 6, 404, i * 62 + 52, 404, 'rgba(60,38,18,0.4)', 2);
    circle(ctx, i * 62 + 10, 394, 2.6, '#4a3220');
    circle(ctx, i * 62 + 48, 394, 2.6, '#4a3220');
  }
  line(ctx, 0, 386, 600, 386, '#a97c50', 7);
  for (const px of [36, 286, 556]) rounded(ctx, px, 352, 16, 52, 5, '#5f4126');
  // Dock lantern on a post.
  line(ctx, 452, 386, 452, 268, '#4a3220', 8);
  line(ctx, 452, 268, 478, 268, '#4a3220', 6);
  rounded(ctx, 438, 240, 28, 34, 6, '#2b2d5c');
  rounded(ctx, 443, 246, 18, 22, 4, changed.has('lantern') ? '#5c677d' : '#ffe45e');
  if (!changed.has('lantern')) circle(ctx, 452, 257, 30, 'rgba(255,228,94,0.22)');
  // Crates, rope coil, bucket.
  rounded(ctx, 356, 356, 72, 58, 6, '#b07d4f');
  line(ctx, 356, 356, 428, 414, '#8d5f36', 6);
  line(ctx, 428, 356, 356, 414, '#8d5f36', 6);
  if (changed.has('crate-star')) {
    circle(ctx, 392, 385, 13, '#4361ee');
    circle(ctx, 392, 385, 6, '#ffffff');
  } else {
    ctx.fillStyle = '#ffd60a';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const r = i % 2 ? 6.5 : 15;
      const x = 392 + Math.cos(a) * r;
      const y = 385 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  }
  rounded(ctx, 428, 376, 52, 40, 5, '#c99a63');
  line(ctx, 428, 396, 480, 396, '#9a743f', 5);
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(120, 424, 34 - i * 8, 11 - i * 2.4, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#d9b380';
    ctx.lineWidth = 5;
    ctx.stroke();
  }
  const bucketX = changed.has('bucket') ? 232 : 196;
  ctx.beginPath();
  ctx.moveTo(bucketX - 20, 388);
  ctx.lineTo(bucketX + 20, 388);
  ctx.lineTo(bucketX + 15, 424);
  ctx.lineTo(bucketX - 15, 424);
  ctx.closePath();
  ctx.fillStyle = '#4361ee';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(bucketX, 388, 20, Math.PI, Math.PI * 2);
  ctx.strokeStyle = '#dbe4ff';
  ctx.lineWidth = 4;
  ctx.stroke();
  ellipse(ctx, bucketX, 389, 19, 5, '#aee1f9');
  // Starfish on the sandy edge.
  ellipse(ctx, 84, 452, 110, 26, '#f2d5a0');
  if (changed.has('starfish')) {
    ctx.fillStyle = '#ff8fab';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const r = i % 2 ? 7 : 17;
      const x = 84 + Math.cos(a) * r;
      const y = 428 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    circle(ctx, 84, 428, 3.4, '#e56b7f');
  }
  drawCat(ctx, 536, 404, 0.9, {
    mood: changed.has('dock-cat') ? 'wink' : 'happy',
    scarf: '#2a9d8f',
  });
}

function paintCamp(ctx, changed, seed) {
  const sky = ctx.createLinearGradient(0, 0, 0, 470);
  sky.addColorStop(0, '#141b3d');
  sky.addColorStop(0.55, '#27356b');
  sky.addColorStop(1, '#3d5a80');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 600, 470);
  const rand = seededRandom(seed);
  for (let i = 0; i < 130; i++) {
    const x = rand() * 600;
    const y = rand() * 270;
    const r = 0.8 + rand() * 1.9;
    circle(ctx, x, y, r, `rgba(255,250,220,${0.45 + rand() * 0.55})`);
  }
  // The brightest star, four-pointed.
  if (!changed.has('bright-star')) {
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.moveTo(128, 40);
    ctx.quadraticCurveTo(132, 58, 150, 62);
    ctx.quadraticCurveTo(132, 66, 128, 84);
    ctx.quadraticCurveTo(124, 66, 106, 62);
    ctx.quadraticCurveTo(124, 58, 128, 40);
    ctx.fill();
    circle(ctx, 128, 62, 4, '#ffffff');
  }
  // Moon: full, or a crescent when changed.
  circle(ctx, 516, 64, 32, '#f7ead1');
  circle(ctx, 504, 54, 6, '#e3d2ae');
  circle(ctx, 526, 76, 4.6, '#e3d2ae');
  if (changed.has('moon')) circle(ctx, 534, 56, 28, '#1a2350');
  circle(ctx, 516, 64, 46, 'rgba(247,234,209,0.12)');
  cloud(ctx, 300, 58, 0.8, 'rgba(70,85,140,0.75)');
  cloud(ctx, 92, 128, 0.6, 'rgba(70,85,140,0.6)');
  // Pine forest silhouette, two depths.
  for (const [baseY, colour, step, h] of [[330, '#1d3a3a', 46, 120], [368, '#16302e', 58, 140]]) {
    for (let x = -20; x < 620; x += step) {
      const treeH = h * (0.8 + ((x * 37) % 40) / 100);
      triangle(ctx, x, baseY, x + step * 0.55, baseY - treeH, x + step * 1.1, baseY, colour);
      triangle(ctx, x + 8, baseY - treeH * 0.32, x + step * 0.55, baseY - treeH * 1.14, x + step * 1.02, baseY - treeH * 0.32, colour);
    }
  }
  ellipse(ctx, 300, 492, 400, 130, '#1e4638');
  ellipse(ctx, 90, 470, 220, 80, '#26543f');
  ellipse(ctx, 530, 476, 230, 86, '#224e3a');
  // String lights sagging between two poles.
  line(ctx, 60, 372, 60, 96, '#4a3220', 8);
  line(ctx, 540, 372, 540, 96, '#4a3220', 8);
  ctx.beginPath();
  ctx.moveTo(60, 100);
  ctx.quadraticCurveTo(300, 168, 540, 100);
  ctx.strokeStyle = 'rgba(20,16,10,0.85)';
  ctx.lineWidth = 3;
  ctx.stroke();
  const bulbColours = ['#ffd166', '#ef476f', '#7bf1a8', '#6ecbff', '#ffd166', '#ff8fab', '#7bf1a8', '#ffd166', '#6ecbff'];
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.5) / 9;
    const x = 60 + t * 480;
    const y = 100 + Math.sin(t * Math.PI) * 34;
    line(ctx, x, y, x, y + 10, 'rgba(20,16,10,0.85)', 3);
    const dark = i === 4 && changed.has('string-bulb');
    circle(ctx, x, y + 19, 9, dark ? '#3c445c' : bulbColours[i]);
    if (!dark) circle(ctx, x, y + 19, 17, 'rgba(255,220,140,0.16)');
    circle(ctx, x - 3, y + 15, 2.6, 'rgba(255,255,255,0.85)');
  }
  // Tent with a glowing door, open or zipped shut.
  triangle(ctx, 96, 372, 196, 218, 296, 372, '#e76f51');
  triangle(ctx, 196, 218, 296, 372, 196, 372, '#d95f43');
  line(ctx, 196, 218, 196, 372, '#b34a32', 4);
  if (changed.has('tent-door')) {
    triangle(ctx, 158, 372, 196, 276, 234, 372, '#c4523a');
    line(ctx, 196, 276, 196, 372, '#8c3524', 4);
  } else {
    triangle(ctx, 158, 372, 196, 276, 234, 372, '#ffe8a3');
    triangle(ctx, 196, 276, 234, 372, 196, 372, '#f4c95d');
    ellipse(ctx, 196, 386, 66, 12, 'rgba(255,220,140,0.25)');
  }
  line(ctx, 96, 372, 62, 404, '#d9d9d9', 2.4);
  line(ctx, 296, 372, 330, 404, '#d9d9d9', 2.4);
  circle(ctx, 196, 212, 6, '#ffd166');
  triangle(ctx, 196, 212, 224, 220, 196, 228, '#7bf1a8');
  // Owl on a branch.
  line(ctx, 398, 226, 548, 204, '#4a3220', 11);
  line(ctx, 470, 214, 506, 186, '#4a3220', 7);
  ellipse(ctx, 462, 188, 25, 30, '#8d6e63');
  ellipse(ctx, 462, 198, 16, 19, '#d7ccc8');
  triangle(ctx, 442, 166, 438, 148, 456, 158, '#8d6e63');
  triangle(ctx, 482, 166, 486, 148, 468, 158, '#8d6e63');
  circle(ctx, 452, 178, 10, '#fff8e1');
  circle(ctx, 472, 178, 10, '#fff8e1');
  if (changed.has('owl-eyes')) {
    ctx.strokeStyle = '#3e2723';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(452, 176, 5.5, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    ctx.beginPath(); ctx.arc(472, 176, 5.5, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    ctx.fillStyle = '#cfe3ff';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText('z', 488, 158);
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('z', 500, 146);
  } else {
    circle(ctx, 452, 178, 4.6, '#263238');
    circle(ctx, 472, 178, 4.6, '#263238');
    circle(ctx, 450.5, 176.5, 1.5, '#ffffff');
    circle(ctx, 470.5, 176.5, 1.5, '#ffffff');
  }
  triangle(ctx, 458, 186, 466, 186, 462, 192, '#ffb703');
  ellipse(ctx, 440, 196, 9, 17, '#795548', 0.4);
  ellipse(ctx, 484, 196, 9, 17, '#795548', -0.4);
  // Campfire ring, logs and flames.
  ellipse(ctx, 336, 398, 74, 20, 'rgba(255,170,80,0.22)');
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    ellipse(ctx, 336 + Math.cos(a) * 56, 390 + Math.sin(a) * 15, 13, 9, '#8d99ae');
  }
  line(ctx, 300, 392, 372, 376, '#6d4c2f', 13);
  line(ctx, 372, 392, 302, 378, '#7a5230', 13);
  if (!changed.has('campfire')) line(ctx, 336, 398, 336, 366, '#5f4126', 12);
  for (const [x, h, w, c] of [[336, 62, 30, '#f4842c'], [320, 44, 20, '#ffb703'], [352, 48, 21, '#ff7b33'], [336, 34, 16, '#ffe45e']]) {
    ctx.beginPath();
    ctx.moveTo(x - w / 2, 384);
    ctx.quadraticCurveTo(x - w / 2, 384 - h * 0.55, x, 384 - h);
    ctx.quadraticCurveTo(x + w / 2, 384 - h * 0.55, x + w / 2, 384);
    ctx.quadraticCurveTo(x, 392, x - w / 2, 384);
    ctx.fillStyle = c;
    ctx.fill();
  }
  const sparkRand = seededRandom(seed + 9);
  for (let i = 0; i < 16; i++) {
    circle(ctx, 306 + sparkRand() * 62, 300 + sparkRand() * 52, 1.8, 'rgba(255,200,110,0.9)');
  }
  // Log bench, mug and backpack.
  rounded(ctx, 392, 408, 96, 20, 10, '#7a5230');
  circle(ctx, 398, 418, 9, '#c99a63');
  circle(ctx, 482, 418, 9, '#c99a63');
  const mugColour = changed.has('mug') ? '#7b2d8b' : '#2a9d8f';
  rounded(ctx, 408, 384, 24, 26, 5, mugColour);
  ctx.beginPath();
  ctx.arc(436, 397, 9, -Math.PI * 0.45, Math.PI * 0.45);
  ctx.strokeStyle = mugColour;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(414, 378);
  ctx.quadraticCurveTo(410, 368, 415, 360);
  ctx.moveTo(424, 378);
  ctx.quadraticCurveTo(420, 368, 425, 360);
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  rounded(ctx, 232, 374, 52, 58, 16, '#4361ee');
  rounded(ctx, 244, 362, 28, 20, 9, '#5a7bff');
  if (changed.has('backpack')) {
    rounded(ctx, 244, 398, 28, 26, 7, '#ffd166');
    rounded(ctx, 244, 398, 28, 9, 4, '#f4b942');
  } else {
    rounded(ctx, 244, 398, 28, 26, 7, '#3450c9');
    line(ctx, 244, 406, 272, 406, '#ffd166', 4);
  }
  line(ctx, 240, 380, 240, 424, '#ffd166', 5);
  line(ctx, 276, 380, 276, 424, '#ffd166', 5);
  // Trail sign, arrow either way.
  line(ctx, 540, 402, 540, 300, '#6d4c2f', 9);
  ctx.save();
  ctx.translate(540, 318);
  if (changed.has('sign-arrow')) ctx.scale(-1, 1);
  ctx.beginPath();
  ctx.moveTo(-38, -15);
  ctx.lineTo(24, -15);
  ctx.lineTo(42, 0);
  ctx.lineTo(24, 15);
  ctx.lineTo(-38, 15);
  ctx.closePath();
  ctx.fillStyle = '#b07d4f';
  ctx.fill();
  ctx.fillStyle = '#4a3220';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LAKE', -6, 5);
  ctx.restore();
  // Mushrooms, more spots on the twin.
  for (const [x, y, s] of [[92, 404, 1], [126, 424, 0.7], [64, 430, 0.55]]) {
    rounded(ctx, x - 6 * s, y, 12 * s, 24 * s, 5 * s, '#f7ead1');
    ctx.beginPath();
    ctx.arc(x, y + 2 * s, 24 * s, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fillStyle = '#e63946';
    ctx.fill();
    const spots = changed.has('mushroom') && s === 1 ? 7 : 3;
    const spotRand = seededRandom(seed + Math.round(x));
    for (let i = 0; i < spots; i++) {
      circle(ctx, x - 15 * s + spotRand() * 30 * s, y - 6 * s - spotRand() * 12 * s, 3.2 * s, '#ffffff');
    }
  }
  // Fireflies and grass.
  const flyRand = seededRandom(seed + 21);
  for (let i = 0; i < 26; i++) {
    const x = 16 + flyRand() * 568;
    const y = 300 + flyRand() * 140;
    circle(ctx, x, y, 5, 'rgba(255,240,160,0.18)');
    circle(ctx, x, y, 2, '#fff3b0');
  }
  flowersAndGrass(ctx, seed + 3, 396, {
    grass: '#2f7a52',
    flowers: ['#c77dff', '#ffffff', '#ff8fab', '#ffd166'],
  });
  drawCat(ctx, 492, 420, 0.86, {
    mood: 'sleepy',
    scarf: '#7b2d8b',
    stripes: changed.has('camp-cat') ? 1 : 3,
  });
}

const PAINTERS = { village: paintVillage, harbor: paintHarbor, camp: paintCamp };

// Paint one panel. `changedIds` is empty for the left twin and holds every
// difference id for the right twin.
export function paintScene(ctx, level, changedIds) {
  const painter = PAINTERS[level.id] || paintVillage;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 600, 470);
  ctx.clip();
  painter(ctx, changedIds, level.seed);
  ctx.restore();
}
