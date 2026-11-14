import { SHADOW_BMP, SHADOW_DESIGN_W } from '../bitmaps/shadow-bitmaps'
import { BIPED, BLOB } from '../engine/rigs'
import type { IGlow, IRig, ISpriteDef } from '../sprite-types'
import { ADV_SPRITE, type AdvPart } from './adventure'
import type { IRemodelExtra } from './bolt-remodel'

// The shadow line from adult up, remodelled from the owner's AI sheet (2026-11-14), ported from the
// prototype (docs/tamagotchi/prototypes/monster-arena/js/sprites/shadow-new.js): bitmaps from
// shadow-bitmaps.ts cut into parts like the adventure enemies (ADV_SPRITE, see adventure.ts for the part
// kinds), under the same ids as the hand-drawn forms they replace (shyghost and mistblob used to live in
// dark.ts), so the backend's sprite ids are unchanged. Knights walk (BIPED: sword / shield arm, cape on the
// tail pose), ghosts hover (BIPED with hover: lantern or scythe arms, smoky lower body on the tail pose), the
// mist floats (BLOB). Glows are given on the bitmap grid and moved onto the sprite grid here.

const NEW_SHADOW: Record<string, [IRig, AdvPart[], IRemodelExtra]> = {
  knight: [
    BIPED,
    [
      ['cape', (x, y) => x <= 14 && y >= 15, 'swing', 'tail', 15, 18, -1, 0, 14],
      ['legB', (x, y) => x >= 15 && x <= 22 && y >= 29, 'leg', 'bl', 29, 35],
      ['body'],
      ['legF', (x, y) => x >= 23 && x <= 31 && y >= 29, 'leg', 'bf', 29, 35],
      ['head', (x, y) => x >= 17 && x <= 31 && y <= 13, 'rigid', 'head', 0.6, 1.5],
      ['sword', (x, y) => x >= 27 && y >= 19 && y <= 28, 'rigid', 'arm', 0.7, 3],
    ],
    { mouth: [38, 24], glows: [[26, 8, '#b04aff', 3, 'head']] },
  ],
  shyghost: [
    BIPED,
    [
      ['tail', (x, y) => (x <= 14 && y >= 18) || y >= 31, 'swing', 'tail', 20, 28, -1.2, 0, 14],
      ['body'],
      ['hands', (x, y) => x >= 30 && y >= 19 && y <= 29, 'rigid', 'arm', 0.5, 1.5],
    ],
    { hover: 5, mouth: [34, 16], glows: [[30, 14, '#b04aff', 3]] },
  ],
  lantern: [
    BIPED,
    [
      [
        'tail',
        (x, y) => (x <= 14 && y >= 14) || (y >= 37 && x <= 28),
        'swing',
        'tail',
        15,
        24,
        -1.2,
        0,
        16,
      ],
      ['body'],
      ['head', (x, y) => x >= 14 && x <= 32 && y <= 15, 'rigid', 'head', 0.5, 1.5],
      ['lamp', (x, y) => x >= 33 && y >= 15, 'rigid', 'arm', 0.7, 2],
    ],
    {
      hover: 5,
      mouth: [40, 30],
      glows: [[40, 30, '#7dff9a', 5]],
      emit: [{ x: 40, y: 30, type: 'glint', rate: 1.5 }],
    },
  ],
  knight2: [
    BIPED,
    [
      ['cape', (x, y) => x <= 14 && y >= 26, 'swing', 'tail', 15, 30, -1, 0, 14],
      ['legB', (x, y) => x >= 14 && x <= 25 && y >= 44, 'leg', 'bl', 44, 51],
      ['body'],
      ['legF', (x, y) => x >= 26 && x <= 37 && y >= 44, 'leg', 'bf', 44, 51],
      ['head', (x, y) => x >= 20 && x <= 40 && y <= 15, 'rigid', 'head', 0.6, 1.5],
      ['shield', (x, y) => x >= 38 && y >= 16, 'rigid', 'arm', 0.6, 2.5],
    ],
    { mouth: [50, 30], glows: [[48, 30, '#b04aff', 5]] },
  ],
  mistblob: [
    BLOB,
    [['wisps', (x, y) => x <= 10 && y >= 20, 'swing', 'tail', 11, null, 0, -1, 10], ['body']],
    {
      hover: 4,
      mouth: [44, 26],
      glows: [
        [36, 19, '#b04aff', 3, 'body'],
        [45, 19, '#b04aff', 3, 'body'],
      ],
      emit: [{ x: 29, y: 38, type: 'smoke', rate: 2 }],
    },
  ],
  soulwraith: [
    BIPED,
    [
      ['tail', (x, y) => x <= 12 && y >= 10, 'swing', 'tail', 13, 30, -1.2, 0, 12],
      ['body'],
      ['head', (x, y) => x >= 18 && x <= 40 && y <= 13, 'rigid', 'head', 0.5, 1.5],
      ['lamp', (x, y) => x >= 38 && y >= 29, 'rigid', 'arm', 0.7, 2],
    ],
    {
      hover: 5,
      mouth: [47, 37],
      glows: [[47, 37, '#7dff9a', 6]],
      emit: [{ x: 47, y: 37, type: 'glint', rate: 1.5 }],
    },
  ],
  knightlord: [
    BIPED,
    [
      ['cape', (x, y) => x <= 22 && y >= 30, 'swing', 'tail', 23, 34, -1, 0, 22],
      ['legB', (x, y) => x >= 24 && x <= 35 && y >= 55, 'leg', 'bl', 55, 60],
      ['body'],
      ['legF', (x, y) => x >= 36 && x <= 48 && y >= 55, 'leg', 'bf', 55, 60],
      ['head', (x, y) => x >= 24 && x <= 48 && y <= 21, 'rigid', 'head', 0.6, 1.5],
      ['sword', (x, y) => x >= 40 && y >= 36, 'rigid', 'arm', 0.7, 3],
    ],
    {
      aura: { type: 'shadm', r: 30 },
      mouth: [66, 50],
      glows: [[36, 26, '#b04aff', 6]],
      emit: [{ x: 64, y: 50, type: 'glint', rate: 1.5 }],
    },
  ],
  wraithlord: [
    BIPED,
    [
      ['tail', (_x, y) => y >= 52, 'swing', 'tail', null, 52, -1.2, 0, 14],
      ['scythe', (x, y) => x <= 24 && y <= 40, 'rigid', 'arm2', 0.6, 2],
      ['body'],
      ['head', (x, y) => x >= 36 && x <= 52 && y <= 20, 'rigid', 'head', 0.5, 1.5],
      ['lamp', (x, y) => x >= 52 && y >= 34, 'rigid', 'arm', 0.6, 2],
    ],
    {
      hover: 6,
      aura: { type: 'shadm', r: 30 },
      mouth: [62, 44],
      glows: [[62, 44, '#d08aff', 6]],
      emit: [{ x: 62, y: 44, type: 'glint', rate: 1.5 }],
    },
  ],
  sfused: [
    BIPED,
    [
      ['tail', (x, y) => y >= 74 && x <= 34, 'swing', 'tail', null, 74, -1, 0, 12],
      ['flame', (x, y) => x <= 12 && y >= 26 && y <= 46, 'rigid', 'arm2', 0.6, 2],
      ['body'],
      ['head', (x, y) => x >= 18 && x <= 44 && y <= 24, 'rigid', 'head', 0.5, 1.5],
      ['sword', (x, y) => x >= 36 && y >= 56, 'rigid', 'arm', 0.7, 3],
    ],
    {
      hover: 5,
      aura: { type: 'twins', r: 34 },
      mouth: [60, 72],
      glows: [[34, 34, '#b04aff', 6]],
      emit: [
        { x: 4, y: 34, type: 'glint', rate: 2 },
        { x: 24, y: 80, type: 'smoke', rate: 2 },
      ],
    },
  ],
}

export const SHADOW_REMODEL_SPRITES: Record<string, ISpriteDef> = Object.fromEntries(
  Object.entries(NEW_SHADOW).map(([old, [rig, parts, extra]]) => {
    const id = 'ns_' + old,
      { glows = [], aura, ...rest } = extra,
      b = SHADOW_BMP[id],
      def = ADV_SPRITE(id, rig, parts, rest, { b, w: SHADOW_DESIGN_W[id] }),
      ox = Math.round((def.size - b.rows[0].length) / 2),
      oy = def.size - b.rows.length - 2
    def.glows = glows.map(([x, y, ...g]) => [x + ox, y + oy, ...g] as IGlow)
    if (aura) def.aura = { ...aura, x: def.size / 2, y: def.size - 6 }
    return [old, def]
  })
)
