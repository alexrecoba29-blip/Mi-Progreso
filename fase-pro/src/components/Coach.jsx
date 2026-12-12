import { buildCoachUrl } from '../lib/calc.js'

const PERKS = [
  ['🧮', 'Calculadora gratis para tus alumnos', 'Comparte el link: cada alumno recibe su plan de nutrición y rutina al instante.'],
  ['💼', 'Precios de distribuidor mayorista', 'Acceso directo a toda nuestra línea de suplementación, ergogenia y preparación avanzada a costo de distribuidor.'],
  ['🤝', 'Soporte directo', 'Asesoría técnica para estructurar protocolos y stacks de soporte según la fase de cada atleta.'],
]

export default function Coach({ onClose }) {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-ink-950/95 backdrop-blur rise" role="dialog" aria-modal="true">
      <div className="mx-auto max-w-xl px-5 pb-12 pt-6">
        <div className="mb-8 flex items-center justify-between">
          <span className="text-lg font-black tracking-tight">FASE <span className="text-volt">PRO</span> <span className="text-white/40">· Coaches</span></span>
          <button onClick={onClose} aria-label="Cerrar" className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white/70">✕</button>
        </div>
        <p className="text-sm font-bold uppercase tracking-wider text-volt">Para entrenadores y preparadores</p>
        <h1 className="mt-1 text-3xl font-black leading-tight tracking-tight">Trabaja con Fase Pro y haz crecer tu negocio.</h1>
        <p className="mt-3 text-white/60">Usa la herramienta con tus alumnos sin costo y accede a condiciones de distribuidor.</p>
        <div className="mt-6 space-y-3">
          {PERKS.map(([i, t, d]) => (
            <div key={t} className="card flex gap-4 p-4">
              <span className="text-2xl">{i}</span>
              <div><p className="font-bold">{t}</p><p className="text-sm text-white/55">{d}</p></div>
            </div>
          ))}
        </div>
        <a href={buildCoachUrl()} target="_blank" rel="noopener noreferrer"
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#25d366] px-5 py-4 text-center font-black text-ink-950 shadow-xl shadow-[#25d366]/25 transition active:scale-[.98]">
          💬 Quiero ser distribuidor Fase Pro
        </a>
        <button onClick={onClose} className="mt-3 w-full py-3 text-sm font-semibold text-white/40">Volver a la calculadora</button>
      </div>
    </div>
  )
}
