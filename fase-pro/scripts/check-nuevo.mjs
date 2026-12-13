// Comprobaciones de menú local (avena, pre-entreno) y rutina (series reales, piernas en déficit, pecho sin repetir) en todos los perfiles
import { calcNutrition, calcTraining } from '../src/lib/calc.js'
import { buildMeals, buildRoutine } from '../src/lib/plan.js'
import { validarPlan } from '../src/lib/validate.js'
import { buildPlanPdf } from '../src/lib/pdf.js'
let fallos = 0
let pdfs = 0
const ok = (c, m) => { if (!c) { fallos++; console.log('FAIL', m) } }
for (const sexo of ['hombre', 'mujer']) for (const peso of [50, 65, 80, 95, 105]) for (const dias of [3, 4, 5, 6])
for (const objetivo of ['perder', 'mantener', 'ganar']) for (const nivel of ['principiante', 'intermedio', 'avanzado', 'rendimiento']) for (const molestia of ['ninguna', 'hombro', 'rodilla', 'lumbar']) {
  const f = { sexo, edad: 30, peso, altura: sexo === 'hombre' ? 178 : 165, dias, objetivo, nivel, molestia, grasa: '' }
  const tag = `${sexo} ${peso} ${dias}d ${objetivo} ${nivel} ${molestia}`
  const nut = calcNutrition(f), plan = calcTraining(f), routine = buildRoutine(plan, molestia, objetivo), menu = buildMeals(nut, objetivo)
  const v = validarPlan({ menu, routine, molestia })
  ok(v.ok, `${tag}: ${v.errores.join('; ')}`)
  if (peso % 2 === 1 && nivel !== 'principiante' && objetivo !== 'mantener') { const { doc } = buildPlanPdf({ form: { ...f, nombre: 'Alex Prueba', peso, dias }, nut, routine, menu }); pdfs++; ok(doc.getNumberOfPages() === 3, `${tag}: PDF ${doc.getNumberOfPages()} páginas`) }
  for (const m of menu.meals) {
    for (const i of m.items) if (i.key === 'avena_cruda') ok(i.qty <= 55, `${tag}: avena ${i.qty}`)
    if (/Pre-entreno/.test(m.name)) ok(m.raw.c >= 45, `${tag}: pre carbos ${m.raw.c.toFixed(1)}`)
  }
  // series reales: lo mostrado en cada grupo = suma de ejercicios
  const real = {}
  routine.forEach((d) => d.groups.forEach((g) => { const s = g.exercises.reduce((a, e) => a + e.sets, 0); ok(s === g.sets, `${tag}: ${g.name} ${s}≠${g.sets}`); real[g.key] = (real[g.key] || 0) + s }))
  plan.weekly.forEach((w) => ok(w.sets === (real[w.key] || 0), `${tag}: semanal ${w.key}`))
  ok(plan.totalSemanal === Object.values(real).reduce((a, b) => a + b, 0), `${tag}: total semanal`)
  if (objetivo === 'perder' && (nivel === 'avanzado' || nivel === 'rendimiento')) {
    ok(real.quads <= 16 && real.isquios <= 14, `${tag}: piernas ${real.quads}/${real.isquios}`)
  }
  if (molestia !== 'ninguna') ok(plan.volumenReducido.length > 0, `${tag}: sin nota de volumen`)
  // mismo grupo en dos días: no los mismos ejercicios
  const byG = {}
  routine.forEach((d) => d.groups.forEach((g) => (byG[g.key] ||= []).push(g.exercises.map((e) => e.name).sort().join('|'))))
  for (const [k, arr] of Object.entries(byG)) if (arr.length > 1 && !(k === 'gemelos')) ok(arr[0] !== arr[1], `${tag}: ${k} repite ejercicios`)
}
// caso pedido
const f = { sexo: 'hombre', edad: 30, peso: 73, altura: 175, dias: 4, objetivo: 'perder', nivel: 'avanzado', molestia: 'ninguna', grasa: '' }
const p = calcTraining(f); console.log('Perder/avanzado/4d semanal:', p.weekly.map((w) => `${w.name} ${w.sets}`).join(' · '))
const r = buildRoutine(p, 'ninguna', 'perder'); console.log('Torso A pecho:', r[0].groups[0].exercises.map((e) => e.name), '| Torso B pecho:', r[2].groups[0].exercises.map((e) => e.name))
console.log(`PDFs comprobados: ${pdfs}`)
console.log(fallos ? `${fallos} FALLOS` : 'TODO OK'); process.exit(fallos ? 1 : 0)
