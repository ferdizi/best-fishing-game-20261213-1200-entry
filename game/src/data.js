// Dawncatch Lake - species, shop stock, and shared helpers.
// Everything the lake knows about its fish lives in this one file.

var DC = window.DC = window.DC || {};

DC.W = 1280;
DC.H = 800;
DC.HUD_H = 62;          // top bar height
DC.RAIL_X = 992;        // right-hand log / shop / depth rail starts here
DC.BOTTOM_Y = 712;      // bottom control bar starts here
DC.WATER_Y = 338;       // the surface line of the lake
DC.DOCK_X = 168;        // where the angler stands
DC.DECK_Y = 442;        // dock boards under the angler's boots
DC.DAY_SECONDS = 180;   // one fishing day, dawn to dusk

DC.clamp = function (v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); };
DC.lerp = function (a, b, t) { return a + (b - a) * t; };
DC.dist = function (x1, y1, x2, y2) {
  var dx = x2 - x1, dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy);
};

// Seeded random so posed screenshots and ?seed= runs are repeatable.
DC.makeRng = function (seed) {
  var s = (seed >>> 0) || 987654321;
  return function () {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
};

// Blend two #rrggbb colours; used for the sky as the day rolls on.
DC.mixColor = function (a, b, t) {
  var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  var r = Math.round(DC.lerp((pa >> 16) & 255, (pb >> 16) & 255, t));
  var g = Math.round(DC.lerp((pa >> 8) & 255, (pb >> 8) & 255, t));
  var bl = Math.round(DC.lerp(pa & 255, pb & 255, t));
  return 'rgb(' + r + ',' + g + ',' + bl + ')';
};

DC.RARITY = {
  common:    { label: 'COMMON',    color: '#7fd4c1', dark: '#1d6f5f', stars: 1 },
  rare:      { label: 'RARE',      color: '#57b6ff', dark: '#175d96', stars: 2 },
  epic:      { label: 'EPIC',      color: '#c792ff', dark: '#5e2ea6', stars: 3 },
  legendary: { label: 'LEGENDARY', color: '#ffd94d', dark: '#9a6a00', stars: 4 }
};

// Twelve invented species. zone: 0 shallow, 1 mid-water, 2 deep.
// pattern: plain | stripes | spots | bands | glow
DC.SPECIES = [
  { id: 'minnow',   name: 'Pebble Minnow',     rarity: 'common',    zone: 0, weight: 30,
    kg: [0.1, 0.5],   price: 8,    body: '#9fd8e8', belly: '#eafcff', fin: '#4fa8c9', pattern: 'plain',   shape: 0.30, fight: 0.4 },
  { id: 'dace',     name: 'Sunny Dace',        rarity: 'common',    zone: 0, weight: 26,
    kg: [0.2, 0.9],   price: 14,   body: '#ffd94d', belly: '#fff3c4', fin: '#f09a1f', pattern: 'stripes', shape: 0.34, fight: 0.5 },
  { id: 'perch',    name: 'Reed Perch',        rarity: 'common',    zone: 0, weight: 22,
    kg: [0.3, 1.4],   price: 20,   body: '#7ec850', belly: '#e9ffd2', fin: '#e4572e', pattern: 'bands',   shape: 0.42, fight: 0.7 },
  { id: 'mudcat',   name: 'Whisker Mudcat',    rarity: 'common',    zone: 1, weight: 18,
    kg: [0.8, 3.2],   price: 32,   body: '#a9805a', belly: '#f0dcbc', fin: '#6e4f30', pattern: 'spots',   shape: 0.38, fight: 0.9, whiskers: true },
  { id: 'trout',    name: 'Coral Trout',       rarity: 'rare',      zone: 1, weight: 11,
    kg: [0.6, 2.6],   price: 65,   body: '#ff8fa3', belly: '#ffe3ea', fin: '#e14b6d', pattern: 'spots',   shape: 0.36, fight: 1.1 },
  { id: 'pike',     name: 'Moonfin Pike',      rarity: 'rare',      zone: 1, weight: 9,
    kg: [1.2, 4.5],   price: 90,   body: '#b8c7e6', belly: '#f2f6ff', fin: '#5a74b8', pattern: 'stripes', shape: 0.26, fight: 1.3 },
  { id: 'bass',     name: 'Ember Bass',        rarity: 'rare',      zone: 1, weight: 8,
    kg: [1.0, 4.0],   price: 110,  body: '#ff9a3d', belly: '#ffe8c9', fin: '#c75b12', pattern: 'bands',   shape: 0.46, fight: 1.4 },
  { id: 'eel',      name: 'Velvet Eel',        rarity: 'rare',      zone: 2, weight: 7,
    kg: [0.9, 3.6],   price: 130,  body: '#8e6cc8', belly: '#d9c8ff', fin: '#5e3d99', pattern: 'plain',   shape: 0.16, fight: 1.5, eel: true },
  { id: 'sturgeon', name: 'Sapphire Sturgeon', rarity: 'epic',      zone: 2, weight: 4.2,
    kg: [3.0, 9.0],   price: 260,  body: '#3d7bd6', belly: '#cfe6ff', fin: '#1d4e96', pattern: 'spots',   shape: 0.34, fight: 1.9 },
  { id: 'angler',   name: 'Lantern Angler',    rarity: 'epic',      zone: 2, weight: 3.4,
    kg: [1.5, 5.5],   price: 340,  body: '#2ea8a0', belly: '#c9fff6', fin: '#14706a', pattern: 'glow',    shape: 0.52, fight: 2.0, lantern: true },
  { id: 'arowana',  name: 'Jade Arowana',      rarity: 'epic',      zone: 2, weight: 2.8,
    kg: [2.0, 7.0],   price: 430,  body: '#37c978', belly: '#e2ffe9', fin: '#d4af37', pattern: 'stripes', shape: 0.30, fight: 2.2 },
  { id: 'koi',      name: 'Aurora Koi',        rarity: 'legendary', zone: 2, weight: 1.1,
    kg: [4.0, 11.0],  price: 900,  body: '#ff7ad9', belly: '#fff0fa', fin: '#ffb03d', pattern: 'aurora',  shape: 0.40, fight: 2.6 }
];

DC.speciesById = function (id) {
  for (var i = 0; i < DC.SPECIES.length; i++) {
    if (DC.SPECIES[i].id === id) return DC.SPECIES[i];
  }
  return DC.SPECIES[0];
};

DC.ZONES = [
  { name: 'SHALLOW', x0: 330, x1: 545, color: '#ffe9a8', note: 'minnow, dace, perch' },
  { name: 'MID-WATER', x0: 545, x1: 750, color: '#a8ecff', note: 'trout, pike, bass' },
  { name: 'DEEP', x0: 750, x1: 992, color: '#c9b8ff', note: 'sturgeon, koi...' }
];

DC.zoneAtX = function (x) {
  if (x < DC.ZONES[1].x0) return 0;
  if (x < DC.ZONES[2].x0) return 1;
  return 2;
};

// Shop stock. Buying a tier equips it; owned tiers can be re-equipped free.
DC.SHOP = [
  { cat: 'RODS', key: 'rod', items: [
    { id: 'bamboo',   name: 'Bamboo Rod',    price: 0,    cast: 1.00, reel: 1.00, note: 'casts true, reels slow' },
    { id: 'fiberglass', name: 'Fiberglass Rod', price: 300, cast: 1.18, reel: 1.25, note: '+18% cast, faster reel' },
    { id: 'carbon',   name: 'Carbon Rod',    price: 800,  cast: 1.38, reel: 1.55, note: 'reach the deep water' },
    { id: 'aurora',   name: 'Aurora Rod',    price: 1800, cast: 1.60, reel: 1.90, note: 'legendary hands' }
  ]},
  { cat: 'BAIT', key: 'bait', items: [
    { id: 'worm',  name: 'Worm',      price: 0,   bite: 1.00, rare: 1.00, note: 'honest and wriggly', icon: '#e4572e' },
    { id: 'corn',  name: 'Sweet Corn', price: 80,  bite: 1.35, rare: 1.10, note: 'bites come quicker', icon: '#ffd94d' },
    { id: 'shrimp', name: 'Shrimp',   price: 200, bite: 1.55, rare: 1.45, note: 'rare fish notice it', icon: '#ff8fa3' },
    { id: 'glow',  name: 'Glow Lure', price: 450, bite: 1.80, rare: 2.10, note: 'deep fish cannot resist', icon: '#7dffce' }
  ]},
  { cat: 'LINE', key: 'line', items: [
    { id: 'basic',   name: 'Basic Line',   price: 0,   tough: 1.00, note: 'snaps if you bully it' },
    { id: 'braided', name: 'Braided Line', price: 250, tough: 1.60, note: 'forgives hard reeling' },
    { id: 'titan',   name: 'Titan Line',   price: 700, tough: 2.40, note: 'nearly unbreakable' }
  ]},
  { cat: 'BOAT', key: 'boat', items: [
    { id: 'dock',    name: 'Old Dock',     price: 0,    cast: 0,  rare: 1.00, note: 'creaks, but it floats' },
    { id: 'rowboat', name: 'Rowboat',      price: 600,  cast: 60, rare: 1.25, note: 'cast from further out' },
    { id: 'lantern', name: 'Lantern Boat', price: 1400, cast: 90, rare: 1.70, note: 'dusk fish gather round' }
  ]}
];

DC.shopItem = function (catKey, id) {
  for (var i = 0; i < DC.SHOP.length; i++) {
    if (DC.SHOP[i].key !== catKey) continue;
    for (var j = 0; j < DC.SHOP[i].items.length; j++) {
      if (DC.SHOP[i].items[j].id === id) return DC.SHOP[i].items[j];
    }
  }
  return DC.SHOP[0].items[0];
};

// Sky and water palettes for the four moods of a day.
DC.PHASES = [
  { name: 'DAWN',   at: 0.00, skyTop: '#ffc08a', skyLow: '#ffedc4', sun: '#ffdf6b', waterTop: '#45cfc4', waterLow: '#1a7d8c', hill: '#7fb069' },
  { name: 'NOON',   at: 0.34, skyTop: '#6fd4ff', skyLow: '#d8f6ff', sun: '#fff3a0', waterTop: '#3ad6d4', waterLow: '#14809e', hill: '#5da85e' },
  { name: 'GOLDEN', at: 0.67, skyTop: '#ffab6e', skyLow: '#ffe6b0', sun: '#ffb03d', waterTop: '#38bcb4', waterLow: '#177084', hill: '#6f9e57' },
  { name: 'DUSK',   at: 0.88, skyTop: '#7a6cc8', skyLow: '#ffb37a', sun: '#ff8a5c', waterTop: '#2a8aa8', waterLow: '#0e4a66', hill: '#4e7d52' }
];

DC.WEATHERS = [
  { id: 'clear',  name: 'CLEAR',  note: 'calm water, steady bites' },
  { id: 'breeze', name: 'BREEZE', note: 'casts drift, fish stir' },
  { id: 'rain',   name: 'RAIN SHOWER', note: 'fast bites, rare fish rise' }
];

DC.fmtGold = function (n) {
  var s = String(Math.round(n)), out = '';
  while (s.length > 3) { out = ',' + s.slice(-3) + out; s = s.slice(0, -3); }
  return s + out;
};

DC.fmtClock = function (sec) {
  sec = Math.max(0, Math.ceil(sec));
  var m = Math.floor(sec / 60), s = sec % 60;
  return m + ':' + (s < 10 ? '0' : '') + s;
};
