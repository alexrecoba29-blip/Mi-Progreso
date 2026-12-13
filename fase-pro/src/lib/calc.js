// Motor determinista de Fase Pro — todo corre en el navegador, sin IA ni red.

// URL de la app web de Google Apps Script que guarda los leads en tu hoja (vacío = no se envía nada)
export const LEADS_ENDPOINT = 'https://script.google.com/macros/s/AKfycby9G6_v1-rqvrEmvHa1Nhd6EMI5RsuVZM7zFo5aani2_-5xeHJ8J3_dAbZ_rtjcXIvITw/exec'

export const WHATSAPP_NUMBER = '51938816765' // ← reemplaza por tu número (código país + número, sin + ni espacios)

export const GOALS = {
  perder: { label: 'Perder grasa', short: 'Perder grasa', factor: 0.8, protein: 2.4, tag: '−15 a −22% kcal' },
  mantener: { label: 'Mantenimiento', short: 'Mantenimiento', factor: 1.0, protein: 2.0, tag: '= kcal' },
  ganar: { label: 'Ganar masa muscular', short: 'Ganar masa', factor: 1.12, protein: 2.2, tag: '+12% kcal' },
}

export const MOLESTIAS = { ninguna: 'Ninguna', hombro: 'Hombro', lumbar: 'Zona lumbar', rodilla: 'Rodilla' }

export const LEVELS = {
  // deficit = déficit calórico en "Perder grasa"; protein = g/kg; fatPct = % de kcal en grasas
  principiante: { label: 'Principiante', range: [10, 12], rir: '2–3', deficit: 0.22, protein: 2.0, fatPct: 0.25 },
  intermedio: { label: 'Intermedio', range: [14, 16], rir: '1–3', deficit: 0.18, protein: 2.2, fatPct: 0.25 },
  avanzado: { label: 'Avanzado', range: [18, 20], rir: '0–2', deficit: 0.15, protein: 2.4, fatPct: 0.25 },
  rendimiento: { label: 'Avanzado / Alto Rendimiento', range: [18, 20], rir: '0–2', deficit: 0.15, protein: 2.6, fatPct: 0.2 },
}

// Factor de actividad según días de entreno
const ACTIVITY = { 3: 1.375, 4: 1.465, 5: 1.55, 6: 1.725 }

const round = (n) => Math.round(n)
const distribute = (total, n) => Array.from({ length: n }, (_, i) => Math.floor(total / n) + (i < total - Math.floor(total / n) * n ? 1 : 0))

export function calcNutrition({ sexo, edad, peso, altura, grasa, dias, objetivo, nivel }) {
  const hasBF = grasa !== '' && grasa != null && Number(grasa) >= 3 && Number(grasa) <= 60
  let bmr, method
  if (hasBF) {
    const lbm = peso * (1 - Number(grasa) / 100)
    bmr = 370 + 21.6 * lbm // Katch-McArdle
    method = 'Katch-McArdle'
  } else {
    bmr = 10 * peso + 6.25 * altura - 5 * edad + (sexo === 'hombre' ? 5 : -161) // Mifflin-St Jeor
    method = 'Mifflin-St Jeor'
  }
  const tdee = bmr * ACTIVITY[dias]
  const lvl = LEVELS[nivel] || LEVELS.principiante
  // Perder grasa: el déficit depende del nivel. Mantenimiento y ganar masa no cambian.
  const factor = objetivo === 'perder' ? 1 - lvl.deficit : GOALS[objetivo].factor
  const kcal = round(tdee * factor)
  const adjustPct = Math.round((factor - 1) * 100)

  // Proteína por nivel; grasas 25% de kcal (20% en Alto Rendimiento); carbos = el resto
  const pPerKg = lvl.protein
  const protein = round(peso * pPerKg)
  const fat = round((kcal * lvl.fatPct) / 9)
  const carbs = Math.max(0, round((kcal - protein * 4 - fat * 9) / 4))

  return { method, bmr: round(bmr), tdee: round(tdee), kcal, protein, fat, carbs, pPerKg: Number(pPerKg.toFixed(1)), fatPct: Math.round(lvl.fatPct * 100), adjustPct }
}

// ---------- Entrenamiento ----------
const G = {
  pecho: 'Pecho', espalda: 'Espalda', hombros: 'Hombros', biceps: 'Bíceps', triceps: 'Tríceps',
  quads: 'Cuádriceps', isquios: 'Isquios / Glúteos', gemelos: 'Pantorrillas',
}
const ALL = Object.keys(G)

const SPLITS = {
  3: {
    name: 'Full Body ×3',
    days: [
      { name: 'Full Body A', groups: ['pecho', 'espalda', 'quads', 'isquios', 'hombros', 'biceps'] },
      { name: 'Full Body B', groups: ['pecho', 'espalda', 'quads', 'isquios', 'triceps', 'gemelos'] },
      { name: 'Full Body C', groups: ALL },
    ],
  },
  4: {
    name: 'Torso / Pierna ×2',
    days: [
      { name: 'Torso A', groups: ['pecho', 'espalda', 'hombros', 'biceps', 'triceps'] },
      { name: 'Pierna A', groups: ['quads', 'isquios', 'gemelos'] },
      { name: 'Torso B', groups: ['pecho', 'espalda', 'hombros', 'biceps', 'triceps'] },
      { name: 'Pierna B', groups: ['quads', 'isquios', 'gemelos'] },
    ],
  },
  5: {
    name: 'Torso / Pierna + Push / Pull / Legs',
    days: [
      { name: 'Torso', groups: ['pecho', 'espalda', 'hombros', 'biceps', 'triceps'] },
      { name: 'Pierna', groups: ['quads', 'isquios', 'gemelos'] },
      { name: 'Push', groups: ['pecho', 'hombros', 'triceps'] },
      { name: 'Pull', groups: ['espalda', 'biceps'] },
      { name: 'Legs', groups: ['quads', 'isquios', 'gemelos'] },
    ],
  },
  6: {
    name: 'Push / Pull / Legs ×2',
    days: [
      { name: 'Push A', groups: ['pecho', 'hombros', 'triceps'] },
      { name: 'Pull A', groups: ['espalda', 'biceps'] },
      { name: 'Legs A', groups: ['quads', 'isquios', 'gemelos'] },
      { name: 'Push B', groups: ['pecho', 'hombros', 'triceps'] },
      { name: 'Pull B', groups: ['espalda', 'biceps'] },
      { name: 'Legs B', groups: ['quads', 'isquios', 'gemelos'] },
    ],
  },
}

export const REP_RANGES = [
  { tipo: 'Compuestos pesados', reps: '5–8', rest: '2-3 min', ej: 'Sentadilla, press banca, peso muerto rumano' },
  { tipo: 'Compuestos secundarios', reps: '8–12', rest: '90 s - 2 min', ej: 'Prensa, remo, press inclinado, dominadas' },
  { tipo: 'Aislamiento', reps: '12–20', rest: '60-90 s', ej: 'Curl, extensiones, laterales, gemelos' },
]

export const SESSION_MIN = 16
export const SESSION_MAX = 24

// Peso relativo por tamaño muscular: al recortar o ampliar una sesión, los grupos grandes conservan más series
const SIZE = { pecho: 1.1, espalda: 1.2, hombros: 0.8, biceps: 0.6, triceps: 0.6, quads: 1.2, isquios: 1.0, gemelos: 0.5 }

// Reparte `total` series (mínimo 2 por grupo) proporcional a `weights`, con el método del mayor resto
function allocate(total, weights) {
  const n = weights.length
  const free = total - 2 * n
  const sum = weights.reduce((a, w) => a + w, 0)
  const raw = weights.map((w) => (free * w) / sum)
  const out = raw.map((x) => 2 + Math.floor(x))
  let left = total - out.reduce((a, x) => a + x, 0)
  raw.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { out[i]++; left-- } })
  return out
}

// Grupos cuyo volumen se reduce (~25%, mín. 2 series) según la molestia, para proteger la articulación
export const MOLESTIA_GRUPOS = { hombro: ['hombros', 'pecho', 'triceps'], rodilla: ['quads'], lumbar: ['espalda', 'isquios'] }
const MOLESTIA_FACTOR = 0.75
// Perder grasa en nivel avanzado: piernas a un rango recuperable en déficit (series semanales)
const LEG_DEFICIT = { quads: [12, 16], isquios: [10, 14] }

export function calcTraining({ dias, nivel, objetivo, molestia }) {
  const split = SPLITS[dias]
  const [lo, hi] = LEVELS[nivel].range
  const target = (lo + hi) / 2

  const freq = {}
  split.days.forEach((d) => d.groups.forEach((g) => (freq[g] = (freq[g] || 0) + 1)))

  // Series semanales de cada grupo ÷ días que se entrena, y luego se ajusta cada sesión a 16–24 series totales
  const days = split.days.map((d) => {
    const desired = d.groups.map((g) => target / freq[g])
    const natural = desired.reduce((a, x) => a + round(x), 0)
    const total = Math.min(SESSION_MAX, Math.max(SESSION_MIN, natural))
    const sets = total === natural
      ? desired.map((x) => Math.max(2, round(x)))
      : allocate(total, d.groups.map((g, i) => desired[i] * SIZE[g]))
    return { name: d.name, groups: d.groups.map((g, i) => ({ key: g, name: G[g], sets: sets[i] })) }
  })
  const occ = (key) => days.flatMap((d) => d.groups.filter((g) => g.key === key))
  // Déficit + nivel avanzado: baja el volumen de piernas al centro del rango recuperable si lo supera
  const avanzado = nivel === 'avanzado' || nivel === 'rendimiento'
  if (objetivo === 'perder' && avanzado) {
    for (const [key, [lo2, hi2]] of Object.entries(LEG_DEFICIT)) {
      const gs = occ(key), sum = gs.reduce((a, g) => a + g.sets, 0)
      if (sum > hi2) { const tgt = Math.round((lo2 + hi2) / 2); const per = distribute(tgt, gs.length); gs.forEach((g, i) => (g.sets = per[i])) }
    }
  }
  // Molestia: volumen reducido en los grupos afectados
  const reducidos = MOLESTIA_GRUPOS[molestia] || []
  reducidos.forEach((key) => occ(key).forEach((g) => (g.sets = Math.max(2, Math.round(g.sets * MOLESTIA_FACTOR)))))
  days.forEach((d) => (d.total = d.groups.reduce((a, g) => a + g.sets, 0)))

  const weekly = ALL.map((g) => ({
    key: g,
    name: G[g],
    freq: freq[g],
    range: `${lo}–${hi}`,
    sets: days.reduce((a, d) => a + (d.groups.find((x) => x.key === g)?.sets || 0), 0),
  }))

  const volumenReducido = reducidos.map((k) => G[k])
  return { splitName: split.name, days, weekly, range: [lo, hi], rir: LEVELS[nivel].rir, volumenReducido, totalSemanal: weekly.reduce((a, w) => a + w.sets, 0) }
}

// ---------- WhatsApp ----------
export const isPerformance = (form) => form.nivel === 'rendimiento'

export const COACH_MESSAGE = 'Hola, soy entrenador/preparador y quiero información para trabajar como distribuidor de Fase Pro'
export const buildCoachUrl = (number = WHATSAPP_NUMBER) => `https://wa.me/${number}?text=${encodeURIComponent(COACH_MESSAGE)}`

export function buildWhatsAppUrl(form, nut, number = WHATSAPP_NUMBER) {
  const tag = isPerformance(form) ? '[LEAD RENDIMIENTO]' : '[LEAD ESTÁNDAR]'
  const msg =
    `${tag}\n` +
    `Hola, soy ${form.nombre.trim()} 👋\n` +
    `📱 Mi WhatsApp: ${form.whatsapp.trim()}\n` +
    `Acabo de usar la calculadora de Fase Pro.\n\n` +
    `🎯 Objetivo: ${GOALS[form.objetivo].label}\n` +
    `🔥 Calorías: ${nut.kcal} kcal/día\n` +
    `🥩 Proteína: ${nut.protein} g\n` +
    `🍚 Carbohidratos: ${nut.carbs} g\n` +
    `🥑 Grasas: ${nut.fat} g\n` +
    (form.molestia && form.molestia !== 'ninguna' ? `🩹 Molestia articular: ${MOLESTIAS[form.molestia]}\n` : '') +
    `📅 Entreno: ${form.dias} días/semana (${LEVELS[form.nivel].label})\n\n` +
    `Quiero recibir asesoría y suplementación personalizada.`
  return `https://wa.me/${number}?text=${encodeURIComponent(msg)}`
}
