import { normalizarMenu, validarMenuIA } from './menuIA.js'
import { validarPlan } from './validate.js'

// Ruta absoluta: no depende del `base` ('./') de Vite
export const API_URL = '/api/generar-dieta'
export const TIMEOUT_IA_MS = 25000

// Pide el menú a /api/generar-dieta. Devuelve el menú validado o null (timeout, error de red, respuesta inválida).
// El llamador usa entonces el generador local: el usuario nunca ve una pantalla rota.
export async function pedirMenuIA(nut, form, { timeout = TIMEOUT_IA_MS, endpoint = API_URL } = {}) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), timeout)
  try {
    const r = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: ctrl.signal,
      body: JSON.stringify({ kcal: nut.kcal, proteina: nut.protein, carbos: nut.carbs, grasas: nut.fat, objetivo: form.objetivo, pesoKg: +form.peso }),
    })
    if (!r.ok) return null
    const menu = normalizarMenu(await r.json(), nut)
    if (validarMenuIA(menu, nut).length) return null
    if (!validarPlan({ menu, routine: [], molestia: form.molestia }).ok) return null
    return menu
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}
