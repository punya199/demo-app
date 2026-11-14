'use strict'
// The 9 remodelled shadow forms (shadow-new-bitmaps.js) as uncut sprites: still drafts until the owner
// approves the look, then they are cut into parts like bolt-new.js.
for (const old of [
  'knight',
  'shyghost',
  'lantern',
  'knight2',
  'mistblob',
  'soulwraith',
  'knightlord',
  'wraithlord',
  'sfused',
]) {
  const id = 'ns_' + old
  ADV_EL[id] = 'shadow'
  ADV_DESIGN_W[id] = ADV_BMP[id].rows[0].length
  SPRITES[id] = ADV_SPRITE(id, QUAD, [['body']])
}
