// Rutina detallada y menú de ejemplo — 100% determinista.

const H = { type: 'Compuesto pesado', reps: '5–8', rest: '2-3 min' }
const S = { type: 'Compuesto secundario', reps: '8–12', rest: '90 s - 2 min' }
const I = { type: 'Aislamiento', reps: '12–20', rest: '60-90 s' }

// Dos estilos según el objetivo:
//  - masa: prioriza barra y mancuernas (Ganar masa)
//  - def:  prioriza máquina y polea, más estable para las articulaciones en déficit (Perder grasa / Mantenimiento-Recomposición)
// Cada grupo tiene dos variantes (A/B) para variar los días repetidos. Orden: de más pesado a aislamiento.
const EXERCISES = {
  masa: {
    pecho: [
      [['Press banca con barra', H], ['Press inclinado con mancuernas', S], ['Aperturas en polea', I]],
      [['Press inclinado con barra', H], ['Press de pecho con mancuernas', S], ['Aperturas con mancuernas', I]],
    ],
    espalda: [
      [['Remo con barra', H], ['Jalón al pecho', S], ['Pullover en polea', I]],
      [['Dominadas (asistidas si hace falta)', H], ['Remo con mancuerna a una mano', S], ['Remo unilateral en polea', I]],
    ],
    hombros: [
      [['Press militar con mancuernas', S], ['Elevaciones laterales con mancuernas', I], ['Pájaros con mancuernas', I]],
      [['Press militar con barra', H], ['Elevaciones laterales en polea', I], ['Face pull', I]],
    ],
    biceps: [
      [['Curl con barra Z', S], ['Curl martillo', I], ['Curl predicador', I]],
      [['Curl inclinado con mancuernas', S], ['Curl en polea', I], ['Curl concentrado', I]],
    ],
    triceps: [
      [['Press cerrado con barra', S], ['Jalón de tríceps en polea', I], ['Extensión sobre la cabeza', I]],
      [['Press francés con barra Z', S], ['Extensión en polea con cuerda', I], ['Patada de tríceps', I]],
    ],
    quads: [
      [['Sentadilla con barra', H], ['Prensa de piernas', S], ['Extensión de cuádriceps', I]],
      [['Sentadilla frontal con barra', H], ['Zancadas con mancuernas', S], ['Extensión de cuádriceps', I]],
    ],
    isquios: [
      [['Peso muerto rumano con barra', H], ['Hip thrust con barra', S], ['Curl femoral tumbado', I]],
      [['Hip thrust con barra', H], ['Peso muerto rumano con mancuernas', S], ['Curl femoral sentado', I]],
    ],
  },
  def: {
    pecho: [
      [['Press de pecho en máquina', H], ['Press inclinado en máquina', S], ['Aperturas en polea', I]],
      [['Press inclinado en Smith', H], ['Press de pecho en máquina', S], ['Pec deck', I]],
    ],
    espalda: [
      [['Remo en polea baja', H], ['Jalón al pecho', S], ['Pullover en polea', I]],
      [['Dominadas asistidas en máquina', H], ['Remo en máquina', S], ['Remo unilateral en polea', I]],
    ],
    hombros: [
      [['Press de hombro en máquina', S], ['Elevaciones laterales en polea', I], ['Pájaros en máquina', I]],
      [['Press de hombro en Smith', S], ['Elevaciones laterales en polea', I], ['Face pull', I]],
    ],
    biceps: [
      [['Curl en polea baja', S], ['Curl predicador en máquina', I], ['Curl martillo con cuerda', I]],
      [['Curl en máquina', S], ['Curl en polea a una mano', I], ['Curl martillo con cuerda', I]],
    ],
    triceps: [
      [['Fondos en máquina', S], ['Jalón de tríceps en polea', I], ['Extensión sobre la cabeza en polea', I]],
      [['Press de tríceps en máquina', S], ['Extensión en polea con cuerda', I], ['Jalón de tríceps con agarre inverso', I]],
    ],
    quads: [
      [['Prensa de piernas', H], ['Sentadilla hack en máquina', S], ['Extensión de cuádriceps', I]],
      [['Sentadilla en Smith', H], ['Prensa de piernas', S], ['Extensión de cuádriceps', I]],
    ],
    isquios: [
      [['Hip thrust en máquina', H], ['Curl femoral sentado', S], ['Curl femoral tumbado', I]],
      [['Peso muerto rumano en Smith', H], ['Curl femoral tumbado', S], ['Curl femoral sentado', I]],
    ],
  },
}
const CALVES = [
  [['Elevación de talones de pie', I], ['Elevación de talones sentado', I]],
  [['Gemelos en prensa', I], ['Elevación de talones sentado', I]],
]
EXERCISES.masa.gemelos = CALVES
EXERCISES.def.gemelos = CALVES

// Sustituciones por molestia articular: nombre original → [reemplazo, tipo]
const PRESS_VERTICAL = ['Press militar con mancuernas', 'Press militar con barra', 'Press de hombro en máquina', 'Press de hombro en Smith']
const SWAPS = {
  hombro: {
    // Ningún press vertical: se sustituye por laterales en polea
    ...Object.fromEntries(PRESS_VERTICAL.map((n) => [n, ['Elevaciones laterales en polea', I]])),
    'Press banca con barra': ['Press de pecho en máquina', S],
    'Press inclinado con barra': ['Press inclinado en máquina', S],
    'Press inclinado en Smith': ['Press inclinado en máquina', S],
    'Press de pecho con mancuernas': ['Press de pecho en máquina', S],
    'Press inclinado con mancuernas': ['Cruces en polea baja', I],
    'Elevaciones laterales con mancuernas': ['Elevaciones laterales en polea', I],
    'Press cerrado con barra': ['Jalón de tríceps en polea (agarre neutro)', S],
    'Press francés con barra Z': ['Jalón de tríceps en polea (agarre neutro)', S],
    'Fondos en máquina': ['Jalón de tríceps en polea (agarre neutro)', S],
  },
  lumbar: {
    ...Object.fromEntries(['Sentadilla con barra', 'Sentadilla hack en máquina'].map((n) => [n, ['Prensa de piernas', S]])),
    ...Object.fromEntries(['Sentadilla frontal con barra', 'Sentadilla en Smith'].map((n) => [n, ['Prensa de piernas unilateral', S]])),
    'Peso muerto rumano con barra': ['Curl femoral tumbado', I],
    'Peso muerto rumano en Smith': ['Curl femoral tumbado', I],
    'Peso muerto rumano con mancuernas': ['Curl femoral sentado', I],
  },
  rodilla: {
    ...Object.fromEntries(['Sentadilla con barra', 'Sentadilla frontal con barra', 'Sentadilla hack en máquina', 'Sentadilla en Smith'].map((n) => [n, ['Hip thrust con barra', H]])),
    'Zancadas con mancuernas': ['Extensión de cuádriceps (controlada)', I],
  },
}

function adapt(list, molestia) {
  const map = SWAPS[molestia]
  if (!map) return list
  const seen = new Set()
  return list
    .map(([name, t]) => map[name] || [name, t])
    .filter(([name]) => (seen.has(name) ? false : seen.add(name)))
}

function distribute(total, n) {
  const base = Math.floor(total / n)
  const extra = total - base * n
  return Array.from({ length: n }, (_, i) => base + (i < extra ? 1 : 0))
}

// Añade `exercises` a cada grupo de cada día del plan de calcTraining.
// objetivo 'ganar' → barra y mancuernas; el resto → máquina y polea.
export function buildRoutine(plan, molestia = 'ninguna', objetivo = 'mantener') {
  const set = EXERCISES[objetivo === 'ganar' ? 'masa' : 'def']
  const seen = {}
  const prev = {} // nombres usados en la aparición anterior del grupo
  return plan.days.map((day) => ({
    ...day,
    groups: day.groups.map((g) => {
      const occ = seen[g.key] || 0
      seen[g.key] = occ + 1
      const own = adapt(set[g.key][occ % 2], molestia)
      const other = adapt(set[g.key][(occ + 1) % 2], molestia)
      const n = Math.min(own.length, Math.max(1, Math.ceil(g.sets / 4)))
      // Un grupo repetido en la semana no repite los mismos ejercicios: se priorizan los que no se usaron en la aparición anterior
      const used = prev[g.key] || []
      const pool = [...own, ...other.filter(([nm]) => !own.some(([o]) => o === nm))]
      const fresh = pool.filter(([nm]) => !used.includes(nm))
      const rest = pool.filter(([nm]) => used.includes(nm))
      const list = occ === 0 ? own : [...fresh, ...rest]
      const chosen = list.slice(0, n)
      prev[g.key] = chosen.map(([nm]) => nm)
      const sets = distribute(g.sets, n)
      return {
        ...g,
        exercises: chosen.map(([name, t], i) => ({ name, sets: sets[i], reps: t.reps, rest: t.rest, type: t.type })),
      }
    }),
  }))
}

// ---------- Menú ----------
// Motor determinista: reparte los macros del día por comida (% fijos), resuelve cada comida en cascada
// (carbohidrato → proteína → grasa) y cierra con una pasada fina. Solo gramos en múltiplos de 5 g.
import { FOODS, macrosOf } from './foods.js'

export const TABLA_NUTRICIONAL = FOODS

// Reparto de macros por comida: [P, C, G]
const SHARES4 = { B: [0.22, 0.22, 0.28], L: [0.28, 0.30, 0.32], P: [0.22, 0.23, 0.10], D: [0.28, 0.25, 0.30] }
const SHARES6 = { B: [0.16, 0.16, 0.22], M: [0.14, 0.18, 0.10], L: [0.22, 0.22, 0.27], P: [0.14, 0.16, 0.06], D: [0.22, 0.16, 0.27], N: [0.12, 0.12, 0.08] }
const SHARES5 = { B: [0.18, 0.18, 0.26], M: [0.18, 0.20, 0.14], L: [0.24, 0.24, 0.26], P: [0.16, 0.18, 0.08], D: [0.24, 0.20, 0.26] }

// Topes por comida. Nivel 0 = estrictos; los siguientes solo se usan si el objetivo del día no se alcanza con el anterior.
const CAP_LEVELS = [
  { starch: 260, avenaB: 55 },
  { starch: 300, avenaB: 55 },
  { starch: 340, avenaB: 55 },
]
const capsFor = (lvl) => ({ meat: 240, camotePre: 160, avenaPre: 55, avenaPre5: 55, platanoPre: 200, platanoB: 250, panB: 100, palta: [20, 90], fatMeal: 21.5, fatPre: 11.5, ...CAP_LEVELS[lvl], level: lvl })
const MIN_PRE_C = 46 // g de carbohidratos mínimos en el pre-entreno (el validador exige >= 45)
const r5 = (x) => Math.round(x / 5) * 5
const r10 = (x) => Math.round(x / 10) * 10
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
const per = (key, g) => FOODS[key][g] / 100 // por gramo

const tot = (items) => items.reduce((a, [k, q]) => { const m = macrosOf(k, q); return { p: a.p + m.p, c: a.c + m.c, f: a.f + m.f } }, { p: 0, c: 0, f: 0 })

const claraLabel = (q) => `${q} g (~${Math.max(1, Math.round(q / 30))} claras)`
export const unitLabel = (k, q) => {
  if (k === 'huevo_entero') return `${q} ${q === 1 ? 'unidad' : 'unidades'}`
  if (k === 'whey') return `${q} ${q === 1 ? 'scoop' : 'scoops'} (30 g)`
  if (k === 'claras') return claraLabel(q)
  return `${q} g`
}

// Convierte [{name, items:[[clave, cantidad]]}] en comidas con macros y kcal (P*4 + C*4 + G*9)
export function summarize(raw) {
  const meals = raw.map((m) => {
    const items = m.items.filter(([, q]) => q > 0).map(([k, q]) => ({ key: k, name: FOODS[k].label, qty: q, label: unitLabel(k, q) }))
    const t = tot(items.map((i) => [i.key, i.qty]))
    return { name: m.name, items, raw: t, p: Math.round(t.p), c: Math.round(t.c), f: Math.round(t.f), kcal: Math.round(t.p * 4 + t.c * 4 + t.f * 9) }
  })
  const T = meals.reduce((a, m) => ({ p: a.p + m.raw.p, c: a.c + m.raw.c, f: a.f + m.raw.f }), { p: 0, c: 0, f: 0 })
  return { meals, total: { p: Math.round(T.p), c: Math.round(T.c), f: Math.round(T.f), kcal: Math.round(T.p * 4 + T.c * 4 + T.f * 9) }, rawTotal: T }
}

function build(nut, objetivo, MAX, mode = 0) {
  // mode: 0 = automático (4 hasta 2,600 kcal, 5 por encima), 5 o 6 = forzado
  const six = mode === 6
  const five = six || mode === 5 || nut.kcal > 2600
  const S = six ? SHARES6 : five ? SHARES5 : SHARES4
  const ganar = objetivo === 'ganar'
  const carbD = ganar ? 'camote_cocido' : 'papa_cocida'
  const protD = ganar ? 'res_cruda' : 'pescado_crudo'
  // El pre-entreno lleva >= 46 g de carbohidratos reales; el resto de comidas se reparte lo que queda
  const sP = Math.min(0.6, Math.max(S.P[1], MIN_PRE_C / Math.max(nut.carbs, 1)))
  const cShare = (id) => (id === 'P' ? sP : (S[id][1] * (1 - sP)) / (1 - S.P[1]))
  const T = (id) => ({ p: S[id][0] * nut.protein, c: cShare(id) * nut.carbs, g: S[id][2] * nut.fat })
  const meat = (key, rem) => clamp(r5(Math.max(0, rem) / per(key, 'P')), 40, MAX.meat)

  const meals = {}
  let wheyUsed = false

  // Desayuno: avena → huevos (1-3, ≤85% de la grasa restante) → claras. Nunca palta ni aceite.
  {
    const t = T('B')
    const av = clamp(r5(t.c / per('avena_cruda', 'C')), 30, MAX.avenaB)
    const a = macrosOf('avena_cruda', av)
    // Si la avena (máx. 55 g) no alcanza los carbohidratos del desayuno: pan integral y plátano de seda
    const cRem = t.c - a.c
    let pan = cRem > 60 ? clamp(r5((0.4 * cRem) / per('pan_integral', 'C')), 0, MAX.panB) : 0
    const platano = cRem > 8 ? clamp(r5((cRem - macrosOf('pan_integral', pan).c) / per('platano_seda', 'C')), 0, MAX.platanoB) : 0
    const extra = tot([['pan_integral', pan], ['platano_seda', platano]])
    const gRem = t.g - a.f - extra.f
    let n = 1
    for (let k = 3; k >= 1; k--) if (k * FOODS.huevo_entero.G <= 0.85 * Math.max(0, gRem)) { n = k; break }
    const pRem = t.p - a.p - extra.p - n * FOODS.huevo_entero.P
    const cl = pRem > 0 ? clamp(r10(pRem / per('claras', 'P')), 0, 300) : 0
    let avB = av
    // grasa del desayuno ≤ tope (huevos + avena): primero se baja la avena, nunca se añade otra grasa
    while (tot([['huevo_entero', n], ['avena_cruda', avB], ['pan_integral', pan]]).f > MAX.fatMeal && avB > 30) avB -= 5
    meals.B = [['huevo_entero', n], ['claras', cl], ['avena_cruda', avB], ['pan_integral', pan], ['platano_seda', platano]]
  }

  // Media mañana (5 comidas): whey o pollo + arroz; palta solo si falta grasa
  if (five) {
    const t = T('M')
    const ar = clamp(r5(t.c / per('arroz_cocido', 'C')), 0, MAX.starch)
    const a = macrosOf('arroz_cocido', ar)
    const pRem = t.p - a.p
    let prot
    if (pRem >= 20 && pRem <= 32) { prot = ['whey', 1]; wheyUsed = true } else prot = ['pollo_crudo', meat('pollo_crudo', pRem)]
    meals.M = [prot, ['arroz_cocido', ar]]
  }

  // Almuerzo: arroz → pollo → palta
  {
    const t = T('L')
    const ar = clamp(r5(t.c / per('arroz_cocido', 'C')), 0, MAX.starch)
    const a = macrosOf('arroz_cocido', ar)
    meals.L = [['pollo_crudo', meat('pollo_crudo', t.p - a.p)], ['arroz_cocido', ar]]
  }

  // Pre-entreno: ligero. Whey (o pollo si ya hubo whey o falta mucha proteína) + avena (ganar) o camote (resto)
  {
    const t = T('P')
    const carb = ganar ? 'avena_cruda' : 'camote_cocido'
    const cap = ganar ? (five ? MAX.avenaPre5 : MAX.avenaPre) : MAX.camotePre
    let c = clamp(r5(t.c / per(carb, 'C')), 0, cap)
    const a0 = macrosOf(carb, c)
    // Lo que el carbohidrato principal (avena ≤55 g o camote) no cubre se completa con plátano de seda (digestible, sin grasa)
    const pl = t.c - a0.c > 6 ? clamp(r5((t.c - a0.c) / per('platano_seda', 'C')), 0, MAX.platanoPre) : 0
    const a = tot([[carb, c], ['platano_seda', pl]])
    const pRem = t.p - a.p
    const useWhey = !wheyUsed && pRem >= 20 && pRem <= 32
    const prot = useWhey ? ['whey', 1] : ['pollo_crudo', meat('pollo_crudo', pRem)]
    // bajo en grasa: si se pasa de ~11.5 g se baja el carbohidrato graso (avena) en pasos de 5 g
    while (tot([prot, [carb, c], ['platano_seda', pl]]).f > MAX.fatPre && c > 20) c -= 5
    meals.P = [prot, [carb, c], ['platano_seda', pl]]
  }

  // Cena (distinta al almuerzo): carbohidrato → proteína → palta
  {
    const t = T('D')
    const cd = clamp(r5(t.c / per(carbD, 'C')), 0, MAX.starch)
    const a = macrosOf(carbD, cd)
    meals.D = [[protD, meat(protD, t.p - a.p)], [carbD, cd]]
  }

  // Colación nocturna (solo 6 comidas, perfiles pesados): whey + arroz, sin grasa añadida
  if (six) {
    const t = T('N')
    const ar = clamp(r5(t.c / per('arroz_cocido', 'C')), 0, MAX.starch)
    const pRem = t.p - macrosOf('arroz_cocido', ar).p
    meals.N = [pRem >= 15 ? ['whey', 1] : ['claras', clamp(r10(pRem / per('claras', 'P')), 0, 200)], ['arroz_cocido', ar]]
  }

  // Paso C — Grasa: solo almuerzo, media mañana y cena, si la grasa restante es >= 3 g (palta 20-90 g, sin pasar 21.5 g de grasa por comida)
  const addPalta = (id) => {
    const t = T(id)
    const gRem = t.g - tot(meals[id]).f
    if (gRem < 3) return
    const room = Math.floor((MAX.fatMeal - tot(meals[id]).f) / per('palta', 'G') / 5) * 5
    const g = Math.min(clamp(r5(gRem / per('palta', 'G')), MAX.palta[0], MAX.palta[1]), room)
    if (g >= MAX.palta[0]) meals[id].push(['palta', g])
  }
  ;['L', 'D'].forEach(addPalta)
  if (five) addPalta('M')
  if (six) addPalta('N')

  // Cierre: segunda pasada fina sobre arroz/papa/camote de almuerzo y cena y sobre la palta
  const order = six ? ['B', 'M', 'L', 'P', 'D', 'N'] : five ? ['B', 'M', 'L', 'P', 'D'] : ['B', 'L', 'P', 'D']
  const dayTot = () => order.reduce((a, id) => { const m = tot(meals[id]); return { p: a.p + m.p, c: a.c + m.c, f: a.f + m.f } }, { p: 0, c: 0, f: 0 })
  const target = { p: nut.protein, c: nut.carbs, f: nut.fat }
  const J = () => { const d = dayTot(); return Math.abs(d.p - target.p) * 4 + Math.abs(d.c - target.c) * 4 + Math.abs(d.f - target.f) * 9 }
  const find = (id, key) => meals[id].find(([k]) => k === key)
  // Palancas de la pasada fina: [comida, alimento, mín, máx, paso]
  const levers = [
    ['L', 'arroz_cocido', 0, MAX.starch, 5], ['D', carbD, 0, MAX.starch, 5],
    ['L', 'pollo_crudo', 40, MAX.meat, 5], ['D', protD, 40, MAX.meat, 5],
    ['L', 'palta', 0, MAX.palta[1], 5], ['D', 'palta', 0, MAX.palta[1], 5],
    ['B', 'avena_cruda', 30, MAX.avenaB, 5], ['B', 'claras', 0, 300, 10], ['B', 'huevo_entero', 1, 3, 1],
    ['B', 'platano_seda', 0, MAX.platanoB, 5], ['B', 'pan_integral', 0, MAX.panB, 5], ['P', 'platano_seda', 0, MAX.platanoPre, 5],
    ['P', ganar ? 'avena_cruda' : 'camote_cocido', 0, ganar ? (five ? MAX.avenaPre5 : MAX.avenaPre) : MAX.camotePre, 5],
  ]
  if (five) { levers.push(['M', 'palta', 0, MAX.palta[1], 5], ['M', 'arroz_cocido', 0, MAX.starch, 5]) }
  if (six) levers.push(['N', 'arroz_cocido', 0, MAX.starch, 5], ['N', 'palta', 0, MAX.palta[1], 5])
  const fatOk = (id) => tot(meals[id]).f <= (id === 'P' ? MAX.fatPre : MAX.fatMeal) + 1e-9
  const preCarbOk = () => tot(meals.P).c >= MIN_PRE_C - 1e-9
  const noFatWithEgg = (id) => id !== 'B' || !meals.B.some(([k, q]) => k === 'palta' && q > 0)
  for (let it = 0; it < 400; it++) {
    const base = J()
    let best = null
    for (const [id, key, lo, hi, step] of levers) {
      for (const d of [-step, step]) {
        let row = find(id, key)
        const had = !!row
        const old = row ? row[1] : 0
        let nv = old + d
        if (key === 'palta') { if (old === 0 && d > 0) nv = MAX.palta[0]; else if (old === MAX.palta[0] && d < 0) nv = 0 }
        if (nv < lo || nv > hi) continue
        if (!row) { row = [key, 0]; meals[id].push(row) }
        row[1] = nv
        const j = fatOk(id) && noFatWithEgg(id) && preCarbOk() ? J() : Infinity
        row[1] = old
        if (!had) meals[id].pop()
        if (j < base - 1e-9 && (!best || j < best.j)) best = { id, key, nv, j }
      }
    }
    if (!best) break
    let row = find(best.id, best.key)
    if (!row) { row = [best.key, 0]; meals[best.id].push(row) }
    row[1] = best.nv
  }

  const names = six
    ? ['Comida 1 · Desayuno', 'Comida 2 · Media mañana', 'Comida 3 · Almuerzo', 'Comida 4 · Merienda / Pre-entreno', 'Comida 5 · Cena', 'Comida 6 · Colación nocturna']
    : five
    ? ['Comida 1 · Desayuno', 'Comida 2 · Media mañana', 'Comida 3 · Almuerzo', 'Comida 4 · Merienda / Pre-entreno', 'Comida 5 · Cena']
    : ['Comida 1 · Desayuno', 'Comida 2 · Almuerzo', 'Comida 3 · Merienda / Pre-entreno', 'Comida 4 · Cena']
  const res = summarize(order.map((id, i) => ({ name: names[i], items: meals[id] })))
  const d = res.rawTotal
  const kcalErr = (d.p - target.p) * 4 + (d.c - target.c) * 4 + (d.f - target.f) * 9
  // Si los topes de porción impiden alcanzar el objetivo del día, se informa el faltante en vez de inflar porciones
  if (Math.abs(kcalErr) > 20 || Math.abs(d.p - target.p) > 4) res.gap = { kcal: Math.round(-kcalErr), c: Math.round(target.c - d.c), p: Math.round(target.p - d.p), f: Math.round(target.f - d.f) }
  delete res.rawTotal
  res.caps = { starch: MAX.starch, level: MAX.level }
  res.ok = !res.gap
  return res
}

// Usa los topes estrictos y solo los sube (arroz/papa/camote hasta ~340 g, avena de desayuno hasta 110 g) si no alcanzan para el objetivo
export function buildMeals(nut, objetivo = 'mantener') {
  let res
  // 4 comidas hasta 2,600 kcal y 5 por encima. Si aun con los topes ampliados 4 comidas no alcanzan, se pasa a 5.
  // 4 comidas hasta 2,600 kcal y 5 por encima. Si no alcanzan aun con topes ampliados: 5, y en perfiles pesados 6.
  for (const n of nut.kcal > 2600 ? [0, 6] : [0, 5, 6]) {
    for (let lvl = 0; lvl < CAP_LEVELS.length; lvl++) {
      res = build(nut, objetivo, capsFor(lvl), n)
      if (res.ok) return res
    }
  }
  return res
}

export const EXCHANGES = [
  { base: '100 g de pechuga de pollo (cruda)', options: ['100 g de carne magra de res (cruda)', '120 g de pescado blanco (crudo)', '1 lata de atún al agua escurrida', '1 scoop de proteína whey'] },
  { base: '2 huevos enteros', options: ['½ scoop de proteína whey + 10 g de mantequilla de maní/almendras', '4 claras de huevo + 30 g extra de palta', '60 g de queso fresco light + 20 g extra de palta', '60 g de pechuga de pollo (cruda) + 30 g extra de palta'] },
  { base: '100 g de arroz blanco (cocido)', options: ['125 g de papa o camote (cocido)', '90 g de fideos/pasta (cocida)', '35 g de avena (cruda)'] },
  { base: '30 g de palta', options: ['5 ml (1 cdta) de aceite de oliva', '10 g de maní o almendras', '1 huevo entero extra'] },
]

