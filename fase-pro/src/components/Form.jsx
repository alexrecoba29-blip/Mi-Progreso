import { useState } from 'react'
import { GOALS, LEVELS, MOLESTIAS } from '../lib/calc.js'

const initial = {
  nombre: '', whatsapp: '', sexo: 'hombre', edad: '', peso: '', altura: '',
  grasa: '', nivel: 'principiante', dias: 4, objetivo: 'perder', molestia: 'ninguna',
}

const BF_GUIDE = {
  hombre: [
    ['8–10%', 'Abdominales muy marcados, venas visibles', 9],
    ['12–15%', 'Abdominales visibles, atlético', 13],
    ['16–20%', 'Algo de definición, sin abdominales marcados', 18],
    ['21–25%', 'Abdomen suave, poca definición', 23],
    ['26%+', 'Grasa abdominal evidente', 28],
  ],
  mujer: [
    ['16–19%', 'Muy definida, abdomen marcado', 18],
    ['20–24%', 'Atlética, cintura definida', 22],
    ['25–29%', 'Curvas suaves, poca definición', 27],
    ['30–34%', 'Grasa visible en cadera y abdomen', 32],
    ['35%+', 'Grasa abdominal evidente', 37],
  ],
}

function Seg({ options, value, onChange, cols }) {
  return (
    <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${cols || options.length}, minmax(0,1fr))` }}>
      {options.map(([v, label]) => (
        <button
          type="button" key={v} onClick={() => onChange(v)}
          className={`rounded-xl border px-1.5 py-3 text-[13px] font-bold transition active:scale-95 min-[400px]:px-3 min-[400px]:text-sm ${
            value === v ? 'border-volt bg-volt text-ink-950' : 'border-white/10 bg-ink-900 text-white/70 hover:border-white/30'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

function Field({ label, error, children }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-flame">{error}</p>}
    </div>
  )
}

export default function Form({ onSubmit }) {
  const [step, setStep] = useState(1)
  const [f, setF] = useState(initial)
  const [errors, setErrors] = useState({})
  const [showGuide, setShowGuide] = useState(false)
  const set = (k) => (v) => setF((p) => ({ ...p, [k]: v }))
  const inp = (k) => ({ value: f[k], onChange: (e) => set(k)(e.target.value) })

  const validate1 = () => {
    const e = {}
    if (f.nombre.trim().length < 2) e.nombre = 'Escribe tu nombre'
    if (f.whatsapp.replace(/\D/g, '').length < 7) e.whatsapp = 'Número no válido'
    if (!(f.edad >= 14 && f.edad <= 80)) e.edad = '14–80'
    if (!(f.peso >= 35 && f.peso <= 250)) e.peso = '35–250 kg'
    if (!(f.altura >= 130 && f.altura <= 230)) e.altura = '130–230 cm'
    setErrors(e)
    return !Object.keys(e).length
  }
  const validate2 = () => {
    const e = {}
    if (f.grasa !== '' && !(f.grasa >= 3 && f.grasa <= 60)) e.grasa = 'Entre 3 y 60'
    setErrors(e)
    return !Object.keys(e).length
  }

  const next = () => validate1() && setStep(2)
  const submit = (ev) => {
    ev.preventDefault()
    if (step === 1) return next()
    if (validate2()) onSubmit(f)
  }

  return (
    <form onSubmit={submit} className="rise" noValidate>
      <div className="mb-6">
        <div className="mb-2 flex items-end justify-between">
          <h1 className="text-3xl font-black leading-tight tracking-tight">
            {step === 1 ? <>Tus datos<span className="text-volt">.</span></> : <>Tu contexto<span className="text-volt">.</span></>}
          </h1>
          <span className="text-xs font-bold uppercase tracking-wider text-white/40">Paso {step}/2</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-volt transition-all duration-500" style={{ width: step === 1 ? '50%' : '100%' }} />
        </div>
      </div>

      {step === 1 && (
        <div className="card space-y-4 p-5" onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); next() } }}>
          <Field label="Nombre" error={errors.nombre}>
            <input className="field" placeholder="Tu nombre" autoComplete="given-name" {...inp('nombre')} />
          </Field>
          <Field label="Tu WhatsApp" error={errors.whatsapp}>
            <input className="field" type="tel" inputMode="tel" placeholder="+51 999 999 999" autoComplete="tel" {...inp('whatsapp')} />
          </Field>
          <Field label="Sexo">
            <Seg options={[['hombre', 'Hombre'], ['mujer', 'Mujer']]} value={f.sexo} onChange={set('sexo')} />
          </Field>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Edad" error={errors.edad}>
              <input className="field" type="number" inputMode="numeric" placeholder="30" {...inp('edad')} />
            </Field>
            <Field label="Peso kg" error={errors.peso}>
              <input className="field" type="number" inputMode="decimal" placeholder="75" {...inp('peso')} />
            </Field>
            <Field label="Altura cm" error={errors.altura}>
              <input className="field" type="number" inputMode="numeric" placeholder="175" {...inp('altura')} />
            </Field>
          </div>
          <button type="button" onClick={next} className="mt-2 w-full rounded-xl bg-volt py-4 text-base font-black uppercase tracking-wide text-ink-950 shadow-lg shadow-volt/20 transition active:scale-[.98]">
            Siguiente →
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="card space-y-5 p-5">
          <Field label="% de grasa estimado (opcional)" error={errors.grasa}>
            <div className="flex gap-2">
              <input className="field" type="number" inputMode="decimal" placeholder="Ej: 18" {...inp('grasa')} />
              <button type="button" onClick={() => setShowGuide((s) => !s)} className="shrink-0 rounded-xl border border-white/10 px-4 text-sm font-bold text-ice">
                {showGuide ? 'Cerrar' : 'Guía'}
              </button>
            </div>
            {showGuide && (
              <div className="mt-2 divide-y divide-white/5 overflow-hidden rounded-xl border border-white/10 bg-ink-900">
                {BF_GUIDE[f.sexo].map(([r, d, v]) => (
                  <button type="button" key={r} onClick={() => { set('grasa')(String(v)); setShowGuide(false) }}
                    className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left active:bg-white/5">
                    <span className="text-sm font-black text-volt">{r}</span>
                    <span className="text-xs text-white/60">{d}</span>
                  </button>
                ))}
              </div>
            )}
            <p className="mt-1 text-[11px] text-white/35">Si lo indicas, el cálculo es más preciso (Katch-McArdle).</p>
          </Field>

          <Field label="Nivel de experiencia">
            <Seg options={[['principiante', 'Principiante'], ['intermedio', 'Intermedio'], ['avanzado', 'Avanzado']]} value={f.nivel} onChange={set('nivel')} />
            <button type="button" onClick={() => set('nivel')('rendimiento')}
              className={`mt-2 flex w-full items-center justify-between rounded-xl border px-4 py-3.5 text-left transition active:scale-[.98] ${
                f.nivel === 'rendimiento' ? 'border-flame bg-flame/10' : 'border-white/10 bg-ink-900'
              }`}>
              <span className="font-bold">Avanzado / Alto Rendimiento</span>
              <span className={`text-xs font-bold ${f.nivel === 'rendimiento' ? 'text-flame' : 'text-white/40'}`}>2.6 g/kg</span>
            </button>
          </Field>

          <Field label="Días para entrenar">
            <Seg options={[3, 4, 5, 6].map((d) => [d, `${d}`])} value={f.dias} onChange={(v) => set('dias')(v)} />
          </Field>

          <Field label="¿Molestia articular actual? (opcional)">
            <Seg cols={2} options={Object.entries(MOLESTIAS)} value={f.molestia} onChange={set('molestia')} />
          </Field>

          <Field label="Objetivo">
            <div className="grid gap-2">
              {Object.entries(GOALS).map(([k, g]) => (
                <button type="button" key={k} onClick={() => set('objetivo')(k)}
                  className={`flex items-center justify-between rounded-xl border px-4 py-3.5 text-left transition active:scale-[.98] ${
                    f.objetivo === k ? 'border-volt bg-volt/10' : 'border-white/10 bg-ink-900'
                  }`}>
                  <span className="font-bold">{g.label}</span>
                  <span className={`text-xs font-bold ${f.objetivo === k ? 'text-volt' : 'text-white/40'}`}>{g.tag}</span>
                </button>
              ))}
            </div>
          </Field>

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={() => setStep(1)} className="rounded-xl border border-white/10 px-5 py-4 font-bold text-white/70">←</button>
            <button type="submit" className="flex-1 rounded-xl bg-volt py-4 text-base font-black uppercase tracking-wide text-ink-950 shadow-lg shadow-volt/20 transition active:scale-[.98]">
              Calcular mi plan ⚡
            </button>
          </div>
          <p className="text-center text-[11px] text-white/35">Al calcular aceptas que Fase Pro te contacte por WhatsApp.</p>
        </div>
      )}
    </form>
  )
}
