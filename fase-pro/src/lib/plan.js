// Rutina detallada y menú de ejemplo — 100% determinista.

const H = { type: 'Compuesto pesado', reps: '5–8', rest: '2-3 min' }
const S = { type: 'Compuesto secundario', reps: '8–12', rest: '90 s - 2 min' }
const I = { type: 'Aislamiento', reps: '12–20', rest: '60-90 s' }

// Cada grupo tiene dos variantes (A/B) para variar los días repetidos. Orden: de más pesado a aislamiento.
const EXERCISES = {
  pecho: [
    [['Press banca con barra', H], ['Press inclinado con mancuernas', S], ['Aperturas en polea', I]],
    [['Press inclinado con barra', H], ['Press en máquina o fondos', S], ['Pec deck', I]],
  ],
  espalda: [
    [['Remo con barra', H], ['Jalón al pecho', S], ['Pullover en polea', I]],
    [['Dominadas (asistidas si hace falta)', H], ['Remo en máquina', S], ['Remo unilateral en polea', I]],
  ],
  hombros: [
    [['Press militar con barra', H], ['Elevaciones laterales', I], ['Pájaros con mancuernas', I]],
    [['Press de hombro con mancuernas', S], ['Elevaciones laterales en polea', I], ['Face pull', I]],
  ],
  biceps: [
    [['Curl con barra Z', S], ['Curl martillo', I], ['Curl predicador', I]],
    [['Curl inclinado con mancuernas', S], ['Curl en polea', I], ['Curl concentrado', I]],
  ],
  triceps: [
    [['Press cerrado o fondos', S], ['Jalón de tríceps en polea', I], ['Extensión sobre la cabeza', I]],
    [['Press francés', S], ['Extensión en polea con cuerda', I], ['Patada de tríceps', I]],
  ],
  quads: [
    [['Sentadilla con barra', H], ['Prensa de piernas', S], ['Extensión de cuádriceps', I]],
    [['Sentadilla hack o frontal', H], ['Zancadas caminando', S], ['Extensión de cuádriceps', I]],
  ],
  isquios: [
    [['Peso muerto rumano', H], ['Puente de glúteo (hip thrust)', S], ['Curl femoral tumbado', I]],
    [['Hip thrust con barra', H], ['Peso muerto rumano con mancuernas', S], ['Curl femoral sentado', I]],
  ],
  gemelos: [
    [['Elevación de talones de pie', I], ['Elevación de talones sentado', I]],
    [['Gemelos en prensa', I], ['Elevación de talones sentado', I]],
  ],
}

// Sustituciones por molestia articular: nombre original → [reemplazo, tipo]
const SWAPS = {
  hombro: {
    'Press banca con barra': ['Press de pecho en máquina', S],
    'Press inclinado con barra': ['Press inclinado en máquina', S],
    'Press militar con barra': ['Press con mancuernas (agarre neutro)', S],
    'Press en máquina o fondos': ['Press de pecho en máquina', S],
    'Press cerrado o fondos': ['Press francés con mancuernas (agarre neutro)', S],
    'Elevaciones laterales': ['Elevaciones laterales en polea', I],
    'Press de hombro con mancuernas': ['Elevaciones laterales en polea + Pájaros en máquina', I],
  },
  lumbar: {
    'Sentadilla con barra': ['Prensa de piernas', S],
    'Sentadilla hack o frontal': ['Prensa de piernas', S],
    'Peso muerto rumano': ['Curl femoral tumbado', I],
    'Peso muerto rumano con mancuernas': ['Curl femoral sentado', I],
  },
  rodilla: {
    'Sentadilla con barra': ['Hip thrust con barra', H],
    'Sentadilla hack o frontal': ['Hip thrust con barra', H],
    'Zancadas caminando': ['Extensión de cuádriceps (controlada)', I],
  },
}

function adapt(list, molestia) {
  const map = SWAPS[molestia]
  if (!map) return list
  const seen = new Set()
  const swapped = list
    .map(([name, t]) => map[name] || [name, t])
    .filter(([name]) => (seen.has(name) ? false : seen.add(name)))
  // El combo de laterales + pájaros ya incluye las laterales en polea: se evita repetirlas
  const combo = 'Elevaciones laterales en polea + Pájaros en máquina'
  return swapped.some(([n]) => n === combo) ? swapped.filter(([n]) => n !== 'Elevaciones laterales en polea') : swapped
}

function distribute(total, n) {
  const base = Math.floor(total / n)
  const extra = total - base * n
  return Array.from({ length: n }, (_, i) => base + (i < extra ? 1 : 0))
}

// Añade `exercises` a cada grupo de cada día del plan de calcTraining
export function buildRoutine(plan, molestia = 'ninguna') {
  const seen = {}
  return plan.days.map((day) => ({
    ...day,
    groups: day.groups.map((g) => {
      const occ = seen[g.key] || 0
      seen[g.key] = occ + 1
      const list = adapt(EXERCISES[g.key][occ % 2], molestia)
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
}
const r5 = (x) => Math.max(0, Math.round(x / 5) * 5)

const macrosOf = (key, qty) => {
  const m = F[key]
  const k = key === 'huevo' ? qty : qty / 100
  return { p: m.p * k, c: m.c * k, f: m.f * k }
}

export const EXCHANGES = [
  { base: '100 g de pechuga de pollo (cruda)', options: ['100 g de carne magra de res (cruda)', '120 g de pescado blanco (crudo)', '1 lata de atún al agua escurrida', '1 scoop de proteína whey'] },
  { base: '100 g de arroz blanco (cocido)', options: ['125 g de papa o camote (cocido)', '90 g de fideos/pasta (cocida)', '35 g de avena (cruda)'] },
  { base: '30 g de palta', options: ['5 ml (1 cdta) de aceite de oliva', '10 g de maní o almendras', '1 huevo entero extra'] },
  { base: '2 huevos enteros', options: ['½ scoop de proteína whey + 10 g de mantequilla de maní/almendras', '4 claras de huevo + 30 g extra de palta', '60 g de queso fresco light + 20 g extra de palta', '60 g de pechuga de pollo (cruda) + 30 g extra de palta'] },
]

export function buildMeals(nut) {
  const eggs = Math.min(6, Math.max(3, Math.round(nut.kcal / 700)))
  const eggsB = Math.ceil((eggs * 2) / 3)
  const eggsM = eggs - eggsB
  const avena = Math.max(30, r5((nut.carbs * 0.15) / 0.66))

  let pollo = 400, palta = 100, s = 1
  const base = { arroz: 200, camote: 200, papa: 250 }
  for (let i = 0; i < 8; i++) {
    const tot = { p: 0, c: 0, f: 0 }
    const add = (k, q) => { const m = macrosOf(k, q); tot.p += m.p; tot.c += m.c; tot.f += m.f }
    add('huevo', eggs); add('avena', avena); add('pollo', pollo); add('palta', palta)
    Object.entries(base).forEach(([k, q]) => add(k, q * s))
    pollo = Math.max(0, pollo + (nut.protein - tot.p) / 0.225)
    palta = Math.max(0, palta + (nut.fat - tot.f) / 0.15)
    const cFromCarbs = Object.entries(base).reduce((a, [k, q]) => a + macrosOf(k, q * s).c, 0)
    s = Math.max(0.2, s * (1 + (nut.carbs - tot.c) / cFromCarbs))
  }

  const g = {
    pollo: r5(pollo), palta: r5(palta),
    arroz: r5(base.arroz * s), camote: r5(base.camote * s), papa: r5(base.papa * s),
  }
  const part = (total, share) => r5(total * share)

  const meals = [
    { name: 'Comida 1 · Desayuno', items: [['huevo', eggsB], ['avena', avena], ['palta', part(g.palta, 0.25)]] },
    { name: 'Comida 2 · Almuerzo', items: [['pollo', part(g.pollo, 0.4)], ['arroz', g.arroz], ['palta', part(g.palta, 0.4)]] },
    { name: 'Comida 3 · Merienda / Pre-entreno', items: [['pollo', part(g.pollo, 0.2)], ['huevo', eggsM], ['camote', g.camote]] },
    { name: 'Comida 4 · Cena', items: [['pollo', part(g.pollo, 0.4)], ['papa', g.papa], ['palta', part(g.palta, 0.35)]] },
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
