import { BLOB } from '../engine/rigs'
import { tf } from '../engine/shapes'
import type { ISpriteDef } from '../sprite-types'
import { SHADOW_REMODEL_SPRITES } from './shadow-remodel'

// Shadow line: the 11 forms (adult up from shadow-remodel.ts), the awakened fused form and the world boss (sboss).
// Ported from the prototype (docs/tamagotchi/prototypes/monster-arena/js/sprites).
export const SHADOW_SPRITES: Record<string, ISpriteDef> = {
  /* ----- Shadow line (owner picked A + B): shadow knights as the main branch, hooded wraiths as the alt branch ----- */
  wbaby: {
    size: 48,
    rig: BLOB,
    hover: 5,
    draw(s, P) {
      const [bx, by] = P.body,
        g = tf(s, 1, bx, by),
        t = P.tail
      g.R(
        [
          [18, 34],
          [12, 38],
          [8, 36 - t],
          [6, 31 - t],
        ],
        4,
        1,
        'wr2'
      )
      g.E(25, 28, 10, 10, 'wr')
      g.P(
        [
          [19, 21],
          [10, 15 - t],
          [13, 24],
        ],
        'wr'
      )
      g.P(
        [
          [15, 30],
          [15, 39],
          [19, 36],
          [22, 40],
          [25, 36],
          [28, 40],
          [31, 36],
          [35, 38],
          [35, 30],
        ],
        'wr'
      )
      g.ln(
        [
          [18, 20],
          [14, 19],
        ],
        '#a6a2bc'
      )
      g.ln(
        [
          [17, 34],
          [33, 34.6],
        ],
        '#6a40a8'
      )
      g.E(28, 28, 6, 6.2, 'void')
      for (const x of [25, 29]) {
        g.d(x, 27, '#f0d8ff')
        g.d(x + 1, 27, '#d08aff')
        g.d(x, 28, '#b04aff')
        g.d(x + 1, 28, '#7a2ad0')
      }
      g.d(27, 31, '#7a2ad0')
      g.d(28, 31.4, '#7a2ad0')
      g.E(36, 33, 1.8, 1.6, 'vten')
      g.E(15, 33, 1.8, 1.6, 'vten')
    },
    glows: [
      [26, 28, '#b04aff', 3],
      [30, 28, '#b04aff', 3],
    ],
    emit: [],
    mouth: [29, 31],
  },
  kbaby: {
    size: 48,
    rig: BLOB,
    hover: 4,
    draw(s, P) {
      const [bx, by] = P.body,
        g = tf(s, 1, bx, by),
        t = P.tail
      g.R(
        [
          [22, 34],
          [18, 39],
          [13, 41 - t],
          [9, 38 - t],
        ],
        5,
        1.4,
        'shdw'
      )
      g.R(
        [
          [24, 15],
          [19, 10],
          [13, 10 - t],
          [10, 13 - t],
        ],
        2.6,
        1,
        'cape'
      )
      g.E(24, 24, 10, 9.5, 'arm')
      g.P(
        [
          [14, 24],
          [34, 24],
          [33, 34],
          [15, 34],
        ],
        'arm'
      )
      g.ln(
        [
          [15, 23],
          [33, 23],
        ],
        '#a0a0c0'
      )
      g.ln(
        [
          [16, 32.6],
          [32, 32.6],
        ],
        '#2a2a3c'
      )
      g.P(
        [
          [18, 25],
          [34, 25],
          [34, 28],
          [18, 28],
        ],
        'void'
      )
      g.L(27, 28, 27, 31.4, 0.7, 'void')
      for (const x of [23, 29]) {
        g.d(x, 26, '#f0d8ff')
        g.d(x + 1, 26, '#b04aff')
        g.d(x, 27, '#b04aff')
        g.d(x + 1, 27, '#7a2ad0')
      }
      g.d(16, 30, '#a0a0c0')
      g.d(32, 21, '#a0a0c0')
      g.E(11, 33, 2.6, 2.2, 'arm2')
      g.E(37, 32, 2.6, 2.2, 'arm')
    },
    glows: [
      [24, 26, '#b04aff', 4],
      [30, 26, '#b04aff', 4],
    ],
    emit: [],
    mouth: [30, 29],
  },
  // knight ... wraithlord, sfused, shyghost and mistblob: the remodel (2026-11-14) in shadow-remodel.ts.
  ...SHADOW_REMODEL_SPRITES,
  /* ----- Shadow world boss (game: ราชาม่านเงา, a ghost king): a giant crowned phantom whose robe spreads like a curtain ----- */
  sboss: {
    size: 96,
    rig: BLOB,
    hover: 5,
    aura: { type: 'bosss', x: 48, y: 92, r: 38 },
    draw(s, P) {
      const [bx, by] = P.body,
        g = tf(s, 1, bx, by),
        t = P.tail
      // the veil: a wide curtain-like robe, ragged and fading at the bottom
      g.P(
        [
          [10, 92],
          [16, 80],
          [8, 88],
          [30, 40],
          [66, 40],
          [88, 88],
          [80, 80],
          [84, 92],
          [74, 84],
          [70, 92],
          [62, 84],
          [56, 92],
          [48, 84],
          [40, 92],
          [34, 84],
          [26, 92],
          [20, 84],
        ],
        'shdw'
      )
      g.P(
        [
          [18, 78],
          [32, 40],
          [64, 40],
          [80, 78],
          [72, 74],
          [66, 82],
          [58, 74],
          [50, 82],
          [42, 74],
          [34, 82],
          [26, 74],
        ],
        'wr'
      )
      for (const x of [30, 40, 48, 56, 66])
        g.ln(
          [
            [x + (x - 48) * 0.05, 46],
            [x + (x - 48) * 0.35, 74],
          ],
          '#35304a'
        )
      for (const x of [35, 52, 61])
        g.ln(
          [
            [x, 48],
            [x + (x - 48) * 0.3, 70],
          ],
          '#8c87a6'
        )
      g.ln(
        [
          [24, 64],
          [48, 68],
          [74, 64],
        ],
        '#6a40a8'
      )
      // arms: long sleeves, clawed hands, violet flames in the palms
      g.R(
        [
          [34, 46],
          [22, 50],
          [12, 44 - t],
        ],
        5,
        3,
        'wr'
      )
      for (const [x, y] of [
        [6, 38],
        [8, 35],
        [11, 34],
        [14, 36],
      ])
        g.R(
          [
            [11, 43 - t],
            [x, y - t],
          ],
          1.3,
          0.4,
          'vten'
        )
      g.E(10, 32 - t, 2.4, 3.2, 'vio')
      g.sp(10, 29.6 - t, 5, 1.6, 'vio')
      g.R(
        [
          [62, 46],
          [74, 50],
          [82, 46],
        ],
        5,
        3,
        'wr'
      )
      for (const [x, y] of [
        [88, 42],
        [89, 46],
        [88, 50],
        [85, 52],
      ])
        g.R(
          [
            [83, 46],
            [x, y],
          ],
          1.3,
          0.4,
          'vten'
        )
      g.E(90, 40, 2.4, 3.2, 'vio')
      g.sp(90, 37.6, 5, 1.6, 'vio')
      // shoulders and hood with a dark crown, face a void with big violet eyes and a jagged grin
      g.E(48, 42, 18, 8, 'wr')
      g.ln(
        [
          [32, 40],
          [48, 44],
          [64, 40],
        ],
        '#a6a2bc'
      )
      g.E(50, 26, 15, 15, 'wr')
      g.P(
        [
          [40, 14],
          [30, 6 - t],
          [34, 18],
        ],
        'wr'
      )
      g.ln(
        [
          [38, 14],
          [36, 24],
          [40, 34],
        ],
        '#a6a2bc'
      )
      g.E(53, 28, 9.4, 10, 'void')
      for (const [x, y] of [
        [49, 25],
        [57, 25],
      ]) {
        g.E(x, y, 2.2, 1.6, 'vio')
        g.d(x - 1, y - 0.6, '#f0d8ff')
      }
      g.ln(
        [
          [47, 32],
          [49, 34],
          [51, 32],
          [53, 34],
          [55, 32],
          [57, 34],
          [59, 32],
        ],
        '#b04aff'
      )
      for (const [dx, h] of [
        [-9, 7],
        [-4.5, 9],
        [0, 11],
        [4.5, 9],
        [9, 7],
      ])
        g.sp(51 + dx, 15 - Math.abs(dx) * 0.2, h, 2, 'arm', dx * 0.2)
      g.E(51, 15, 10, 2, 'arm')
      for (const dx of [-4.5, 0, 4.5]) g.d(51 + dx, 14.6, '#d08aff')
    },
    glows: [
      [49, 25, '#b04aff', 5],
      [57, 25, '#b04aff', 5],
      [10, 30, '#a04aff', 8],
      [90, 38, '#a04aff', 8],
    ],
    emit: [
      { x: 48, y: 88, type: 'smoke', rate: 3 },
      { x: 51, y: 10, type: 'glint', rate: 1.5 },
    ],
    mouth: [53, 32],
  },
}
