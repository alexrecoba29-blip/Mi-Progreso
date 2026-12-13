// Función serverless (Vercel): POST /api/generar-dieta
// Gemini 2.5 Flash diseña el menú; los macros se recalculan aquí con la tabla oficial y se validan antes de responder.
import { FOODS } from '../src/lib/foods.js'
import { normalizarMenu, validarMenuIA, ajustarMenu, numComidas, nombresComidas, CAPS_IA, TOL } from '../src/lib/menuIA.js'

const MODEL = 'gemini-2.5-flash'
const LIMITE = 6 // solicitudes por IP
const VENTANA = 60 * 60 * 1000 // 1 hora
const hits = new Map() // ip -> [timestamps]  (en memoria: se reinicia con cada instancia fría)

function limitado(ip) {
  const now = Date.now()
  const arr = (hits.get(ip) || []).filter((t) => now - t < VENTANA)
  if (arr.length >= LIMITE) { hits.set(ip, arr); return true }
  arr.push(now); hits.set(ip, arr)
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < VENTANA)) hits.delete(k)
  return false
}

const num = (v, lo, hi) => { const n = Number(v); return Number.isFinite(n) && n >= lo && n <= hi ? n : null }
export function validarEntrada(b) {
  const kcal = num(b?.kcal, 1000, 6000), proteina = num(b?.proteina, 30, 450), carbos = num(b?.carbos, 0, 900)
  const grasas = num(b?.grasas, 15, 300), pesoKg = num(b?.pesoKg, 30, 250)
  const objetivo = ['perder', 'mantener', 'ganar'].includes(b?.objetivo) ? b.objetivo : null
  if ([kcal, proteina, carbos, grasas, pesoKg].includes(null) || !objetivo) return null
  return { kcal: Math.round(kcal), protein: Math.round(proteina), carbs: Math.round(carbos), fat: Math.round(grasas), objetivo, pesoKg }
}

const ALIMENTOS = Object.entries(FOODS).map(([k, f]) => `- ${k}: ${f.label} — por ${f.unit === 'g' || f.unit === 'ml' ? '100 ' + f.unit : '1 ' + f.unit}: P ${f.P} g, C ${f.C} g, G ${f.G} g (cantidad en ${f.unit})`).join('\n')

export const SYSTEM = `Eres un preparador físico y nutricionista deportivo en Perú. Diseñas el menú de UN día que sea humano, apetecible y fisiológicamente lógico para un atleta peruano (pollo con arroz, pescado con papa o camote, avena, huevos, plátano de seda, palta).
Devuelves ÚNICAMENTE un JSON con esta forma: {"meals":[{"items":[{"key":"<clave>","qty":<número>}]}]} — las comidas en orden. Nada de texto fuera del JSON.

ALIMENTOS PERMITIDOS (usa solo estas claves y estos valores oficiales):
${ALIMENTOS}

NÚMERO Y ORDEN DE COMIDAS: 4 si kcal ≤ 2600 (Desayuno, Almuerzo, Pre-entreno, Cena); 5 si kcal > 2600 (Desayuno, Media mañana, Almuerzo, Pre-entreno, Cena); 6 si kcal > 3400 (Desayuno, Media mañana, Almuerzo, Pre-entreno, Cena, Colación nocturna).

REGLAS DE PESO Y PORCIONES
- Carnes, pollo, pescado, claras y avena SIEMPRE en crudo; arroz, papa y camote SIEMPRE cocidos (las claves ya lo indican).
- Cantidades en gramos múltiplos de 5 (huevo_entero en unidades enteras, whey en scoops enteros).
- Avena: máximo ${CAPS_IA.avenaB} g crudos en el desayuno. Si faltan carbohidratos, combina con platano_seda, pan_integral o manzana; nunca un tazón gigante de avena.
- Máximo ${CAPS_IA.starch} g de arroz/papa/camote cocido y ${CAPS_IA.meat} g de carne/pollo/pescado crudo por comida.

CONTROL DE GRASAS
- Máximo UNA fuente principal de grasa por comida (huevo_entero, palta, aceite_oliva o mantequilla_mani) y nunca más de ${CAPS_IA.fatMeal} g de grasa por toma.
- Si el desayuno lleva huevo_entero: PROHIBIDO palta, aceite o mantequilla_mani; completa la proteína con claras o whey.

PRE-ENTRENO: ligero y digestible; grasa < ${CAPS_IA.fatPre} g y carbohidratos IGUALES O MAYORES que los del desayuno. Usa whey o pollo_crudo + arroz_cocido, avena moderada, platano_seda o camote_cocido. Sin huevo entero ni palta.

VARIEDAD: almuerzo y cena NUNCA repiten proteína ni carbohidrato (ej. pollo + arroz al mediodía; res_cruda o pescado_crudo + papa o camote en la noche). Alterna también el desayuno y las colaciones.

PRECISIÓN: la suma de todas las comidas debe cuadrar dentro de ±${TOL.kcal} kcal y ±${TOL.p} g de proteína del objetivo (kcal = P×4 + C×4 + G×9). Calcula con los valores oficiales de la tabla y aproxima lo mejor posible; el servidor afinará unos gramos. Reparte los carbohidratos y las grasas de forma lógica; usa palta, aceite o mantequilla_mani para completar grasas donde las reglas lo permitan.`

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    meals: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          items: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: { key: { type: 'STRING', enum: Object.keys(FOODS) }, qty: { type: 'NUMBER' } },
              required: ['key', 'qty'],
              propertyOrdering: ['key', 'qty'],
            },
          },
        },
        required: ['items'],
      },
    },
  },
  required: ['meals'],
}

async function llamarGemini(prompt, timeoutMs) {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${process.env.GEMINI_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(timeoutMs),
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM }] },
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: RESPONSE_SCHEMA,
        temperature: 0.3,
        maxOutputTokens: 4096,
        thinkingConfig: { thinkingBudget: 0 },
      },
    }),
  })
  if (!r.ok) {
    const detalle = (await r.text().catch(() => '')).slice(0, 500)
    console.error(`[generar-dieta] Gemini respondió status ${r.status}: ${detalle}`)
    throw new Error(`Gemini ${r.status}`)
  }
  const j = await r.json()
  const text = j?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || ''
  return JSON.parse(text.replace(/^```(?:json)?|```$/g, '').trim())
}

const resumen = (menu) => menu.meals.map((m) => `${m.name}: ${m.items.map((i) => `${i.key} ${i.qty}`).join(', ')} → P ${m.p} C ${m.c} G ${m.f} (${m.kcal} kcal)`).join('\n') + `\nTOTAL: ${menu.total.kcal} kcal, P ${menu.total.p}, C ${menu.total.c}, G ${menu.total.f}`

export default async function handler(req, res) {
  console.log('[generar-dieta] request recibido')
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'Método no permitido' }) }
  if (!process.env.GEMINI_API_KEY) { console.error('[generar-dieta] falta GEMINI_API_KEY'); return res.status(503).json({ error: 'IA no configurada' }) }

  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'desconocida').split(',')[0].trim()
  if (limitado(ip)) { console.log('[generar-dieta] rate limit', ip); return res.status(429).json({ error: 'Demasiadas solicitudes. Intenta de nuevo en una hora.' }) }

  let body = req.body
  if (typeof body === 'string') { try { body = JSON.parse(body) } catch { body = null } }
  const nut = validarEntrada(body)
  if (!nut) { console.error('[generar-dieta] datos no válidos'); return res.status(400).json({ error: 'Datos no válidos' }) }

  const n = numComidas(nut.kcal)
  const base = `Objetivo del atleta: ${nut.objetivo === 'perder' ? 'perder grasa' : nut.objetivo === 'ganar' ? 'ganar masa muscular' : 'mantenimiento / recomposición'}. Peso: ${nut.pesoKg} kg.
MACROS OBJETIVO DEL DÍA: ${nut.kcal} kcal, proteína ${nut.protein} g, carbohidratos ${nut.carbs} g, grasas ${nut.fat} g.
Diseña ${n} comidas en este orden: ${nombresComidas(n).map((x) => x.split('· ')[1]).join(', ')}.`

  const t0 = Date.now()
  try {
    let prompt = base, menu, errores = []
    for (let intento = 0; intento < 2; intento++) {
      const restante = 22000 - (Date.now() - t0)
      if (restante < 5000) break
      try {
        menu = normalizarMenu(await llamarGemini(prompt, restante), nut)
        menu = ajustarMenu(menu, nut) // cuadra los macros moviendo unos gramos
        errores = validarMenuIA(menu, nut)
        if (errores.length) console.error('[generar-dieta] menú no válido tras ajuste:', errores.join(' | '))
      } catch (e) { console.error('[generar-dieta] error:', String(e?.message || e)); menu = null; errores = [String(e?.message || e)] }
      if (menu && !errores.length) console.log(`[generar-dieta] OK ${Date.now() - t0} ms, ${menu.total.kcal} kcal`); return res.status(200).json({ meals: menu.meals.map((m) => ({ items: m.items.map((i) => ({ key: i.key, qty: i.qty })) })), total: menu.total })
      prompt = `${base}\n\nTu intento anterior NO cumplió estas reglas:\n- ${errores.join('\n- ')}\n${menu ? `Resultado calculado con la tabla oficial:\n${resumen(menu)}\n` : ''}Corrige el menú completo y devuelve solo el JSON.`
    }
    console.error('[generar-dieta] sin menú válido:', errores.join(' | '))
    return res.status(422).json({ error: 'No se pudo generar un menú válido', detalle: errores })
  } catch (e) {
    console.error('[generar-dieta] fallo inesperado:', e)
    return res.status(502).json({ error: 'Error al generar el menú' })
  }
}
