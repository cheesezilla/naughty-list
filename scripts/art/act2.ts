/**
 * Act II placeholder art: simple generated SVGs for the Under-Ice, Frost-Chime and Sunken Bell-Vault content
 * (items, banners, rank badges). Data comes from scripts/art/act2.json (written when the content was added). Every
 * file is replaceable by custom art with the same name, like the rest of the set.
 */
import { readFileSync } from 'node:fs';
import { P, g, ol, line, circle, ellipse, rect, path, poly, sparkle, star, rng, shade } from './lib.js';

export interface Act2Item { slot: string; id: string; name: string; type?: string | null; look: string }
export interface Act2Imp { id: string; location: string; look: string }
const data = JSON.parse(readFileSync(new URL('./act2.json', import.meta.url), 'utf8')) as { imps: Act2Imp[]; items: Act2Item[]; colors: Record<string, string> };
export const act2Imps = new Map(data.imps.map((i) => [i.id, i]));
export const act2Items = data.items;
export const ACT2_LOCATIONS = Object.keys(data.colors);

const THEMES = ['#5fa8c8', '#d1763a', '#c0566f', '#8c5bb5', '#2f6f8f', '#e9c46a', '#4fa36b', '#9fd8ee'];
const colorOf = (id: string) => THEMES[Math.floor(rng(id)() * THEMES.length)]!;

const FLOOR = 340;
function typeGlyph(type: string | null | undefined, cx: number, cy: number) {
  if (type === 'tide') return path(`M${cx} ${cy - 30} Q${cx + 24} ${cy + 4} ${cx} ${cy + 24} Q${cx - 24} ${cy + 4} ${cx} ${cy - 30} Z`, ol(P.white, 6));
  if (type === 'carol') return circle(cx - 8, cy + 14, 12, ol(P.white, 6)) + path(`M${cx + 4} ${cy + 12} L${cx + 4} ${cy - 30} L${cx + 22} ${cy - 20}`, line(7, P.white));
  return star(cx, cy, 22, ol(P.white, 6));
}

const trap = (it: Act2Item) => {
  const c = colorOf(it.id);
  return g({},
    ellipse(300, FLOOR + 4, 120, 18, { fill: P.ink, opacity: 0.18 }),
    path('M200 340 Q196 210 300 176 Q404 210 400 340 Z', ol(c, 10)),
    rect(188, 322, 224, 26, ol(shade(c, -0.2), 8), 10),
    path('M236 300 Q236 226 280 204', line(10, shade(c, 0.35))),
    circle(300, 164, 24, ol(P.goldBright, 8)),
    typeGlyph(it.type, 300, 262),
    sparkle(410, 190, 18), sparkle(190, 230, 12),
  );
};
const base = (it: Act2Item) => {
  const c = colorOf(it.id);
  return g({},
    ellipse(300, 410, 190, 20, { fill: P.ink, opacity: 0.18 }),
    path('M120 344 L170 314 H430 L480 344 Z', ol(shade(c, 0.25), 8)),
    rect(120, 344, 360, 64, ol(c, 10), 12),
    ...[0, 1, 2, 3].map((i) => circle(190 + i * 74, 378, 11, { fill: shade(c, -0.25) })),
  );
};
const bait = (it: Act2Item) => {
  const c = colorOf(it.id);
  const v = Math.floor(rng(it.id + 'v')() * 3);
  const shape = v === 0 ? circle(256, 266, 120, ol(c, 10)) + path('M160 226 Q256 170 352 226', line(12, shade(c, 0.4)))
    : v === 1 ? path('M256 130 Q392 270 340 360 Q256 430 172 360 Q120 270 256 130 Z', ol(c, 10))
    : ellipse(256, 300, 150, 80, ol(shade(c, -0.1), 10)) + ellipse(256, 240, 126, 84, ol(c, 10));
  return g({}, ellipse(256, 420, 130, 20, { fill: P.ink, opacity: 0.18 }), shape, circle(214, 236, 14, { fill: P.white, opacity: 0.5 }), sparkle(380, 150, 20));
};
const charm = (it: Act2Item) => {
  const c = colorOf(it.id);
  return g({}, ellipse(256, 430, 110, 16, { fill: P.ink, opacity: 0.18 }),
    circle(256, 130, 36, { fill: 'none', stroke: P.ink, 'stroke-width': 22 }), circle(256, 130, 36, { fill: 'none', stroke: P.goldBright, 'stroke-width': 12 }),
    path('M256 166 L256 220', line(14, P.ink)), circle(256, 300, 96, ol(c, 10)), circle(256, 300, 56, ol(shade(c, 0.35), 8)), circle(232, 276, 16, { fill: P.white, opacity: 0.6 }), sparkle(370, 210, 22));
};
const material = (it: Act2Item) => {
  const c = colorOf(it.id);
  return g({}, ellipse(256, 430, 130, 18, { fill: P.ink, opacity: 0.18 }),
    poly([[256, 90], [380, 180], [350, 350], [256, 420], [160, 350], [132, 180]], ol(c, 10)),
    poly([[256, 90], [300, 230], [256, 420], [212, 230]], { fill: shade(c, 0.3), opacity: 0.75 }),
    path('M170 190 L256 250 L342 190', line(7, shade(c, -0.3))), sparkle(390, 120, 20), sparkle(130, 300, 14));
};
export const act2Item = (it: Act2Item): string => ({ traps: trap, bases: base, baits: bait, charms: charm, materials: material }[it.slot] ?? material)(it);

// ---------------------------------------------------------------- banners (1170 x 470)
const BW = 1170, BH = 470, FY = 360;
const THEME: Record<string, { wall: string; dark: string; floor: string; motif: () => string }> = {
  brine_shelf: { wall: '#b6dcea', dark: '#8fc3d8', floor: '#e8f4f8', motif: () => [0, 1, 2, 3].map((i) => path(`M0 ${200 + i * 40} Q150 ${170 + i * 40} 300 ${200 + i * 40} T600 ${200 + i * 40} T900 ${200 + i * 40} T1200 ${200 + i * 40}`, line(10, '#5fa8c8'))).join('') + [150, 500, 880].map((x) => path(`M${x} ${FY} L${x + 30} 120 L${x + 60} ${FY} Z`, ol('#d8f1fa', 8))).join('') },
  thermal_vents: { wall: '#7a4a35', dark: '#5e3827', floor: '#4a3a34', motif: () => [120, 340, 830, 1040].map((x) => rect(x, 60, 36, 300, ol('#d4a24a', 8), 8) + circle(x + 18, 40, 22, { fill: '#e8e0d0', opacity: 0.7 })).join('') + circle(585, 250, 70, ol('#d1763a', 10)) },
  chime_gallery: { wall: '#e8d2dc', dark: '#d9b3c2', floor: '#c9b8a8', motif: () => [100, 240, 380, 780, 920, 1060].map((x, i) => path(`M${x} 0 L${x} ${120 + (i % 3) * 30}`, line(5, P.ink)) + poly([[x - 16, 120 + (i % 3) * 30], [x + 16, 120 + (i % 3) * 30], [x, 220 + (i % 3) * 30]], ol('#d8f1fa', 7))).join('') },
  snowlight_playhouse: { wall: '#cdbbdd', dark: '#b79fcd', floor: '#7d6a8c', motif: () => path(`M0 0 H300 Q250 180 280 ${FY} H0 Z`, ol('#b3261e', 8)) + path(`M${BW} 0 H870 Q920 180 890 ${FY} H${BW} Z`, ol('#b3261e', 8)) + rect(320, 250, 530, 24, ol('#8a5a3a', 8), 6) + [400, 585, 770].map((x) => circle(x, 120, 26, ol('#e9c46a', 8)) + path(`M${x - 40} 150 L${x - 90} 250 H${x + 90} L${x + 40} 150 Z`, { fill: '#fdf8ef', opacity: 0.45 })).join('') },
  sunken_bell_vault: { wall: '#2f6f8f', dark: '#245a75', floor: '#1d3a52', motif: () => circle(585, 190, 120, ol('#d4a24a', 12)) + path('M585 70 L585 30', line(12)) + [200, 980].map((x) => path(`M${x} 0 Q${x + 30} 150 ${x} ${FY}`, line(8, '#3d92b5'))).join('') },
  hearthfire_kitchens: { wall: '#d9b48a', dark: '#b88a5e', floor: '#6b4a38', motif: () => rect(440, 90, 300, 260, ol('#3a1405', 10), 20) + rect(480, 150, 220, 200, { fill: '#e8742a' }, 12) + [140, 260, 920, 1040].map((x) => circle(x, 150, 34, ol('#b87333', 8)) + path(`M${x} 0 V116`, line(6, '#5a3d28'))).join('') + rect(80, 300, 280, 22, ol('#8a5a3a', 8)) + rect(820, 300, 280, 22, ol('#8a5a3a', 8)) },
};
export const act2Location = (id: string): string => {
  const t = THEME[id]!;
  return g({}, rect(0, 0, BW, BH, { fill: t.wall }),
    ...Array.from({ length: 12 }, (_, i) => rect(i * 100, 0, 50, FY, { fill: t.dark, opacity: 0.25 })),
    t.motif(), rect(0, FY, BW, BH - FY, { fill: t.floor }), path(`M0 ${FY} H${BW}`, line(8)),
    `<defs><radialGradient id="vig-${id}" cx="0.5" cy="0.6" r="0.75"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.35"/></radialGradient></defs>`,
    rect(0, 0, BW, BH, { fill: `url(#vig-${id})` }));
};

// ---------------------------------------------------------------- rank badges 6 and 7
export const act2Ranks: Record<number, { look: string; draw: () => string }> = {
  6: { look: 'gold bell-shaped medal over teal waves with a music note, teal ribbon tails', draw: () => g({}, path('M88 170 L60 246 L92 230 L108 250 L124 180 Z', ol('#2f6f8f', 8)), path('M168 170 L196 246 L164 230 L148 250 L132 180 Z', ol('#2f6f8f', 8)), path('M128 24 Q60 40 60 130 L40 160 H216 L196 130 Q196 40 128 24 Z', ol(P.goldBright, 8)), circle(128, 174, 16, ol(P.gold, 6)), path('M60 120 Q94 100 128 120 T196 120', line(7, '#5fa8c8')), sparkle(40, 50, 16)) },
  7: { look: 'grand crimson and gold crown medal with a pearl and holly, deep blue ribbon tails', draw: () => g({}, path('M88 170 L60 246 L92 230 L108 250 L124 180 Z', ol('#24335e', 8)), path('M168 170 L196 246 L164 230 L148 250 L132 180 Z', ol('#24335e', 8)), circle(128, 112, 90, ol(P.red, 8)), poly([[60, 150], [60, 80], [94, 110], [128, 62], [162, 110], [196, 80], [196, 150]], ol(P.goldBright, 8)), circle(128, 126, 14, ol(P.white, 5)), sparkle(36, 40, 18), sparkle(222, 44, 14)) },
};

export const MAP_EXTRA = {
  brine_shelf: { x: 280, y: 560 },
  thermal_vents: { x: 250, y: 790 },
  chime_gallery: { x: 640, y: 160 },
  snowlight_playhouse: { x: 960, y: 150 },
  sunken_bell_vault: { x: 1400, y: 520 },
  hearthfire_kitchens: { x: 1010, y: 800 },
};
export const act2Chambers = (): string => g({},
  ...Object.entries(MAP_EXTRA).map(([id, { x, y }]) => g({}, ellipse(x, y, 120, 70, ol(P.nightMid, 10)), ellipse(x, y + 6, 104, 58, { fill: THEME[id]!.wall }), id === 'sunken_bell_vault' ? circle(x, y, 26, ol(P.goldBright, 6)) : circle(x, y, 20, { fill: THEME[id]!.dark })))
);
