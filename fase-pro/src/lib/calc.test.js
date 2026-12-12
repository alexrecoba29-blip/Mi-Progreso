import assert from 'node:assert/strict'
import { calcNutrition, calcTraining, buildWhatsAppUrl } from './calc.js'

// Hombre 30a, 80kg, 180cm: Mifflin = 800+1125-150+5 = 1780; x1.465 (4d) = 2607.7; +12% = 2921
const n = calcNutrition({ sexo: 'hombre', edad: 30, peso: 80, altura: 180, grasa: '', dias: 4, objetivo: 'ganar' })
assert.equal(n.bmr, 1780); assert.equal(n.kcal, 2921); assert.equal(n.protein, 176)
assert.ok(Math.abs(n.protein * 4 + n.carbs * 4 + n.fat * 9 - n.kcal) < 10)

// Katch-McArdle: 80kg 15% => LBM 68 => 370+1468.8 = 1839
const k = calcNutrition({ sexo: 'hombre', edad: 30, peso: 80, altura: 180, grasa: 15, dias: 4, objetivo: 'perder' })
assert.equal(k.method, 'Katch-McArdle'); assert.equal(k.bmr, 1839); assert.equal(k.protein, 192)

for (const d of [3, 4, 5, 6]) for (const nv of ['principiante', 'intermedio', 'avanzado']) {
  const t = calcTraining({ dias: d, nivel: nv })
  assert.equal(t.days.length, d)
  for (const w of t.weekly) {
    const [lo, hi] = t.range
    assert.ok(w.sets >= lo - 2 && w.sets <= hi + 2, `${d}d ${nv} ${w.name}: ${w.sets}`)
  }
}
const url = buildWhatsAppUrl({ nombre: 'Ana', whatsapp: '+51 900 111 222', objetivo: 'perder', dias: 4, nivel: 'intermedio' }, n)
assert.ok(url.startsWith('https://wa.me/51938816765?text='))
assert.ok(decodeURIComponent(url).includes('Mi WhatsApp: +51 900 111 222'))
const r = calcNutrition({ sexo: 'hombre', edad: 30, peso: 80, altura: 180, grasa: '', dias: 5, objetivo: 'ganar', nivel: 'rendimiento' })
assert.equal(r.protein, 208)
const u1 = decodeURIComponent(buildWhatsAppUrl({ nombre: 'A', whatsapp: '1', objetivo: 'ganar', dias: 5, nivel: 'rendimiento' }, r))
assert.ok(u1.split('?text=')[1].startsWith('[LEAD RENDIMIENTO]'))
assert.ok(decodeURIComponent(url).split('?text=')[1].startsWith('[LEAD ESTÁNDAR]'))
assert.equal(calcTraining({ dias: 4, nivel: 'rendimiento' }).range[1], 20)
console.log('OK')

// ---- plan.js ----
import { buildRoutine, buildMeals } from './plan.js'
for (const d of [3, 4, 5, 6]) for (const nv of ['principiante', 'intermedio', 'rendimiento']) {
  const rt = buildRoutine(calcTraining({ dias: d, nivel: nv }))
  for (const day of rt) for (const g of day.groups) {
    assert.equal(g.exercises.reduce((a, e) => a + e.sets, 0), g.sets)
    assert.ok(g.exercises.length >= 1)
  }
}
for (const [sexo, peso, altura, edad, ob, dias] of [['hombre', 80, 180, 30, 'ganar', 5], ['mujer', 55, 160, 28, 'perder', 3], ['mujer', 62, 165, 35, 'mantener', 4], ['hombre', 100, 185, 40, 'perder', 6]]) {
  const nn = calcNutrition({ sexo, edad, peso, altura, grasa: '', dias, objetivo: ob, nivel: 'intermedio' })
  const { total } = buildMeals(nn)
  const dev = (a, b) => Math.abs(a - b) / b
  assert.ok(dev(total.p, nn.protein) < 0.06 && dev(total.c, nn.carbs) < 0.08 && dev(total.f, nn.fat) < 0.12, JSON.stringify({ nn, total }))
}
console.log('OK plan')
