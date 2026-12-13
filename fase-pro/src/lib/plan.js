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
    'Press cerrado con barra': ['Press francés con mancuernas (agarre neutro)', S],
    'Press francés con barra Z': ['Press francés con mancuernas (agarre neutro)', S],
    'Fondos en máquina': ['Press francés con mancuernas (agarre neutro)', S],
  },
  lumbar: {
    ...Object.fromEntries(['Sentadilla con barra', 'Sentadilla frontal con barra', 'Sentadilla hack en máquina', 'Sentadilla en Smith'].map((n) => [n, ['Prensa de piernas', S]])),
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
  return plan.days.map((day) => ({
    ...day,
    groups: day.groups.map((g) => {
      const occ = seen[g.key] || 0
      seen[g.key] = occ + 1
      const list = adapt(set[g.key][occ % 2], molestia)
      const n = Math.min(list.length, Math.max(1, Math.ceil(g.sets / 4)))
      const sets = distribute(g.sets, n)
      return {
        ...g,
        exercises: list.slice(0, n).map(([name, t], i) => ({ name, sets: sets[i], reps: t.reps, rest: t.rest, type: t.type })),
      }
    }),
  }))
}

// ---------- Menú ----------
// Macros por 100 g. Pollo y avena en crudo; arroz, papa y camote ya cocidos. Huevo: por unidad (~50 g).
const F = {
  pollo: { n: 'Pechuga de pollo (en crudo)', p: 22.5, c: 0, f: 1.5 },
  arroz: { n: 'Arroz blanco (cocido)', p: 2.7, c: 28, f: 0.3 },
  papa: { n: 'Papa (cocida)', p: 2, c: 20, f: 0.1 },
  camote: { n: 'Camote (cocido)', p: 1.6, c: 20, f: 0.1 },
  avena: { n: 'Avena (en hojuelas, cruda)', p: 13, c: 66, f: 7 },
  palta: { n: 'Palta', p: 2, c: 9, f: 15 },
  huevo: { n: 'Huevo entero', p: 6.3, c: 0.6, f: 5 }, // por unidad
  mani: { n: 'Mantequilla de maní (o frutos secos)', p: 25, c: 20, f: 50 },
}
const r5 = (x) => Math.max(0, Math.round(x / 5) * 5)

const macrosOf = (key, qty) => {
  const m = F[key]
  const k = key === 'huevo' ? qty : qty / 100
  return { p: m.p * k, c: m.c * k, f: m.f * k }
}

export const EXCHANGES = [
  { base: '100 g de pechuga de pollo (cruda)', options: ['100 g de carne magra de res (cruda)', '120 g de pescado blanco (crudo)', '1 lata de atún al agua escurrida', '1 scoop de proteína whey'] },
  { base: '2 huevos enteros', options: ['½ scoop de proteína whey + 10 g de mantequilla de maní/almendras', '4 claras de huevo + 30 g extra de palta', '60 g de queso fresco light + 20 g extra de palta', '60 g de pechuga de pollo (cruda) + 30 g extra de palta'] },
  { base: '100 g de arroz blanco (cocido)', options: ['125 g de papa o camote (cocido)', '90 g de fideos/pasta (cocida)', '35 g de avena (cruda)'] },
  { base: '30 g de palta', options: ['5 ml (1 cdta) de aceite de oliva', '10 g de maní o almendras', '1 huevo entero extra'] },
]

// Carbohidratos por objetivo: Perder grasa → papa en almuerzo y cena (más saciedad);
// Ganar masa → arroz en almuerzo y cena + mantequilla de maní en el desayuno; resto → mezcla clásica.
const CARB_SLOTS = {
  perder: { lunch: ['papa', 280], snack: ['camote', 200], dinner: ['papa', 250] },
  ganar: { lunch: ['arroz', 200], snack: ['camote', 200], dinner: ['arroz', 200] },
  mantener: { lunch: ['arroz', 200], snack: ['camote', 200], dinner: ['papa', 250] },
}

export function buildMeals(nut, objetivo = 'mantener') {
  const eggs = Math.min(6, Math.max(3, Math.round(nut.kcal / 700)))
  const eggsB = Math.ceil((eggs * 2) / 3)
  const eggsM = eggs - eggsB
  const avena = Math.max(30, r5((nut.carbs * 0.15) / 0.66))
  const mani = objetivo === 'ganar' ? 20 : 0
  const slots = CARB_SLOTS[objetivo] || CARB_SLOTS.mantener

  let pollo = 400, palta = 100, s = 1
  for (let i = 0; i < 8; i++) {
    const tot = { p: 0, c: 0, f: 0 }
    const add = (k, q) => { const m = macrosOf(k, q); tot.p += m.p; tot.c += m.c; tot.f += m.f }
    add('huevo', eggs); add('avena', avena); add('pollo', pollo); add('palta', palta)
    if (mani) add('mani', mani)
    Object.values(slots).forEach(([k, q]) => add(k, q * s))
    pollo = Math.max(0, pollo + (nut.protein - tot.p) / 0.225)
    palta = Math.max(0, palta + (nut.fat - tot.f) / 0.15)
    const cFromCarbs = Object.values(slots).reduce((a, [k, q]) => a + macrosOf(k, q * s).c, 0)
    s = Math.max(0.2, s * (1 + (nut.carbs - tot.c) / cFromCarbs))
  }

  const g = { pollo: r5(pollo), palta: r5(palta) }
  const carb = (slot) => r5(slots[slot][1] * s)
  const part = (total, share) => r5(total * share)

  const meals = [
    { name: 'Comida 1 · Desayuno', items: [['huevo', eggsB], ['avena', avena], ['mani', mani], ['palta', part(g.palta, 0.25)]] },
    { name: 'Comida 2 · Almuerzo', items: [['pollo', part(g.pollo, 0.4)], [slots.lunch[0], carb('lunch')], ['palta', part(g.palta, 0.4)]] },
    { name: 'Comida 3 · Merienda / Pre-entreno', items: [['pollo', part(g.pollo, 0.2)], ['huevo', eggsM], [slots.snack[0], carb('snack')]] },
    { name: 'Comida 4 · Cena', items: [['pollo', part(g.pollo, 0.4)], [slots.dinner[0], carb('dinner')], ['palta', part(g.palta, 0.35)]] },
  ].map((m) => {
    const items = m.items.filter(([, q]) => q > 0).map(([k, q]) => ({
      key: k, name: F[k].n, qty: q, label: k === 'huevo' ? `${q} ${q === 1 ? 'unidad' : 'unidades'}` : `${q} g`,
    }))
    const t = items.reduce((a, it) => {
      const x = macrosOf(it.key, it.qty)
      return { p: a.p + x.p, c: a.c + x.c, f: a.f + x.f }
    }, { p: 0, c: 0, f: 0 })
    return { name: m.name, items, p: Math.round(t.p), c: Math.round(t.c), f: Math.round(t.f), kcal: Math.round(t.p * 4 + t.c * 4 + t.f * 9) }
  })

  const total = meals.reduce((a, m) => ({ p: a.p + m.p, c: a.c + m.c, f: a.f + m.f, kcal: a.kcal + m.kcal }), { p: 0, c: 0, f: 0, kcal: 0 })
  return { meals, total }
}
