// Utilidades compartidas (servidor y navegador) para el menú generado por IA.
// Gemini solo elige alimentos de la tabla oficial y cantidades; los macros SIEMPRE se calculan aquí con la tabla (no se confía en sus sumas).
import { FOODS } from './foods.js'
import { summarize } from './plan.js'

export const TOL = { kcal: 30, p: 5 }
export const CAPS_IA = { starch: 250, meat: 230, avenaB: 55, fatMeal: 20, fatPre: 10 }

export const CARNES = ['pollo_crudo', 'res_cruda', 'pescado_crudo']
export const ALMIDONES = ['arroz_cocido', 'papa_cocida', 'camote_cocido']
const FUENTES_GRASA = ['huevo_entero', 'palta', 'aceite_oliva', 'mantequilla_mani']
const SIN_REDONDEO = ['huevo_entero', 'whey']

export const nombresComidas = (n) => (n === 6
  ? ['Comida 1 · Desayuno', 'Comida 2 · Media mañana', 'Comida 3 · Almuerzo', 'Comida 4 · Merienda / Pre-entreno', 'Comida 5 · Cena', 'Comida 6 · Colación nocturna']
  : n === 5
  ? ['Comida 1 · Desayuno', 'Comida 2 · Media mañana', 'Comida 3 · Almuerzo', 'Comida 4 · Merienda / Pre-entreno', 'Comida 5 · Cena']
  : ['Comida 1 · Desayuno', 'Comida 2 · Almuerzo', 'Comida 3 · Merienda / Pre-entreno', 'Comida 4 · Cena'])

export const numComidas = (kcal) => (kcal > 3400 ? 6 : kcal > 2600 ? 5 : 4)

// Valida y normaliza lo que devuelve Gemini. Lanza Error si la estructura no es usable.
export function normalizarMenu(raw, nut) {
  const n = numComidas(nut.kcal)
  const meals = raw?.meals ?? raw?.comidas
  if (!Array.isArray(meals) || meals.length !== n) throw new Error(`se esperaban ${n} comidas`)
  const names = nombresComidas(n)
  const res = summarize(meals.map((m, i) => {
    const list = m?.items ?? m?.alimentos
    if (!Array.isArray(list) || !list.length) throw new Error('comida sin alimentos')
    const merged = new Map()
    for (const it of list) {
      const key = it?.key ?? it?.clave
      let qty = Number(it?.qty ?? it?.cantidad)
      if (!FOODS[key] || !Number.isFinite(qty) || qty <= 0) throw new Error(`alimento no válido: ${key}`)
      qty = SIN_REDONDEO.includes(key) ? Math.round(qty) : Math.round(qty / 5) * 5
      if (qty > 0) merged.set(key, (merged.get(key) || 0) + qty)
    }
    return { name: names[i], items: [...merged.entries()] }
  }))
  delete res.rawTotal
  res.caps = { starch: CAPS_IA.starch, level: 0 }
  res.source = 'ia'
  return res
}

// Reglas duras de preparador deportivo (sin la precisión de macros). Devuelve lista de errores.
export function reglasMenuIA(menu) {
  const e = []
  const brk = menu.meals.find((m) => /Desayuno/.test(m.name))
  const pre = menu.meals.find((m) => /Pre-entreno/.test(m.name))
  const lunch = menu.meals.find((m) => /Almuerzo/.test(m.name))
  const dinner = menu.meals.find((m) => /Cena/.test(m.name))
  for (const m of menu.meals) {
    const has = (k) => m.items.some((i) => i.key === k)
    if (m.raw.f > CAPS_IA.fatMeal + 0.05) e.push(`${m.name}: ${m.raw.f.toFixed(1)} g de grasa (máx. ${CAPS_IA.fatMeal})`)
    if (FUENTES_GRASA.filter(has).length > 1) e.push(`${m.name}: más de una fuente principal de grasa`)
    for (const i of m.items) {
      if (ALMIDONES.includes(i.key) && i.qty > CAPS_IA.starch) e.push(`${m.name}: ${i.qty} g de ${i.name} (máx. ${CAPS_IA.starch})`)
      if (CARNES.includes(i.key) && i.qty > CAPS_IA.meat) e.push(`${m.name}: ${i.qty} g de ${i.name} (máx. ${CAPS_IA.meat})`)
      if (i.key === 'avena_cruda' && i.qty > CAPS_IA.avenaB) e.push(`${m.name}: ${i.qty} g de avena (máx. ${CAPS_IA.avenaB})`)
    }
  }
  if (brk && pre) {
    if (pre.raw.f >= CAPS_IA.fatPre) e.push(`Pre-entreno: ${pre.raw.f.toFixed(1)} g de grasa (debe ser < ${CAPS_IA.fatPre})`)
    if (pre.raw.c < brk.raw.c) e.push(`Pre-entreno: ${pre.raw.c.toFixed(0)} g de carbos, menos que el desayuno (${brk.raw.c.toFixed(0)} g)`)
  }
  if (lunch && dinner) {
    const pick = (m, list) => m.items.find((i) => list.includes(i.key))?.key
    if (pick(lunch, CARNES) && pick(lunch, CARNES) === pick(dinner, CARNES)) e.push('Almuerzo y cena repiten la misma proteína')
    if (pick(lunch, ALMIDONES) && pick(lunch, ALMIDONES) === pick(dinner, ALMIDONES)) e.push('Almuerzo y cena repiten el mismo carbohidrato')
  }
  return e
}

const totales = (menu) => menu.meals.reduce((a, m) => ({ p: a.p + m.raw.p, c: a.c + m.raw.c, f: a.f + m.raw.f }), { p: 0, c: 0, f: 0 })

// Reglas duras + precisión de macros (±30 kcal, ±5 g de proteína)
export function validarMenuIA(menu, nut) {
  const t = totales(menu)
  const kcal = t.p * 4 + t.c * 4 + t.f * 9
  const e = []
  if (Math.abs(kcal - nut.kcal) > TOL.kcal) e.push(`kcal totales ${Math.round(kcal)} vs objetivo ${nut.kcal} (±${TOL.kcal})`)
  if (Math.abs(t.p - nut.protein) > TOL.p) e.push(`proteína total ${Math.round(t.p)} g vs objetivo ${nut.protein} g (±${TOL.p})`)
  return [...e, ...reglasMenuIA(menu)]
}

// Ajuste automático: Gemini arma los platos; aquí se mueven unos gramos (pasos de 5 g, ±30% por alimento,
// sin añadir ni quitar alimentos) hasta cuadrar kcal y proteína, siempre dentro de los topes (avena ≤55 g, grasa ≤20 g por comida).
export function ajustarMenu(menu, nut) {
  const base = menu.meals.map((m) => m.items.map((i) => [i.key, i.qty]))
  const origin = base.map((m) => m.map(([, q]) => q))
  const build = (cfg) => normalizarMenu({ meals: cfg.map((items) => ({ items: items.map(([key, qty]) => ({ key, qty })) })) }, nut)
  const score = (cfg) => {
    const m = build(cfg), t = totales(m)
    const J = Math.abs(t.p - nut.protein) * 4 + Math.abs(t.c * 4 + t.f * 9 + t.p * 4 - nut.kcal) + Math.abs(t.p - nut.protein) * 6
    return { m, s: reglasMenuIA(m).length * 1e5 + J }
  }
  let cur = base, best = score(cur)
  for (let it = 0; it < 80; it++) {
    const t = totales(best.m), kcalErr = Math.abs(t.p * 4 + t.c * 4 + t.f * 9 - nut.kcal)
    if (kcalErr <= 8 && Math.abs(t.p - nut.protein) <= 1.5 && reglasMenuIA(best.m).length === 0) break
    let pick = null
    cur.forEach((meal, mi) => meal.forEach(([key, qty], ii) => {
      if (SIN_REDONDEO.includes(key)) return
      for (const d of [-10, -5, 5, 10]) {
        const nq = qty + d, o = origin[mi][ii]
        if (nq < 5 || nq > o * 1.3 + 5 || nq < o * 0.7 - 5) continue
        const trial = cur.map((mm, a) => mm.map(([k, q], b) => (a === mi && b === ii ? [k, nq] : [k, q])))
        let r
        try { r = score(trial) } catch { continue }
        if (r.s < best.s - 1e-9 && (!pick || r.s < pick.r.s)) pick = { trial, r }
      }
    }))
    if (!pick) break
    cur = pick.trial; best = pick.r
  }
  best.m.ajustado = true
  return best.m
}
