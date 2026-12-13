import { useState } from 'react'
import Form from './components/Form.jsx'
import Coach from './components/Coach.jsx'
import Results from './components/Results.jsx'
import { calcNutrition, calcTraining } from './lib/calc.js'
import { sendLead } from './lib/leads.js'
import { pedirMenuIA } from './lib/dietaIA.js'

export default function App() {
  const [result, setResult] = useState(null)
  const [coach, setCoach] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (form) => {
    if (loading) return
    sendLead(form)
    const data = {
      sexo: form.sexo, edad: +form.edad, peso: +form.peso, altura: +form.altura,
      grasa: form.grasa, dias: +form.dias, objetivo: form.objetivo, nivel: form.nivel, molestia: form.molestia,
    }
    const nut = calcNutrition(data)
    setLoading(true)
    window.scrollTo({ top: 0 })
    // Menú con IA (25 s máx.). Si falla o tarda, Results usa el generador local.
    try {
      const menuIA = await pedirMenuIA(nut, form)
      setResult({ form: { ...form, dias: +form.dias }, nut, plan: calcTraining(data), menuIA })
    } finally {
      setLoading(false)
      window.scrollTo({ top: 0 })
    }
  }

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <div className="pointer-events-none absolute inset-0 overflow-hidden"><div className="absolute -top-40 left-1/2 h-96 w-[36rem] -translate-x-1/2 rounded-full bg-volt/10 blur-3xl" /></div>
      <header className="relative mx-auto flex max-w-xl items-center justify-between gap-3 px-5 pt-6">
        <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-volt text-sm font-black text-ink-950">F</div>
          <span className="text-lg font-black tracking-tight">FASE <span className="text-volt">PRO</span></span>
        </div>
        <button onClick={() => setCoach(true)} className="min-w-0 rounded-full border border-white/15 px-3 py-1.5 text-center text-[10.5px] font-semibold leading-tight text-white/60 transition hover:border-volt hover:text-volt">
          ¿Eres Coach? <span className="text-volt">Trabaja con Fase Pro</span>
        </button>
      </header>
      <main className="relative mx-auto max-w-xl px-5 pb-16 pt-6">
        {loading ? (
          <div className="card flex flex-col items-center gap-4 p-10 text-center" role="status" aria-live="polite">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/15 border-t-volt" />
            <p className="text-lg font-black">Diseñando tu alimentación con IA...</p>
            <p className="text-xs text-white/40">Esto toma unos segundos.</p>
          </div>
        ) : result ? (
          <Results {...result} onReset={() => setResult(null)} />
        ) : (
          <Form onSubmit={handleSubmit} />
        )}
      </main>
      {coach && <Coach onClose={() => setCoach(false)} />}
    </div>
  )
}
