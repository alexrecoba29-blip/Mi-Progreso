import { useState } from 'react'
import Form from './components/Form.jsx'
import Coach from './components/Coach.jsx'
import Results from './components/Results.jsx'
import { calcNutrition, calcTraining } from './lib/calc.js'
import { sendLead } from './lib/leads.js'

export default function App() {
  const [result, setResult] = useState(null)
  const [coach, setCoach] = useState(false)

  const handleSubmit = (form) => {
    sendLead(form)
    const data = {
      sexo: form.sexo, edad: +form.edad, peso: +form.peso, altura: +form.altura,
      grasa: form.grasa, dias: +form.dias, objetivo: form.objetivo, nivel: form.nivel,
    }
    setResult({ form: { ...form, dias: +form.dias }, nut: calcNutrition(data), plan: calcTraining(data) })
    window.scrollTo({ top: 0 })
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
        {result ? (
          <Results {...result} onReset={() => setResult(null)} />
        ) : (
          <Form onSubmit={handleSubmit} />
        )}
      </main>
      {coach && <Coach onClose={() => setCoach(false)} />}
    </div>
  )
}
