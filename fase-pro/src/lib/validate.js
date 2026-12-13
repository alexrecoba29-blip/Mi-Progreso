// Validador automático: se ejecuta antes de mostrar resultados o generar el PDF.
// Devuelve { ok, errores } — ok solo si no hay ninguna advertencia.

const CARNES = ['Pechuga de pollo', 'Carne magra de res', 'Pescado blanco']
const ALMIDONES = ['Arroz blanco', 'Papa', 'Camote']
const starts = (n, list) => list.some((x) => n.startsWith(x))

export function validarPlan({ menu, routine, molestia = 'ninguna' }) {
  const errores = []

  for (const m of menu.meals) {
    if (m.raw.f > 20 + 1e-6) errores.push(`${m.name}: ${m.raw.f.toFixed(1)} g de grasa (máx. 20 g por comida)`)
    for (const it of m.items) {
      if (starts(it.name, CARNES) && it.qty > 240) errores.push(`${m.name}: ${it.qty} g de ${it.name} (máx. 240 g)`)
    }
    const almidon = m.items.filter((it) => starts(it.name, ALMIDONES)).reduce((a, it) => a + it.qty, 0)
    if (almidon > 260) errores.push(`${m.name}: ${almidon} g de arroz/papa/camote (máx. 260 g)`)
    if (m.items.some((it) => it.name.startsWith('Huevo entero')) && m.items.some((it) => it.name.startsWith('Palta') || it.name.startsWith('Aceite') || it.name.startsWith('Mantequilla'))) {
      errores.push(`${m.name}: grasa extra junto a huevos enteros`)
    }
    if (/Pre-entreno/.test(m.name)) {
      for (const it of m.items) {
        if (it.name.startsWith('Camote') && it.qty > 150) errores.push(`${m.name}: ${it.qty} g de camote (máx. 150 g)`)
        if (it.name.startsWith('Avena') && it.qty > 65) errores.push(`${m.name}: ${it.qty} g de avena (máx. 65 g)`)
        if (it.name.startsWith('Huevo')) errores.push(`${m.name}: huevo entero en el pre-entreno`)
      }
    }
    for (const it of m.items) if (!Number.isFinite(it.qty) || it.qty % 5 !== 0 && !it.label.includes('unidad') && !it.label.includes('scoop')) errores.push(`${m.name}: cantidad no válida (${it.label})`)
  }

  const nombres = routine.flatMap((d) => d.groups.flatMap((g) => g.exercises.map((e) => e.name)))
  if (molestia === 'hombro') for (const n of nombres) if (/press (militar|de hombro)/i.test(n)) errores.push(`Hombro: press vertical en la rutina (${n})`)
  if (molestia === 'lumbar') for (const n of nombres) if (/peso muerto/i.test(n) || /sentadilla (con|frontal con) barra/i.test(n)) errores.push(`Lumbar: ejercicio no permitido (${n})`)

  return { ok: errores.length === 0, errores }
}
