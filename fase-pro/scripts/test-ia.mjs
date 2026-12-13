// Prueba del flujo IA sin red: handler (con fetch simulado) + validaciones + PDF de 3 páginas con el menú IA.
import { calcNutrition, calcTraining } from '../src/lib/calc.js'
import { buildRoutine } from '../src/lib/plan.js'
import { normalizarMenu, validarMenuIA, ajustarMenu } from '../src/lib/menuIA.js'
import { validarPlan } from '../src/lib/validate.js'
import { buildPlanPdf } from '../src/lib/pdf.js'
import handler from '../api/generar-dieta.js'

let fallos = 0
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) fallos++ }
const mkRes = () => { const r = { code: 200, headers: {}, setHeader(k, v) { r.headers[k] = v }, status(c) { r.code = c; return r }, json(b) { r.body = b; return r } }; return r }
const call = async (body, method = 'POST', ip = '1.1.1.1') => { const r = mkRes(); await handler({ method, body, headers: { 'x-forwarded-for': ip } }, r); return r }

const form = { sexo: 'hombre', edad: 30, peso: 80, altura: 178, dias: 4, objetivo: 'ganar', nivel: 'intermedio', molestia: 'hombro', nombre: 'Alex Test', whatsapp: '999' }
const nut = calcNutrition({ ...form, grasa: '' })
console.log('Macros:', nut.kcal, nut.protein, nut.carbs, nut.fat)

// Sin API key
delete process.env.GEMINI_API_KEY
ok((await call({})).code === 503, 'sin GEMINI_API_KEY -> 503')
process.env.GEMINI_API_KEY = 'x'
ok((await call({}, 'GET')).code === 405, 'GET -> 405')
ok((await call({ kcal: 'a' })).code === 400, 'entrada inválida -> 400')
ok((await call({ kcal: 2800, proteina: 176, carbos: 350, grasas: 80, objetivo: 'x', pesoKg: 80 })).code === 400, 'objetivo inválido -> 400')

// Menú "de Gemini" construido a mano (4 comidas ≤ 2600 kcal) para el perfil ligero
const nut4 = { kcal: 2300, protein: 170, carbs: 260, fat: 65 }
const crudo = { meals: [
  { items: [{ key: 'huevo_entero', qty: 2 }, { key: 'claras', qty: 100 }, { key: 'avena_cruda', qty: 40 }, { key: 'platano_seda', qty: 150 }] },
  { items: [{ key: 'pollo_crudo', qty: 200 }, { key: 'arroz_cocido', qty: 240 }, { key: 'palta', qty: 80 }] },
  { items: [{ key: 'whey', qty: 1 }, { key: 'arroz_cocido', qty: 250 }, { key: 'platano_seda', qty: 100 }] },
  { items: [{ key: 'res_cruda', qty: 230 }, { key: 'papa_cocida', qty: 250 }, { key: 'aceite_oliva', qty: 10 }] },
] }
const m = normalizarMenu(crudo, nut4)
console.log('Totales menú simulado:', m.total, 'errores:', validarMenuIA(m, nut4))
ok(Array.isArray(validarMenuIA(m, nut4)), 'validarMenuIA devuelve lista')
// Reglas negativas
const malo = normalizarMenu({ meals: [
  { items: [{ key: 'huevo_entero', qty: 3 }, { key: 'palta', qty: 50 }, { key: 'avena_cruda', qty: 90 }] },
  { items: [{ key: 'pollo_crudo', qty: 300 }, { key: 'arroz_cocido', qty: 300 }] },
  { items: [{ key: 'pollo_crudo', qty: 100 }, { key: 'arroz_cocido', qty: 50 }] },
  { items: [{ key: 'pollo_crudo', qty: 200 }, { key: 'arroz_cocido', qty: 200 }] },
] }, nut4)
const e = validarMenuIA(malo, nut4).join(' | ')
ok(/avena/.test(e) && /fuente principal/.test(e) && /pollo|carne/i.test(e) && /repiten/.test(e), 'detecta avena>55, 2 fuentes de grasa, carne>230, repetición')
let lanzo = false; try { normalizarMenu({ meals: [] }, nut4) } catch { lanzo = true }
ok(lanzo, 'estructura inválida lanza error')

// Ajuste automático: un menú desviado (2091 kcal vs 2300) se corrige moviendo gramos, sin pasar de 55 g de avena ni 20 g de grasa por comida
const desviado = normalizarMenu({ meals: [
  { items: [{ key: 'huevo_entero', qty: 2 }, { key: 'claras', qty: 150 }, { key: 'avena_cruda', qty: 50 }, { key: 'platano_seda', qty: 100 }] },
  { items: [{ key: 'pollo_crudo', qty: 200 }, { key: 'arroz_cocido', qty: 240 }, { key: 'palta', qty: 60 }] },
  { items: [{ key: 'whey', qty: 1 }, { key: 'arroz_cocido', qty: 150 }, { key: 'platano_seda', qty: 100 }] },
  { items: [{ key: 'res_cruda', qty: 200 }, { key: 'papa_cocida', qty: 250 }, { key: 'aceite_oliva', qty: 10 }] },
] }, nut4)
ok(validarMenuIA(desviado, nut4).length > 0, 'menú desviado no cuadra antes del ajuste')
const aj = ajustarMenu(desviado, nut4)
console.log('Ajustado:', aj.total, validarMenuIA(aj, nut4))
ok(validarMenuIA(aj, nut4).length === 0, 'ajustarMenu cuadra macros y respeta topes')
ok(Math.abs(aj.total.kcal - nut4.kcal) <= 15, 'kcal casi exactas tras ajuste')

// Handler con Gemini simulado devolviendo el menú de prueba (ajustado para cuadrar) y verificando la config enviada
let enviado
const realFetch = globalThis.fetch
globalThis.fetch = async (url, init) => {
  enviado = { url: String(url), body: JSON.parse(init.body) }
  return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(crudo) }] } }] }) }
}
const r1 = await call({ kcal: nut4.kcal, proteina: nut4.protein, carbos: nut4.carbs, grasas: nut4.fat, objetivo: 'mantener', pesoKg: 75 }, 'POST', '2.2.2.2')
ok(enviado.url.includes('gemini-2.5-flash:generateContent?key=x'), 'URL de Gemini correcta')
const gc = enviado.body.generationConfig
ok(gc.responseMimeType === 'application/json' && gc.temperature === 0.3 && gc.thinkingConfig.thinkingBudget === 0, 'generationConfig correcto')
ok(/Perú/.test(enviado.body.systemInstruction.parts[0].text), 'systemInstruction enviado')
ok(r1.code === 200 && r1.body.meals.length === 4, `handler responde ${r1.code}`)

// Rate limit: 6 por hora y por IP
let last
for (let i = 0; i < 7; i++) last = await call({ kcal: 1, proteina: 1, carbos: 1, grasas: 1, objetivo: 'ganar', pesoKg: 1 }, 'POST', '9.9.9.9')
ok(last.code === 429, 'séptima solicitud de la misma IP -> 429')
globalThis.fetch = realFetch

// PDF de 3 páginas con un menú de la IA (se construye uno que valide) — se usa el simulado ajustado si pasa; si no, se omite
const routine = buildRoutine(calcTraining({ ...form, grasa: '' }), form.molestia, form.objetivo)
ok(!validarMenuIA(m, nut4).length, 'menú simulado cuadra ±30 kcal / ±5 g')
if (!validarMenuIA(m, nut4).length) {
  ok(validarPlan({ menu: m, routine, molestia: form.molestia }).ok, 'validarPlan acepta el menú IA')
  const { doc } = buildPlanPdf({ form, nut: nut4, routine, menu: m })
  ok(doc.getNumberOfPages() <= 3, `PDF con menú IA: ${doc.getNumberOfPages()} páginas`)
} else console.log('(menú simulado no cuadra ±30/±5: ajustar para probar PDF)')
process.exit(fallos ? 1 : 0)
