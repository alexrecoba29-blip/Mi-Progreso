// Test de estrés de Fase Pro: 10 perfiles extremos. Falla (exit 1) si cualquier regla se rompe.
// Uso: node scripts/stress-test.mjs
import { calcNutrition, calcTraining } from '../src/lib/calc.js'
import { buildMeals, buildRoutine } from '../src/lib/plan.js'

const PERFILES = [
  ['Mujer 50 kg · Principiante · Perder grasa · Ninguna', { sexo: 'mujer', edad: 24, peso: 50, altura: 155, dias: 3, objetivo: 'perder', nivel: 'principiante', molestia: 'ninguna' }],
  ['Mujer 58 kg · Principiante · Recomposición · Lumbar', { sexo: 'mujer', edad: 30, peso: 58, altura: 162, dias: 3, objetivo: 'mantener', nivel: 'principiante', molestia: 'lumbar' }],
  ['Mujer 65 kg · Intermedio · Ganar masa · Rodilla', { sexo: 'mujer', edad: 35, peso: 65, altura: 165, dias: 4, objetivo: 'ganar', nivel: 'intermedio', molestia: 'rodilla' }],
  ['Hombre 55 kg · Principiante · Ganar masa · Hombro', { sexo: 'hombre', edad: 22, peso: 55, altura: 170, dias: 4, objetivo: 'ganar', nivel: 'principiante', molestia: 'hombro' }],
  ['Hombre 65 kg · Intermedio · Recomposición · Ninguna', { sexo: 'hombre', edad: 28, peso: 65, altura: 172, dias: 4, objetivo: 'mantener', nivel: 'intermedio', molestia: 'ninguna' }],
  ['Hombre 73 kg · Avanzado · Perder grasa · Hombro', { sexo: 'hombre', edad: 30, peso: 73, altura: 175, dias: 5, objetivo: 'perder', nivel: 'avanzado', molestia: 'hombro' }],
  ['Hombre 82 kg · Intermedio · Ganar masa · Lumbar', { sexo: 'hombre', edad: 30, peso: 82, altura: 178, dias: 4, objetivo: 'ganar', nivel: 'intermedio', molestia: 'lumbar' }],
  ['Hombre 90 kg · Avanzado · Recomposición · Rodilla', { sexo: 'hombre', edad: 35, peso: 90, altura: 180, dias: 5, objetivo: 'mantener', nivel: 'avanzado', molestia: 'rodilla' }],
  ['Hombre 105 kg · Avanzado · Perder grasa · Lumbar', { sexo: 'hombre', edad: 40, peso: 105, altura: 185, dias: 6, objetivo: 'perder', nivel: 'avanzado', molestia: 'lumbar' }],
  ['Hombre 77 kg · Avanzado · Ganar masa · Hombro', { sexo: 'hombre', edad: 30, peso: 77, altura: 178, dias: 5, objetivo: 'ganar', nivel: 'avanzado', molestia: 'hombro' }],
]

// Perfiles límite (informativos, no cuentan para el 10/10): superan lo que 5 comidas con topes físicos pueden cargar
// (~3,100 kcal en ganar masa avanzado). Deben respetar TODOS los topes y mostrar el aviso de faltante en pantalla.
const LIMITE = [
  ['Hombre 95 kg · Avanzado · Ganar masa · Hombro', { sexo: 'hombre', edad: 30, peso: 95, altura: 183, dias: 5, objetivo: 'ganar', nivel: 'avanzado', molestia: 'hombro' }],
  ['Hombre 105 kg · Avanzado · Ganar masa · Ninguna', { sexo: 'hombre', edad: 25, peso: 105, altura: 185, dias: 6, objetivo: 'ganar', nivel: 'avanzado', molestia: 'ninguna' }],
]

// Tope de arroz/papa por comida: 265 g en nivel estricto; 345 g si el objetivo del día exige los topes ampliados (decisión del usuario)
const TOPE_ALMIDON = 345
const CARNES = ['pollo_crudo', 'res_cruda', 'pescado_crudo']
const ALMID = ['arroz_cocido', 'papa_cocida', 'camote_cocido']
const PROHIBIDOS = {
  hombro: /press (militar|de hombro)|press inclinado(?! en máquina)|press (banca|de pecho) con (barra|mancuernas)|fondos|press cerrado|press franc[eé]s/i,
  lumbar: /peso muerto|sentadilla (con|frontal con) barra/i,
  rodilla: /^$/, // sin ejercicio prohibido definido: sentadillas y zancadas se reemplazan (se comprueba abajo)
}
const RODILLA_NO = /sentadilla|zancadas/i

function revisar(f) {
  const form = { ...f, grasa: '' }
  const nut = calcNutrition(form)
  const menu = buildMeals(nut, f.objetivo)
  const routine = buildRoutine(calcTraining(form), f.molestia, f.objetivo)
  const fallos = []
  const lookup = (m, list) => m.items.find((i) => list.includes(i.key))?.key
  const lunch = menu.meals.find((m) => /Almuerzo/.test(m.name)), dinner = menu.meals.find((m) => /Cena/.test(m.name))
  for (const m of menu.meals) {
    const has = (k) => m.items.some((i) => i.key === k)
    const pre = /Pre-entreno/.test(m.name), bre = /Desayuno/.test(m.name)
    if (m.raw.f > 22) fallos.push(`1) ${m.name}: ${m.raw.f.toFixed(1)} g de grasa`)
    if (bre && has('huevo_entero') && (has('palta') || has('aceite_oliva'))) fallos.push('2) desayuno mezcla huevo con palta/aceite')
    if (pre && m.raw.f > 12) fallos.push(`3) pre-entreno ${m.raw.f.toFixed(1)} g de grasa`)
    if (pre && m.items.some((i) => i.key === 'camote_cocido' && i.qty > 160)) fallos.push('3) pre-entreno > 160 g de camote')
    for (const i of m.items) {
      if (CARNES.includes(i.key) && i.qty > 245) fallos.push(`4) ${m.name}: ${i.qty} g de ${i.key}`)
      if (ALMID.slice(0, 2).includes(i.key) && i.qty > TOPE_ALMIDON) fallos.push(`4) ${m.name}: ${i.qty} g de ${i.key}`)
    }
  }
  if (lookup(lunch, CARNES) === lookup(dinner, CARNES) && lookup(lunch, ALMID) === lookup(dinner, ALMID)) fallos.push('5) almuerzo y cena iguales')
  const dk = menu.total.kcal - nut.kcal, dp = menu.total.p - nut.protein
  if (Math.abs(dk) > 25) fallos.push(`6) kcal del día ${menu.total.kcal} vs objetivo ${nut.kcal} (${dk > 0 ? '+' : ''}${dk})`)
  if (Math.abs(dp) > 5) fallos.push(`6) proteína ${menu.total.p} g vs ${nut.protein} g`)
  const nombres = routine.flatMap((d) => d.groups.flatMap((g) => g.exercises.map((e) => e.name)))
  const bad = nombres.filter((n) => PROHIBIDOS[f.molestia]?.test(n) || (f.molestia === 'rodilla' && RODILLA_NO.test(n)))
  if (bad.length) fallos.push(`7) ejercicio prohibido: ${bad.join(', ')}`)
  const jal = routine[0].groups.flatMap((g) => g.exercises).find((e) => e.name === 'Jalón al pecho')
  if (jal && jal.rest !== '90 s - 2 min') fallos.push(`7) descanso del jalón: ${jal.rest}`)
  return { nut, menu, fallos }
}

let pass = 0
const filas = []
for (const [nombre, f] of PERFILES) {
  const { nut, menu, fallos } = revisar(f)
  if (!fallos.length) pass++
  filas.push({ Perfil: nombre, 'kcal obj': nut.kcal, 'kcal menú': menu.total.kcal, Comidas: menu.meals.length, 'P obj/menú': `${nut.protein}/${menu.total.p}`, Resultado: fallos.length ? 'FAIL' : 'PASS' })
  if (fallos.length) filas.at(-1).Detalle = fallos.join(' | ')
}
console.table(filas.map(({ Detalle, ...r }) => r))
for (const r of filas) if (r.Detalle) console.log(`✗ ${r.Perfil}\n   ${r.Detalle}`)
console.log(`\n${pass}/${PERFILES.length} PASS`)

console.log('\nPerfiles límite (informativos):')
let limiteOk = true
for (const [nombre, f] of LIMITE) {
  const { nut, menu, fallos } = revisar(f)
  const otros = fallos.filter((x) => !x.startsWith('6)'))
  const aviso = !!menu.gap
  const desvio = Math.abs(menu.total.kcal - nut.kcal) > 25
  const sinAvisoNecesario = desvio && !aviso
  if (otros.length || sinAvisoNecesario) limiteOk = false
  console.log(` ${otros.length || sinAvisoNecesario ? '✗' : '•'} ${nombre}: objetivo ${nut.kcal} kcal, menú ${menu.total.kcal} kcal (${menu.gap ? 'aviso de faltante ~' + menu.gap.kcal + ' kcal mostrado' : 'sin aviso'}); topes ${otros.length ? 'ROTOS: ' + otros.join(' | ') : 'respetados'}`)
}
process.exit(pass === PERFILES.length && limiteOk ? 0 : 1)
