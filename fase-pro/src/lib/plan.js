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
// Tabla nutricional por 100 g (pollo, res y avena en crudo; arroz, papa y camote ya cocidos).
// Huevo, clara y whey van por unidad (whey = 1 scoop de 30 g).
const F = {
  pollo: { n: 'Pechuga de pollo (en crudo)', p: 22, c: 0, f: 2 },
  res: { n: 'Carne magra de res (cruda)', p: 21, c: 0, f: 5 },
  pescado: { n: 'Pescado blanco (en crudo)', p: 20, c: 0, f: 1.5 },
  arroz: { n: 'Arroz blanco (cocido)', p: 2.5, c: 28, f: 0.3 },
  papa: { n: 'Papa (cocida)', p: 2, c: 20, f: 0.1 },
  camote: { n: 'Camote (cocido)', p: 1.6, c: 21, f: 0.1 },
  avena: { n: 'Avena (en hojuelas, cruda)', p: 12, c: 60, f: 7 },
  palta: { n: 'Palta', p: 2, c: 2, f: 15 },
  huevo: { n: 'Huevo entero', p: 6, c: 0.5, f: 5 }, // por unidad
  claras: { n: 'Claras de huevo', p: 11, c: 0.7, f: 0 }, // por 100 g
  aceite: { n: 'Aceite de oliva (10 ml)', p: 0, c: 0, f: 10 }, // por 10 ml
  whey: { n: 'Proteína whey', p: 24, c: 2, f: 1.5 }, // por scoop
}
const UNITS = new Set(['huevo', 'whey'])

const macrosOf = (key, qty) => {
  const m = F[key]
  const k = UNITS.has(key) ? qty : qty / 100
  return { p: m.p * k, c: m.c * k, f: m.f * k }
}

export { F as TABLA_NUTRICIONAL }
export const EXCHANGES = [
  { base: '100 g de pechuga de pollo (cruda)', options: ['100 g de carne magra de res (cruda)', '120 g de pescado blanco (crudo)', '1 lata de atún al agua escurrida', '1 scoop de proteína whey'] },
  { base: '2 huevos enteros', options: ['½ scoop de proteína whey + 10 g de mantequilla de maní/almendras', '4 claras de huevo + 30 g extra de palta', '60 g de queso fresco light + 20 g extra de palta', '60 g de pechuga de pollo (cruda) + 30 g extra de palta'] },
  { base: '100 g de arroz blanco (cocido)', options: ['125 g de papa o camote (cocido)', '90 g de fideos/pasta (cocida)', '35 g de avena (cruda)'] },
  { base: '30 g de palta', options: ['5 ml (1 cdta) de aceite de oliva', '10 g de maní o almendras', '1 huevo entero extra'] },
]

const unitLabel = (k, q) => {
  if (k === 'huevo') return `${q} ${q === 1 ? 'unidad' : 'unidades'}`
  if (k === 'whey') return `${q} ${q === 1 ? 'scoop' : 'scoops'} (30 g)`
  return `${q} g`
}

// Convierte [{name, items:[[clave, cantidad]]}] en comidas con macros y kcal (P*4 + C*4 + G*9).
// Los totales del día se suman sin redondear para que coincidan con el objetivo.
function summarize(raw) {
  const meals = raw.map((m) => {
    const items = m.items.filter(([, q]) => q > 0).map(([k, q]) => ({ key: k, name: F[k].n, qty: q, label: unitLabel(k, q) }))
    const t = items.reduce((a, it) => {
      const x = macrosOf(it.key, it.qty)
      return { p: a.p + x.p, c: a.c + x.c, f: a.f + x.f }
    }, { p: 0, c: 0, f: 0 })
    return { name: m.name, items, raw: t, p: Math.round(t.p), c: Math.round(t.c), f: Math.round(t.f), kcal: Math.round(t.p * 4 + t.c * 4 + t.f * 9) }
  })
  const T = meals.reduce((a, m) => ({ p: a.p + m.raw.p, c: a.c + m.raw.c, f: a.f + m.raw.f }), { p: 0, c: 0, f: 0 })
  return { meals, total: { p: Math.round(T.p), c: Math.round(T.c), f: Math.round(T.f), kcal: Math.round(T.p * 4 + T.c * 4 + T.f * 9) } }
}

// Topes obligatorios por comida
const CAP = { meat: 240, starch: 260, fat: 20 }
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
const r5n = (x) => Math.round(x / 5) * 5

// Resuelve una variante concreta de la plantilla: reparte gramos (múltiplos de 5) para clavar los macros del día
function solveVariant(nut, V) {
  const { five } = V
  const L = []
  const lever = (id, key, min, max, base, g, meal) => L.push({ id, key, min, max, base, g, meal })
  lever('avena', 'avena', 40, 85, 65, 'c', 'B')
  if (V.extra === 'claras') lever('claras', 'claras', 0, 250, 100, 'p', 'B')
  if (five) {
    if (V.mmC !== 'avena') lever('mmArroz', 'arroz', 150, 220, 180, 'c', 'M')
    if (V.mmC !== 'arroz') lever('mmAvena', 'avena', 50, 70, 60, 'c', 'M')
  }
  lever('polloL', 'pollo', 80, CAP.meat, 200, 'p', 'L')
  lever('arrozL', 'arroz', 60, CAP.starch, 200, 'c', 'L')
  lever('paltaL', 'palta', 0, 300, 60, 'f', 'L')
  if (V.preP === 'pollo') lever('prePollo', 'pollo', 100, 130, 115, 'p', 'P')
  if (V.preC !== 'camote') lever('preAvena', 'avena', 40, 65, 50, 'c', 'P')
  if (V.preC !== 'avena') lever('preCamote', 'camote', 40, 150, 100, 'c', 'P')
  lever('resD', V.dinP, 80, CAP.meat, 200, 'p', 'D')
  lever('carbD', V.dinC, 60, CAP.starch, 200, 'c', 'D')
  lever('paltaD', 'palta', 0, 300, 40, 'f', 'D')

  const v = Object.fromEntries(L.map((l) => [l.id, l.base]))
  const spec = () => {
    const B = [['huevo', V.eggs]]
    if (V.extra === 'claras') B.push(['claras', v.claras])
    B.push(['avena', v.avena])
    const out = { B }
    if (five) out.M = [V.mmP === 'whey' ? ['whey', 1] : ['pollo', 120], ['arroz', v.mmArroz || 0], ['avena', v.mmAvena || 0]]
    out.L = [['pollo', v.polloL], ['arroz', v.arrozL], ['palta', v.paltaL]]
    out.P = [V.preP === 'whey' ? ['whey', 1] : ['pollo', v.prePollo], ['avena', v.preAvena || 0], ['camote', v.preCamote || 0]]
    out.D = [[V.dinP, v.resD], [V.dinC, v.carbD], ['palta', v.paltaD]]
    return out
  }
  const mt = (items) => items.reduce((a, [k, q]) => { const m = macrosOf(k, q); return { p: a.p + m.p, c: a.c + m.c, f: a.f + m.f } }, { p: 0, c: 0, f: 0 })
  const dayTot = () => Object.values(spec()).reduce((a, it) => { const m = mt(it); return { p: a.p + m.p, c: a.c + m.c, f: a.f + m.f } }, { p: 0, c: 0, f: 0 })
  const pg = (l, g) => macrosOf(l.key, 100)[g] / 100

  // Tope de 20 g de grasa por comida: limita avena (desayuno) y palta (almuerzo/cena)
  const bound = (l) => {
    if (l.id === 'avena' || l.id === 'paltaL' || l.id === 'paltaD') {
      const meal = l.meal === 'B' ? 'B' : l.meal
      const other = mt(spec()[meal].filter(([k, q], idx) => !(k === l.key && (l.id !== 'avena' || true) && spec()[meal][idx][1] === v[l.id] && k === l.key))).f
      const rest = mt(spec()[meal]).f - macrosOf(l.key, v[l.id]).f
      const hi = Math.floor(((CAP.fat - rest) / (F[l.key].f / 100) + 1e-6) / 5) * 5
      return [l.min, Math.max(l.min, Math.min(l.max, hi))]
    }
    return [l.min, l.max]
  }
  const fill = (group, macro, target) => {
    const f = (t) => group.reduce((a, l) => { const [lo, hi] = bound(l); return a + clamp(l.base * t, lo, hi) * pg(l, macro) }, 0)
    let lo = 0, hi = 80
    for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; if (f(mid) < target) lo = mid; else hi = mid }
    group.forEach((l) => { const [a, b] = bound(l); v[l.id] = clamp(l.base * hi, a, b) })
  }
  const target = { p: nut.protein, c: nut.carbs, f: nut.fat }
  for (let pass = 0; pass < 8; pass++) for (const g of ['p', 'c', 'f']) {
    const grp = L.filter((l) => l.g === g)
    const cur = grp.reduce((a, l) => a + v[l.id] * pg(l, g), 0)
    fill(grp, g, Math.max(0, target[g] - (dayTot()[g] - cur)))
  }
  L.forEach((l) => { v[l.id] = clamp(r5n(v[l.id]), ...bound(l)) })
  const err = () => { const t = dayTot(); return { p: t.p - target.p, c: t.c - target.c, f: t.f - target.f } }
  const J = () => { const e = err(); return Math.abs(e.p) * 4 + Math.abs(e.c) * 4 + Math.abs(e.f) * 9 }
  for (let it = 0; it < 200; it++) {
    const base = J()
    let best = null
    for (const l of L) for (const d of [-5, 5]) {
      const old = v[l.id], nv = old + d
      const [lo, hi] = bound(l)
      if (nv < lo || nv > hi) continue
      v[l.id] = nv
      const j = J()
      v[l.id] = old
      if (j < base - 1e-9 && (!best || j < best.j)) best = { id: l.id, nv, j }
    }
    if (!best) break
    v[best.id] = best.nv
  }
  const e = err()
  const fatOk = Object.values(spec()).every((it) => mt(it).f <= CAP.fat + 1e-6)
  return { items: spec(), score: J(), err: e, fatOk }
}

// Variantes válidas de la plantilla cerrada; se elige la que mejor clava los macros con menos "extras".
function variants(nut, objetivo) {
  const five = nut.kcal > 2600
  const out = []
  const ganar = objetivo === 'ganar'
  const dinC = ganar ? 'camote' : 'papa'
  const dinPs = ganar ? ['res'] : ['pescado', 'pollo']
  for (const eggs of [2, 3]) for (const extra of ['none', 'claras']) {
    const mmPs = five ? ['whey', 'pollo'] : [null]
    for (const mmP of mmPs) for (const mmC of (five ? ['arroz', 'avena', 'ambos'] : [null])) {
      const prePs = ['whey', 'pollo'].filter((x) => x !== mmP)
      for (const preP of prePs) for (const preC of ['avena', 'camote', 'ambos']) for (const dinP of dinPs) {
        const pen = (extra !== 'none' ? 6 : 0) + (mmC === 'ambos' ? 5 : 0) + (preC === 'ambos' ? 5 : 0) + (dinP === 'pollo' ? 3 : 0) +
          (preP === 'pollo' ? 2 : 0) + (preC === 'avena' ? 2 : 0) + (mmC === 'avena' ? 2 : 0) + (eggs === (nut.fat >= 60 ? 3 : 2) ? 0 : 4)
        out.push({ five, eggs, extra, mmP, mmC, preP, preC, dinC, dinP, pen })
      }
    }
  }
  return out
}

export function buildMeals(nut, objetivo = 'mantener') {
  let best = null
  for (const V of variants(nut, objetivo)) {
    const r = solveVariant(nut, V)
    if (!r.fatOk) continue
    r.total = r.score + V.pen
    if (!best || r.total < best.total) best = { ...r, V }
  }
  const { five } = best.V
  const names = five
    ? ['Comida 1 · Desayuno', 'Comida 2 · Media mañana', 'Comida 3 · Almuerzo', 'Comida 4 · Merienda / Pre-entreno', 'Comida 5 · Cena']
    : ['Comida 1 · Desayuno', 'Comida 2 · Almuerzo', 'Comida 3 · Merienda / Pre-entreno', 'Comida 4 · Cena']
  const order = five ? ['B', 'M', 'L', 'P', 'D'] : ['B', 'L', 'P', 'D']
  const res = summarize(order.map((k, i) => ({ name: names[i], items: best.items[k] })))
  const kcalErr = best.err.p * 4 + best.err.c * 4 + best.err.f * 9
  // Si los topes por comida no alcanzan para el objetivo del día, se informa el faltante en vez de inflar porciones
  if (Math.abs(kcalErr) > 15) res.gap = { kcal: Math.round(-kcalErr), c: Math.round(-best.err.c), p: Math.round(-best.err.p), f: Math.round(-best.err.f) }
  return res
}
