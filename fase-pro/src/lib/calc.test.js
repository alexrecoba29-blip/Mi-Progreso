import assert from 'node:assert/strict'
import { calcNutrition, calcTraining, buildWhatsAppUrl } from './calc.js'

const base = { sexo: 'hombre', edad: 30, peso: 80, altura: 180, grasa: '', dias: 4 }
// Mifflin: 800+1125-150+5 = 1780; x1.465 = 2607.7
const TDEE = 1780 * 1.465
const near = (a, b, m) => assert.ok(Math.abs(a - b) <= 1, `${m}: ${a} vs ${b}`)

// Ganar masa: +12% sin cambio por nivel; proteína por nivel
const n = calcNutrition({ ...base, objetivo: 'ganar', nivel: 'intermedio' })
assert.equal(n.bmr, 1780); near(n.kcal, TDEE * 1.12, 'ganar'); assert.equal(n.protein, 176)
assert.ok(Math.abs(n.protein * 4 + n.carbs * 4 + n.fat * 9 - n.kcal) < 10)

// Perder grasa: déficit y proteína por nivel
for (const [nivel, def, pg] of [['principiante', 0.22, 2.0], ['intermedio', 0.18, 2.2], ['avanzado', 0.15, 2.4], ['rendimiento', 0.15, 2.6]]) {
  const x = calcNutrition({ ...base, objetivo: 'perder', nivel })
  near(x.kcal, TDEE * (1 - def), `kcal ${nivel}`)
  assert.equal(x.protein, Math.round(80 * pg), `prot ${nivel}`)
  assert.equal(x.adjustPct, -Math.round(def * 100))
  const fatPct = nivel === 'rendimiento' ? 0.2 : 0.25
  assert.ok(Math.abs(x.fat - (x.kcal * fatPct) / 9) <= 1, `grasa ${nivel}`)
  assert.ok(Math.abs(x.protein * 4 + x.carbs * 4 + x.fat * 9 - x.kcal) < 10)
}
// Alto Rendimiento tiene más carbos que Avanzado (grasas 20% vs 25%) al mismo déficit
assert.ok(calcNutrition({ ...base, objetivo: 'perder', nivel: 'rendimiento' }).carbs > 0)

// Mantenimiento: sin cambio calórico
near(calcNutrition({ ...base, objetivo: 'mantener', nivel: 'avanzado' }).kcal, TDEE, 'mantener')

// Katch-McArdle: 80kg 15% => LBM 68 => 370+1468.8 = 1839
const k = calcNutrition({ ...base, grasa: 15, objetivo: 'perder', nivel: 'avanzado' })
assert.equal(k.method, 'Katch-McArdle'); assert.equal(k.bmr, 1839); assert.equal(k.protein, 192)

for (const d of [3, 4, 5, 6]) for (const nv of ['principiante', 'intermedio', 'avanzado']) {
  const t = calcTraining({ dias: d, nivel: nv })
  assert.equal(t.days.length, d)
  for (const day of t.days) assert.ok(day.total >= 16 && day.total <= 24, `${d}d ${nv} ${day.name}: ${day.total} series`)
  for (const w of t.weekly) assert.ok(w.sets >= 4, `${d}d ${nv} ${w.name}: ${w.sets}`)
}
const url = buildWhatsAppUrl({ nombre: 'Ana', whatsapp: '+51 900 111 222', objetivo: 'perder', dias: 4, nivel: 'intermedio' }, n)
assert.ok(url.startsWith('https://wa.me/51938816765?text='))
assert.ok(decodeURIComponent(url).includes('Mi WhatsApp: +51 900 111 222'))
const r = calcNutrition({ sexo: 'hombre', edad: 30, peso: 80, altura: 180, grasa: '', dias: 5, objetivo: 'ganar', nivel: 'rendimiento' })
assert.equal(r.protein, 208); assert.equal(r.fatPct, 20)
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
const names = (rt) => rt.flatMap((d) => d.groups.flatMap((g) => g.exercises.map((e) => e.name)))
const banned = {
  hombro: ['Press banca con barra', 'Press inclinado con barra', 'Press militar con barra', 'Press cerrado o fondos', 'Press en máquina o fondos'],
  lumbar: ['Sentadilla con barra', 'Sentadilla hack o frontal', 'Peso muerto rumano', 'Peso muerto rumano con mancuernas'],
  rodilla: ['Sentadilla con barra', 'Sentadilla hack o frontal', 'Zancadas caminando'],
}
for (const [mol, list] of Object.entries(banned)) for (const d of [3, 4, 5, 6]) {
  const tp = calcTraining({ dias: d, nivel: 'intermedio' })
  const rt = buildRoutine(tp, mol)
  const all = names(rt)
  for (const b of list) assert.ok(!all.includes(b), `${mol} ${d}d contiene ${b}`)
  for (const day of rt) for (const g of day.groups) assert.equal(g.exercises.reduce((a, e) => a + e.sets, 0), g.sets)
}
assert.ok(names(buildRoutine(calcTraining({ dias: 4, nivel: 'intermedio' }), 'hombro')).includes('Press de pecho en máquina'))
assert.ok(names(buildRoutine(calcTraining({ dias: 4, nivel: 'intermedio' }), 'lumbar')).includes('Prensa de piernas'))
assert.ok(names(buildRoutine(calcTraining({ dias: 4, nivel: 'intermedio' }), 'rodilla')).includes('Hip thrust con barra'))
assert.ok(names(buildRoutine(calcTraining({ dias: 4, nivel: 'intermedio' }))).includes('Press banca con barra'))
const wa = (m) => decodeURIComponent(buildWhatsAppUrl({ nombre: 'A', whatsapp: '1', objetivo: 'ganar', dias: 5, nivel: 'intermedio', molestia: m }, r))
assert.ok(wa('rodilla').includes('Molestia articular: Rodilla'))
assert.ok(!wa('ninguna').includes('Molestia'))
const sh = buildRoutine(calcTraining({ dias: 4, nivel: 'intermedio' }), 'hombro')
const allSh = names(sh)
assert.ok(!allSh.includes('Press de hombro con mancuernas'))
assert.ok(allSh.includes('Elevaciones laterales en polea + Pájaros en máquina'))
// sin repetir las laterales en polea en el mismo día que el combo
for (const day of sh) for (const g of day.groups) if (g.exercises.some((e) => e.name.includes('+ Pájaros'))) assert.ok(!g.exercises.some((e) => e.name === 'Elevaciones laterales en polea'))
for (const day of buildRoutine(calcTraining({ dias: 5, nivel: 'avanzado' }))) for (const g of day.groups) for (const e of g.exercises) assert.ok(/^[\d\s\-a-z]+$/.test(e.rest), `descanso: ${e.rest}`)
// ---- Auditoría: valores extremos ----
import { WHATSAPP_NUMBER, COACH_MESSAGE, buildCoachUrl } from './calc.js'
const finite = (o, ctx) => { for (const [k, v] of Object.entries(o)) if (typeof v === 'number' && k !== 'adjustPct') assert.ok(Number.isFinite(v) && v >= 0, `${ctx} ${k}=${v}`) }
let cases = 0
for (const sexo of ['hombre', 'mujer']) for (const peso of [35, 50, 250]) for (const altura of [130, 175, 230]) for (const edad of [14, 80])
  for (const grasa of ['', 3, 60]) for (const dias of [3, 6]) for (const objetivo of ['perder', 'mantener', 'ganar']) for (const nivel of ['principiante', 'intermedio', 'avanzado', 'rendimiento']) {
    const nn = calcNutrition({ sexo, edad, peso, altura, grasa, dias, objetivo, nivel })
    const ctx = JSON.stringify({ sexo, edad, peso, altura, grasa, dias, objetivo, nivel })
    finite(nn, ctx)
    const m = buildMeals(nn)
    finite(m.total, ctx)
    for (const meal of m.meals) { finite(meal, ctx); for (const it of meal.items) assert.ok(Number.isFinite(it.qty) && it.qty > 0, ctx) }
    cases++
  }
console.log('fuzz casos:', cases)

// ---- Auditoría: enlaces de WhatsApp ----
assert.equal(WHATSAPP_NUMBER, '51938816765')
const nasty = 'Ana & Co #1 ?x=1 "ñ" 🔥\nlinea2 %20'
const u2 = buildWhatsAppUrl({ nombre: nasty, whatsapp: '+51 900 111 222', objetivo: 'ganar', dias: 5, nivel: 'intermedio', molestia: 'lumbar' }, r)
assert.ok(u2.startsWith('https://wa.me/51938816765?text='))
assert.ok(!/[ \n#"]/.test(u2.split('?text=')[1]), 'texto sin codificar')
assert.ok(decodeURIComponent(u2.split('?text=')[1]).includes(nasty))
assert.equal(buildCoachUrl(), 'https://wa.me/51938816765?text=' + encodeURIComponent(COACH_MESSAGE))
console.log('OK plan')

// ---- leads (Google Sheets) ----
import { sendLead } from './leads.js'
const calls = []
globalThis.fetch = (url, opts) => { calls.push([url, opts]); return Promise.resolve({}) }
assert.equal(await sendLead({ nombre: ' Ana ', whatsapp: ' 999 ', objetivo: 'perder', nivel: 'rendimiento', molestia: 'rodilla' }, ''), false)
assert.equal(calls.length, 0)
assert.equal(await sendLead({ nombre: ' Ana ', whatsapp: ' 999 ', objetivo: 'perder', nivel: 'rendimiento', molestia: 'rodilla' }, 'https://script.google.com/macros/s/X/exec'), true)
assert.deepEqual(JSON.parse(calls[0][1].body), { nombre: 'Ana', whatsapp: '999', objetivo: 'Perder grasa', nivel: 'Avanzado / Alto Rendimiento', molestia: 'Rodilla' })
globalThis.fetch = () => Promise.reject(new Error('offline'))
assert.equal(await sendLead({ nombre: 'A', whatsapp: '1', objetivo: 'ganar', nivel: 'intermedio' }, 'https://x/exec'), false)
console.log('OK leads')
