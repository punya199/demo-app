'use strict'
// Section "สายเงาโฉมใหม่": the 9 remodelled shadow forms as still drafts beside the current art,
// waiting for the owner's approval before they are cut into parts and animated (sprites/shadow-new.js).
{
  const FORMS = [
    ['knight', 'อัศวินเงา', 'ร่างโต', 'พัดดาบเงา: ฟันกวาด ปล่อยคมดาบเงาสามเส้นเป็นพัด'],
    ['shyghost', 'ผีเงาขี้อาย', 'ร่างโต', 'ลอยหนี: หดตัวซ่อนในฮู้ด แล้วจางหายถอยหลัง'],
    ['lantern', 'ภูตตะเกียงเงา', 'ร่างโต', 'ไฟโคมเงียบ: ยื่นตะเกียงยิงลูกไฟวิญญาณ'],
    ['knight2', 'อัศวินเงาเกราะทมิฬ', 'ร่างสมบูรณ์', 'โล่ทมิฬ: พุ่งกระแทกโล่'],
    ['mistblob', 'ม่านหมอกขี้เกียจ', 'ร่างสมบูรณ์', 'กลืนกลบ: พ่นหมอกเป็นวงรอบตัว'],
    ['soulwraith', 'ภูตโคมวิญญาณ', 'ร่างสมบูรณ์', 'เปลวพิษวิญญาณ: เหวี่ยงตะเกียงโซ่ ไฟพิษสีเขียว'],
    ['knightlord', 'จอมอัศวินเงา', 'ร่างสูงสุด', 'อวสานเงา: ฟันดาบใหญ่ลงเป็นจันทร์เสี้ยวเงา'],
    ['wraithlord', 'เจ้าภูตเงา', 'ร่างสูงสุด', 'จักรวาลเงา: แยกร่างเงา หลบแล้วสวนด้วยเคียว'],
    ['sfused', 'เงาผู้ตื่น', 'ร่างผสม', 'อวสานเงาไร้ตัวตน: ฟันดาบยักษ์ คมเงาแตกหลายเส้น'],
  ]
  const box = document.getElementById('shadownew-cards')
  if (box)
    FORMS.forEach(([old, name, stage, skill], i) => {
      const id = 'ns_' + old
      STAGE_OF[id] = STAGE_OF[old]
      const d = document.createElement('div')
      d.className = 'show shadow'
      const cv = document.createElement('canvas')
      cv.width = 104
      cv.height = 104
      cv.setAttribute('aria-label', name + ' แบบใหม่')
      const was = document.createElement('canvas')
      was.width = 104
      was.height = 104
      was.style.opacity = '0.75'
      was.setAttribute('aria-label', name + ' แบบเดิม')
      const pair = document.createElement('div')
      pair.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;align-items:end;gap:4px'
      pair.append(cv, was)
      d.append(pair)
      d.insertAdjacentHTML(
        'beforeend',
        `<h3>${i + 1}. ${name} <span class="chip new">ภาพนิ่ง</span></h3>` +
          `<p class="hint">${stage} · ${skill}</p><p class="hint">รูปขวาจางคือแบบเดิม</p>`
      )
      box.append(d)
      addCard(cv, id, null, 8, true)
      addCard(was, old, null, 8, true)
    })
}
