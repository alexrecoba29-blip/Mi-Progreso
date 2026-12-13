import { jsPDF } from 'jspdf'
import { GOALS, LEVELS, MOLESTIAS, WHATSAPP_NUMBER } from './calc.js'
import { EXCHANGES } from './plan.js'
import { validarPlan } from './validate.js'

const LIME = [120, 170, 0]
const DARK = [20, 24, 32]
const GREY = [110, 115, 125]

// Texto seguro para las fuentes estándar del PDF: guiones simples y sin caracteres fuera de Latin-1 (emojis, etc.)
const clean = (t) => String(t).replace(/[–—]/g, '-').replace(/[^\u0000-\u00FF]/g, '')

// Niveles de densidad vertical: se usa el más holgado con el que todo cabe en 3 páginas.
const DENSITY = [
  { row: 6, gh: 5.2, dgap: 2, fs: 9.5, lh: 4.3, pad: 3.2 },
  { row: 5.5, gh: 4.8, dgap: 1.6, fs: 9.2, lh: 4.1, pad: 2.9 },
  { row: 5.1, gh: 4.5, dgap: 1.3, fs: 8.9, lh: 3.9, pad: 2.6 },
  { row: 4.7, gh: 4.2, dgap: 1, fs: 8.6, lh: 3.7, pad: 2.3 },
  { row: 4.4, gh: 3.9, dgap: 0.8, fs: 8.3, lh: 3.5, pad: 2 },
  { row: 4.1, gh: 3.7, dgap: 0.6, fs: 8, lh: 3.3, pad: 1.7 },
  { row: 3.9, gh: 3.5, dgap: 0.4, fs: 7.8, lh: 3.15, pad: 1.5 },
]

function makePdf({ form, nut, routine, menu }, T) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const W = 210, M = 16, CW = W - M * 2
  let y = M

  const space = (h) => { if (y + h > 285) { doc.addPage(); y = M } }
  const text = (t, x, size = 10, style = 'normal', color = DARK) => {
    doc.setFont('helvetica', style); doc.setFontSize(size); doc.setTextColor(...color); doc.text(clean(t), x, y)
  }
  const h2 = (t) => {
    space(14); y += 4
    doc.setFillColor(...LIME); doc.rect(M, y - 4.5, 2, 6, 'F')
    text(t.toUpperCase(), M + 4.5, 12, 'bold'); y += 7
  }
  const row = (cols, widths, opt = {}) => {
    space(T.row + 0.2)
    if (opt.fill) { doc.setFillColor(...opt.fill); doc.rect(M, y - 4.2, CW, T.row, 'F') }
    let x = M + 1.5
    cols.forEach((c, i) => { text(c, x, opt.size || T.fs, opt.bold ? 'bold' : 'normal', opt.color || DARK); x += widths[i] })
    y += T.row
  }

  // Encabezado
  doc.setFillColor(...DARK); doc.rect(0, 0, W, 34, 'F')
  y = 15; doc.setFont('helvetica', 'bold'); doc.setFontSize(22); doc.setTextColor(255, 255, 255); doc.text('FASE', M, y)
  doc.setTextColor(198, 255, 61); doc.text('PRO', M + 25, y)
  y = 24; text('Plan de nutricion y entrenamiento', M, 11, 'normal', [210, 210, 210])
  y = 46
  const who = clean(form.nombre.trim()).replace(/\s+/g, ' ').slice(0, 36) || 'Atleta'
  text(`Plan de ${who}`, M, 16, 'bold'); y += 6.5
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5)
  doc.splitTextToSize(`Objetivo: ${GOALS[form.objetivo].label}  |  Nivel: ${LEVELS[form.nivel].label}  |  ${form.dias} dias/semana`, CW).forEach((ln) => { text(ln, M, 9.5, 'normal', GREY); y += 4.5 })
  y -= 1.5

  // Nutrición
  h2('Nutricion diaria')
  const bw = CW / 4
  ;[['CALORIAS', `${nut.kcal}`, 'kcal'], ['PROTEINA', `${nut.protein}`, 'g'], ['CARBOHIDRATOS', `${nut.carbs}`, 'g'], ['GRASAS', `${nut.fat}`, 'g']].forEach(([l, v, u], i) => {
    const x = M + i * bw
    doc.setDrawColor(215, 218, 225); doc.roundedRect(x + 0.5, y, bw - 2, 20, 2, 2)
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(...GREY); doc.text(l, x + 4, y + 6)
    doc.setFont('helvetica', 'bold'); doc.setFontSize(17); doc.setTextColor(...DARK); doc.text(v, x + 4, y + 15)
    const vw = doc.getTextWidth(v); doc.setFontSize(9); doc.setTextColor(...GREY); doc.text(u, x + 4 + vw + 1.5, y + 15)
  })
  y += 25
  text(`Calculo: ${nut.method} | Mantenimiento aprox. ${nut.tdee} kcal | Proteina ${nut.pPerKg} g/kg | Grasas ${nut.fatPct}% de las kcal`, M, 8.5, 'normal', GREY); y += 4

  // Menú
  h2(`Menu ejemplo (${menu.meals.length} comidas)`)
  menu.meals.forEach((m) => {
    space(12 + m.items.length * 6)
    row([m.name, `${m.kcal} kcal`, `Proteina ${m.p}g | Carbos ${m.c}g | Grasas ${m.f}g`], [66, 24, 88], { bold: true, fill: [238, 241, 246] })
    m.items.forEach((it) => row([`   ${it.name}`, it.label], [66, 40]))
    y += 1.5
  })
  row(['Total del dia', `${menu.total.kcal} kcal`, `Proteina ${menu.total.p}g | Carbos ${menu.total.c}g | Grasas ${menu.total.f}g`], [66, 24, 88], { bold: true, color: LIME })
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8)
  doc.splitTextToSize('Valores nutricionales basados en USDA FoodData Central / Tabla Peruana (INS). Carnes y avena se pesan en crudo; arroz, papa y camote cocidos.', CW).forEach((ln) => { text(ln, M, 8, 'normal', GREY); y += 3.5 })
  text('Si reemplazas arroz cocido por papa o camote cocido, aumenta un 25% el peso para mantener los mismos carbohidratos.', M, 8, 'normal', GREY); y += 3.5
  if (menu.gap) { text(`Por los topes de porcion y grasa por comida, este menu queda ~${menu.gap.kcal} kcal bajo tu objetivo: completa con arroz o avena extra en el dia.`, M, 8, 'normal', [170, 110, 0]); y += 3.5 }
  y += 0.5

  // Tabla de intercambios: 2 columnas con bordes sutiles
  const C1 = 62, C2 = CW - C1, LH = T.lh
  const BUL = 4
  const cellsOf = (e) => ({
    a: doc.splitTextToSize(e.base, C1 - 5),
    b: e.options.flatMap((o) => doc.splitTextToSize(o, C2 - 5 - BUL).map((t, i) => ({ t, bullet: i === 0 }))),
  })
  const tableH = 9 + EXCHANGES.reduce((t, e) => { const c = cellsOf(e); return t + Math.max(c.a.length, c.b.length) * LH + T.pad }, 0)
  space(tableH + 8); y += 3
  text('Tabla de Intercambios (para variar sin cambiar tus macros)', M, 10.5, 'bold'); y += 3
  doc.setDrawColor(205, 210, 220); doc.setLineWidth(0.25)
  const drawRow = (a, b, opt = {}) => {
    const n = Math.max(a.length, b.length), h = n * LH + T.pad
    space(h + 1)
    if (opt.fill) { doc.setFillColor(...opt.fill); doc.rect(M, y, CW, h, 'FD') } else doc.rect(M, y, CW, h)
    doc.line(M + C1, y, M + C1, y + h)
    let ty = y + T.pad + 1.4
    const put = (lines, x, style, color) => lines.forEach((ln, k) => {
      doc.setFont('helvetica', style); doc.setFontSize(opt.size || T.fs - 0.7); doc.setTextColor(...color); doc.text(clean(ln), x, ty + k * LH)
    })
    put(a, M + 2.5, opt.fa || 'bold', opt.ca || DARK)
    if (typeof b[0] === 'string') put(b, M + C1 + 2.5, opt.fb || 'normal', opt.cb || DARK)
    else b.forEach((it, k) => {
      doc.setFont('helvetica', 'normal'); doc.setFontSize(T.fs - 0.7); doc.setTextColor(...DARK)
      if (it.bullet) { doc.setTextColor(...LIME); doc.text('\u2022', M + C1 + 2.5, ty + k * LH); doc.setTextColor(...DARK) }
      doc.text(clean(it.t), M + C1 + 2.5 + BUL, ty + k * LH)
    })
    y += h
  }
  drawRow(['Alimento base'], ['Equivalencias'], { fill: [238, 241, 246], fa: 'bold', fb: 'bold', size: 8.5, ca: GREY, cb: GREY })
  EXCHANGES.forEach((e) => { const c = cellsOf(e); drawRow(c.a, c.b) })
  y += 5

  // Rutina
  space(45)
  h2('Rutina semanal')
  if (form.molestia && form.molestia !== 'ninguna') { text(`Rutina adaptada por molestia: ${MOLESTIAS[form.molestia]}. Volumen reducido en los grupos afectados para proteger la articulacion.`, M, 8.5, 'bold', [170, 110, 0]); y += 5 }
  routine.forEach((d, i) => {
    space(18); y += T.dgap
    doc.setFillColor(...DARK); doc.rect(M, y - 4.5, CW, 6.5, 'F')
    text(`DIA ${i + 1} - ${d.name.toUpperCase()}`, M + 2, 10, 'bold', [198, 255, 61]); y += 6.5
    row(['Ejercicio', 'Series x Reps', 'Descanso'], [96, 38, 40], { bold: true, size: 8.5, color: GREY })
    d.groups.forEach((g) => {
      space(14)
      text(g.name, M + 1.5, T.fs, 'bold', LIME); y += T.gh
      g.exercises.forEach((e) => row([`   ${e.name}`, `${e.sets} x ${e.reps}`, e.rest], [96, 38, 40]))
    })
    y += T.dgap
  })
  space(18)
  text('Lleva cada serie a 1-3 repeticiones del fallo (RIR segun nivel). Sube peso o repeticiones cuando completes el rango alto.', M, 8, 'normal', GREY); y += 5
  text('Calentamiento: 2 series ligeras de aproximacion antes del primer ejercicio de cada grupo.', M, 8, 'normal', GREY); y += 5

  // Directrices de ejecución y control
  const kg = Number(form.peso)
  const water = `${((kg * 35) / 1000).toFixed(1)} a ${((kg * 45) / 1000).toFixed(1)} litros`
  const cardio = form.objetivo === 'perder'
    ? 'En perdida de grasa anade 3 sesiones de 25-30 min de cardio suave post-entreno.'
    : 'Haz 2 sesiones de 15-20 min de cardio suave para cuidar la sensibilidad a la insulina.'
  const peri = `${Math.round(nut.carbs * 0.4)}-${Math.round(nut.carbs * 0.5)} g`
  const rules = [
    ['Hidratacion y Sodio', `Bebe entre 35 y 45 ml de agua por kg de peso al dia (${water} en tu caso) y manten un aporte estable de sodio en tus comidas para sostener el rendimiento y el bombeo muscular.`],
    ['Actividad y Cardio', `Manten 8,000 a 10,000 pasos diarios. ${cardio}`],
    ['Nutricion Peri-entreno', `Concentra entre el 40% y 50% de tus carbohidratos diarios (${peri}) alrededor de tu sesion de entrenamiento.`],
    ['Regla de Ajuste (14 dias)', 'Si tras 2 semanas tu peso o medidas no avanzan segun tu objetivo, recalcula tus datos en Fase Pro o escribenos para ajustar tu protocolo.'],
  ].map(([t, d]) => { doc.setFont('helvetica', 'normal'); doc.setFontSize(8.8); return [t, doc.splitTextToSize(d, CW - 14)] })
  const rh = 11 + rules.reduce((a, [, ls]) => a + 4.2 + ls.length * 3.9 + 1.1, 0)
  space(rh + 1)
  doc.setFillColor(244, 246, 250); doc.setDrawColor(205, 210, 220); doc.roundedRect(M, y, CW, rh, 2.5, 2.5, 'FD')
  doc.setFillColor(...DARK); doc.rect(M, y + 4, 1.6, 7, 'F')
  y += 8; text('Directrices de Ejecucion y Control', M + 6, 11.5, 'bold'); y += 5.5
  rules.forEach(([t, ls]) => {
    text(t, M + 6, 9, 'bold', LIME); y += 4.2
    ls.forEach((ln) => { text(ln, M + 6, 8.8, 'normal', DARK); y += 3.9 })
    y += 1.1
  })
  y += 5

  // Recuadro de suplementación
  space(46)
  const bh = 40
  doc.setFillColor(246, 249, 238); doc.setDrawColor(190, 215, 120); doc.roundedRect(M, y, CW, bh, 2.5, 2.5, 'FD')
  doc.setFillColor(...LIME); doc.rect(M, y + 4, 1.6, 7, 'F')
  y += 9; text('Optimizacion y Suplementacion Fase Pro', M + 6, 11.5, 'bold'); y += 6
  ;[
    'Proteina aislada / suero: facilita completar tus tomas diarias de proteina, sobre todo en dias de poco tiempo.',
    'Creatina monohidratada: apoyo probado para fuerza, rendimiento y recuperacion entre sesiones.',
    'Protocolos pre-entreno / ergogenicos personalizados segun tu fase, tu horario y tu tolerancia.',
  ].forEach((t) => {
    const lines = doc.splitTextToSize(t, CW - 14)
    doc.setFillColor(...LIME); doc.circle(M + 7, y - 1, 0.8, 'F')
    lines.forEach((l) => { text(l, M + 10, 8.8, 'normal', DARK); y += 4.2 })
  })
  y += 1.5
  text('Armamos tu stack personalizado por WhatsApp: ', M + 6, 9, 'bold', DARK)
  const tw = doc.getTextWidth('Armamos tu stack personalizado por WhatsApp: ')
  doc.setTextColor(...LIME); doc.setFont('helvetica', 'bold')
  doc.textWithLink(`+${WHATSAPP_NUMBER.replace(/^(\d{2})(\d{3})(\d{3})(\d{3})$/, '$1 $2 $3 $4')}`, M + 6 + tw, y, { url: `https://wa.me/${WHATSAPP_NUMBER}` })
  y += 8

  const pages = doc.getNumberOfPages()
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p); doc.setFontSize(7.5); doc.setTextColor(...GREY)
    doc.text(`Fase Pro  -  Pagina ${p}/${pages}`, W / 2, 292, { align: 'center' })
  }
  const safe = clean(form.nombre.trim().split(/\s+/)[0] || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 20)
  const filename = `Plan-FasePro-${safe || 'Atleta'}.pdf`
  return { filename, blob: doc.output('blob'), doc, endY: y }
}

// Prueba cada densidad hasta que todo (incluido el recuadro de suplementación y WhatsApp) cierre en 3 páginas.
export function buildPlanPdf(args) {
  const check = validarPlan({ menu: args.menu, routine: args.routine, molestia: args.form.molestia })
  if (!check.ok) throw new Error('Plan no valido: ' + check.errores.join('; '))
  let res
  for (const T of DENSITY) {
    res = makePdf(args, T)
    if (res.doc.getNumberOfPages() <= 3) break
  }
  return res
}

// Descarga: usa la capacidad `downloads` si la página corre dentro del visor de artefactos; si no, descarga normal.
export async function downloadPlanPdf(args) {
  const { filename, blob, doc } = buildPlanPdf(args)
  try {
    const d = window.claude?.use ? await window.claude.use('downloads') : null
    if (d) {
      try { await d.save({ filename, data: blob }) }
      catch { await d.save({ filename, data: new Uint8Array(await blob.arrayBuffer()) }) }
      return
    }
  } catch (e) { console.warn(e) }
  doc.save(filename)
}
