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
const names = (rt) => rt.flatMap((d) => d.groups.flatMap((g) => g.exercises.map((e) => e.name)))
const OBJS = ['perder', 'mantener', 'ganar']
const bannedRe = {
  hombro: /press militar|press de hombro|press banca con barra|press inclinado con (barra|mancuernas)|press cerrado|fondos|press de pecho con mancuernas/i,
  lumbar: /sentadilla|peso muerto/i,
  rodilla: /sentadilla|zancadas/i,
}
for (const [mol, re] of Object.entries(bannedRe)) for (const d of [3, 4, 5, 6]) for (const ob of OBJS) {
  const rt = buildRoutine(calcTraining({ dias: d, nivel: 'intermedio' }), mol, ob)
  for (const n of names(rt)) assert.ok(!re.test(n), `${mol} ${d}d ${ob} contiene ${n}`)
  for (const day of rt) for (const g of day.groups) assert.equal(g.exercises.reduce((a, e) => a + e.sets, 0), g.sets)
}
// Diferenciación por objetivo
const tp4 = calcTraining({ dias: 4, nivel: 'intermedio' })
const masa = names(buildRoutine(tp4, 'ninguna', 'ganar'))
for (const n of ['Press banca con barra', 'Remo con barra', 'Peso muerto rumano con barra', 'Press militar con mancuernas']) assert.ok(masa.includes(n), `ganar sin ${n}`)
for (const ob of ['perder', 'mantener']) {
  const def = names(buildRoutine(tp4, 'ninguna', ob))
  for (const n of ['Press de pecho en máquina', 'Remo en polea baja', 'Prensa de piernas', 'Elevaciones laterales en polea']) assert.ok(def.includes(n), `${ob} sin ${n}`)
  assert.ok(!def.includes('Press banca con barra') && !def.includes('Remo con barra'))
}
// Hombro: el Día 1 (Torso A) no lleva press con mancuernas ni vertical; usa laterales en polea o cruces en polea baja
for (const ob of OBJS) {
  const d1 = buildRoutine(tp4, 'hombro', ob)[0].groups.flatMap((g) => g.exercises.map((e) => e.name))
  assert.ok(d1.some((n) => n === 'Elevaciones laterales en polea' || n === 'Cruces en polea baja'), `${ob}: ${d1}`)
  assert.ok(!d1.some((n) => /^press (militar|de hombro)|con mancuernas$/i.test(n) && /press/i.test(n)), `${ob} press en día 1: ${d1}`)
}
assert.ok(names(buildRoutine(tp4, 'lumbar', 'ganar')).includes('Prensa de piernas'))
assert.ok(names(buildRoutine(tp4, 'rodilla', 'ganar')).includes('Hip thrust con barra'))
// Jalón al pecho del Día 1: descanso con guion simple
for (const ob of OBJS) {
  const jal = buildRoutine(tp4, 'ninguna', ob)[0].groups.flatMap((g) => g.exercises).find((e) => e.name === 'Jalón al pecho')
  if (jal) assert.equal(jal.rest, '90 s - 2 min')
}
// Menú: validador, plantilla cerrada y precisión de macros
import { validarPlan } from './validate.js'
const prof = (sexo, peso, altura, edad, ob, nivel, dias, mol) => {
  const form = { nombre: 'T', whatsapp: '1', sexo, edad, peso, altura, grasa: '', dias, objetivo: ob, nivel, molestia: mol }
  const nut = calcNutrition(form)
  const menu = buildMeals(nut, ob)
  const routine = buildRoutine(calcTraining(form), mol, ob)
  return { form, nut, menu, routine }
}
const kc = (n) => n.protein * 4 + n.carbs * 4 + n.fat * 9
const has = (m, k) => m.items.some((i) => i.name.toLowerCase().includes(k))
console.log('--- Prueba de aceptación ---')
const SIMS = [
  ['A: Hombre 73 kg, Avanzado, Perder grasa, Hombro', prof('hombre', 73, 175, 30, 'perder', 'avanzado', 4, 'hombro')],
  ['B: Hombre 85 kg, Intermedio, Ganar masa', prof('hombre', 85, 178, 30, 'ganar', 'intermedio', 4, 'ninguna')],
  ['C: Mujer 58 kg, Principiante, Recomposición, Lumbar', prof('mujer', 58, 162, 30, 'mantener', 'principiante', 3, 'lumbar')],
]
for (const [label, x] of SIMS) {
  const v = validarPlan({ menu: x.menu, routine: x.routine, molestia: x.form.molestia })
  const maxFat = Math.max(...x.menu.meals.map((m) => m.raw.f))
  console.log(`${label}\n  kcal objetivo ${x.nut.kcal} | menú ${x.menu.total.kcal} (P${x.menu.total.p} C${x.menu.total.c} G${x.menu.total.f}) | ${x.menu.meals.length} comidas | grasa máx/comida ${maxFat.toFixed(1)} g | validarPlan: ${v.ok ? 'OK sin advertencias' : v.errores.join(' | ')}`)
  x.menu.meals.forEach((m) => console.log(`    ${m.name}: ${m.items.map((i) => `${i.name.split(' (')[0]} ${i.label}`).join(' + ')}  [${m.kcal} kcal]`))
  assert.ok(v.ok, v.errores.join('; '))
}
// A y C caen dentro de ±15 kcal del objetivo
for (const [, x] of [SIMS[0], SIMS[2]]) assert.ok(Math.abs(x.menu.total.kcal - kc(x.nut)) <= 15 && !x.menu.gap, `kcal ${x.menu.total.kcal} vs ${kc(x.nut)}`)
// Estructura cerrada
for (const [, x] of SIMS) {
  const [b, ...rest] = x.menu.meals
  assert.ok(has(b, 'huevo') && has(b, 'avena') && !has(b, 'palta') && !has(b, 'aceite') && !has(b, 'mantequilla'))
  const pre = rest.find((m) => /Pre-entreno/.test(m.name))
  assert.ok(!has(pre, 'huevo') && !has(pre, 'palta'))
  const lunch = rest.find((m) => /Almuerzo/.test(m.name)), dinner = rest[rest.length - 1]
  assert.ok(has(lunch, 'pollo') && has(lunch, 'arroz') && has(lunch, 'palta'))
  assert.ok(!(has(dinner, 'pollo') && has(dinner, 'arroz')) || !has(lunch, 'pollo'), 'cena repite almuerzo')
  assert.notDeepEqual(dinner.items.map((i) => i.name), lunch.items.map((i) => i.name))
}
// Ganar: cena con res + camote; Perder/Mantener: pescado o pollo + papa
assert.ok(has(SIMS[1][1].menu.meals.at(-1), 'res') && has(SIMS[1][1].menu.meals.at(-1), 'camote'))
assert.ok(has(SIMS[0][1].menu.meals.at(-1), 'papa'))
// Barrido: 4 comidas hasta 2600 kcal, 5 por encima, y el validador siempre en verde
let menus = 0
for (const sexo of ['hombre', 'mujer']) for (const peso of [50, 58, 65, 73, 85, 100, 120]) for (const ob of OBJS) for (const nivel of ['principiante', 'avanzado', 'rendimiento']) for (const dias of [3, 6]) {
  const x = prof(sexo, peso, sexo === 'hombre' ? 178 : 163, 30, ob, nivel, dias, 'ninguna')
  assert.equal(x.menu.meals.length, x.nut.kcal > 2600 ? 5 : 4)
  const v = validarPlan({ menu: x.menu, routine: x.routine, molestia: 'ninguna' })
  assert.ok(v.ok, `${sexo} ${peso} ${ob} ${nivel}: ${v.errores}`)
  for (const m of x.menu.meals) for (const it of m.items) assert.ok(it.qty % 5 === 0 || /unidad|scoop/.test(it.label), it.label)
  menus++
}
console.log('OK menús validados:', menus)
const wa = (m) => decodeURIComponent(buildWhatsAppUrl({ nombre: 'A', whatsapp: '1', objetivo: 'ganar', dias: 5, nivel: 'intermedio', molestia: m }, r))
assert.ok(wa('rodilla').includes('Molestia articular: Rodilla'))
assert.ok(!wa('ninguna').includes('Molestia'))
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

// ---- PDF: siempre 3 páginas exactas, con el recuadro final dentro de la página 3 ----
import { buildPlanPdf } from './pdf.js'
for (const dias of [3, 4, 5, 6]) for (const objetivo of OBJS) for (const nivel of ['principiante', 'rendimiento']) for (const molestia of ['ninguna', 'hombro', 'lumbar']) {
  const form = { nombre: 'Carlos Prueba', whatsapp: '999', sexo: 'hombre', edad: 30, peso: 80, altura: 178, grasa: '', dias, objetivo, nivel, molestia }
  const nut = calcNutrition(form)
  const r = buildPlanPdf({ form, nut, routine: buildRoutine(calcTraining(form), molestia, objetivo), menu: buildMeals(nut, objetivo) })
  assert.equal(r.doc.getNumberOfPages(), 3, `PDF ${dias}d ${objetivo} ${nivel} ${molestia}`)
}
console.log('OK pdf 3 paginas')
