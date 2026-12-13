// Validador automático: se ejecuta antes de mostrar resultados o generar el PDF.
// Devuelve { ok, errores } — ok solo si no hay ninguna advertencia.

const CARNES = ['pollo_crudo', 'res_cruda', 'pescado_crudo']
const ALMIDONES = ['arroz_cocido', 'papa_cocida', 'camote_cocido']

export function validarPlan({ menu, routine, molestia = 'ninguna' }) {
  const errores = []
  const starchCap = menu.caps?.starch || 260

  for (const m of menu.meals) {
    const pre = /Pre-entreno/.test(m.name)
    if (m.raw.f > 22) errores.push(`${m.name}: ${m.raw.f.toFixed(1)} g de grasa (máx. 22 g por comida)`)
    if (pre && m.raw.f > 12) errores.push(`${m.name}: ${m.raw.f.toFixed(1)} g de grasa en el pre-entreno (máx. 12 g)`)
    for (const it of m.items) {
      if (CARNES.includes(it.key) && it.qty > 240) errores.push(`${m.name}: ${it.qty} g de ${it.name} (máx. 240 g)`)
      if (ALMIDONES.includes(it.key) && it.qty > starchCap) errores.push(`${m.name}: ${it.qty} g de ${it.name} (máx. ${starchCap} g)`)
      if (!Number.isFinite(it.qty) || it.qty < 0) errores.push(`${m.name}: cantidad no válida`)
      if (!['huevo_entero', 'whey'].includes(it.key) && it.qty % 5 !== 0) errores.push(`${m.name}: ${it.name} no es múltiplo de 5 g`)
    }
    if (m.items.some((it) => it.key === 'avena_cruda' && it.qty > 55)) errores.push(`${m.name}: más de 55 g de avena cruda`)
    if (pre && m.raw.c < 45) errores.push(`${m.name}: solo ${m.raw.c.toFixed(0)} g de carbohidratos (mín. 45 g)`)
    const has = (k) => m.items.some((it) => it.key === k)
    if (has('huevo_entero') && (has('palta') || has('aceite_oliva') || has('mantequilla_mani'))) errores.push(`${m.name}: grasa extra junto a huevos enteros`)
    if (pre) {
      if (has('huevo_entero') || has('palta')) errores.push(`${m.name}: huevo entero o palta en el pre-entreno`)
      for (const it of m.items) {
        if (it.key === 'camote_cocido' && it.qty > 160) errores.push(`${m.name}: ${it.qty} g de camote (máx. 160 g)`)
        if (it.key === 'avena_cruda' && it.qty > 55) errores.push(`${m.name}: ${it.qty} g de avena (máx. 55 g)`)
      }
    }
  }
  // Almuerzo y cena nunca repiten la misma proteína y el mismo carbohidrato
  const lunch = menu.meals.find((m) => /Almuerzo/.test(m.name)), dinner = menu.meals.find((m) => /Cena/.test(m.name))
  const pick = (m, list) => m.items.find((it) => list.includes(it.key))?.key
  if (lunch && pick(lunch, CARNES) === pick(dinner, CARNES) && pick(lunch, ALMIDONES) === pick(dinner, ALMIDONES)) errores.push('Almuerzo y cena repiten proteína y carbohidrato')

  const nombres = routine.flatMap((d) => d.groups.flatMap((g) => g.exercises.map((e) => e.name)))
  if (molestia === 'hombro') for (const n of nombres) {
    if (/press (militar|de hombro)/i.test(n) || /press inclinado(?! en máquina)/i.test(n) || /press (banca|de pecho) con (barra|mancuernas)/i.test(n) || /fondos|press cerrado|press franc[eé]s/i.test(n)) errores.push(`Hombro: ejercicio no permitido (${n})`)
  }
  if (molestia === 'lumbar') for (const n of nombres) if (/peso muerto/i.test(n) || /sentadilla (con|frontal con) barra/i.test(n)) errores.push(`Lumbar: ejercicio no permitido (${n})`)

  return { ok: errores.length === 0, errores }
}
