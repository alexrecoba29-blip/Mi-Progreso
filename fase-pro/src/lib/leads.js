import { GOALS, LEVELS, MOLESTIAS, LEADS_ENDPOINT } from './calc.js'

// Envía el lead a Google Sheets (Apps Script). No bloquea ni rompe la web si falla o no está configurado.
export function sendLead(form, endpoint = LEADS_ENDPOINT) {
  if (!endpoint) return Promise.resolve(false)
  const payload = {
    nombre: form.nombre.trim(),
    whatsapp: form.whatsapp.trim(),
    objetivo: GOALS[form.objetivo].label,
    nivel: LEVELS[form.nivel].label,
    molestia: MOLESTIAS[form.molestia || 'ninguna'],
  }
  // text/plain evita el preflight CORS; Apps Script lee el cuerpo con e.postData.contents
  return fetch(endpoint, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
    keepalive: true,
  }).then(() => true, () => false)
}
