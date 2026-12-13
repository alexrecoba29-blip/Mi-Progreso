import { useMemo } from 'react'
import { GOALS, LEVELS, MOLESTIAS, REP_RANGES, buildWhatsAppUrl, isPerformance } from '../lib/calc.js'
import { buildRoutine, buildMeals, EXCHANGES } from '../lib/plan.js'
import { downloadPlanPdf } from '../lib/pdf.js'
import { validarPlan } from '../lib/validate.js'

function Macro({ label, value, unit, color, pct }) {
  return (
    <div className="card relative overflow-hidden p-4">
      <div className="absolute inset-x-0 bottom-0 h-1" style={{ background: color, opacity: 0.8 }} />
      <p className="text-[11px] font-bold uppercase tracking-wider text-white/50">{label}</p>
      <p className="mt-1 text-3xl font-black leading-none" style={{ color }}>
        {value}<span className="ml-0.5 text-sm font-bold text-white/50">{unit}</span>
      </p>
      <p className="mt-1.5 text-xs text-white/40">{pct}% de las kcal</p>
    </div>
  )
}

export default function Results({ form, nut, plan, menuIA, onReset }) {
  const goal = GOALS[form.objetivo]
  const pct = (g, k) => Math.round((g * k * 100) / nut.kcal)
  const url = buildWhatsAppUrl(form, nut)
  const first = form.nombre.trim().split(' ')[0]
  const routine = useMemo(() => buildRoutine(plan, form.molestia, form.objetivo), [plan, form.molestia, form.objetivo])
  const menu = useMemo(() => menuIA || buildMeals(nut, form.objetivo), [menuIA, nut, form.objetivo])
  const check = useMemo(() => validarPlan({ menu, routine, molestia: form.molestia }), [menu, routine, form.molestia])

  // Bloqueo: si el plan no pasa la validación no se muestran resultados ni PDF
  if (!check.ok) {
    return (
      <div className="card space-y-3 p-5">
        <p className="font-bold text-red-300">No pudimos validar tu plan</p>
        <p className="text-sm text-white/60">Revisa tus datos y vuelve a calcular. Si el problema sigue, escríbenos por WhatsApp.</p>
        <button onClick={onReset} className="rounded-xl bg-volt px-4 py-2 font-bold text-black">Volver a calcular</button>
      </div>
    )
  }

  return (
    <div className="rise space-y-6">
      <div>
        <p className="text-sm font-bold uppercase tracking-wider text-volt">Plan listo</p>
        <h1 className="break-words text-3xl font-black leading-tight tracking-tight">{first}, este es tu punto de partida.</h1>
        <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
          <span className="rounded-full bg-volt/15 px-3 py-1 text-volt">{goal.label}</span>
          <span className="rounded-full bg-white/10 px-3 py-1 text-white/70">{LEVELS[form.nivel].label}</span>
          <span className="rounded-full bg-white/10 px-3 py-1 text-white/70">{form.dias} días/sem</span>
        </div>
      </div>

      {/* Nutrición */}
      <section className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-widest text-white/40">Nutrición diaria</h2>
        <div className="card relative overflow-hidden border-volt/30 p-5">
          <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-volt/20 blur-3xl" />
          <p className="text-xs font-bold uppercase tracking-wider text-white/50">Calorías</p>
          <p className="text-6xl font-black leading-none tracking-tight text-volt">
            {nut.kcal.toLocaleString('es')}<span className="ml-1 text-lg font-bold text-white/50">kcal</span>
          </p>
          <p className="mt-2 text-xs text-white/40">
            Mantenimiento ≈ {nut.tdee.toLocaleString('es')} kcal · {nut.adjustPct === 0 ? '= kcal' : `${nut.adjustPct > 0 ? '+' : '−'}${Math.abs(nut.adjustPct)}% kcal`} · {nut.method}
          </p>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Macro label="Proteína" value={nut.protein} unit="g" color="#ff5a36" pct={pct(nut.protein, 4)} />
          <Macro label="Carbos" value={nut.carbs} unit="g" color="#38d4ff" pct={pct(nut.carbs, 4)} />
          <Macro label="Grasas" value={nut.fat} unit="g" color="#ffc83d" pct={pct(nut.fat, 9)} />
        </div>
        <p className="text-xs text-white/40">Proteína a {nut.pPerKg} g/kg · Grasas al {nut.fatPct}% de las kcal · Carbos = el resto.</p>
      </section>

      {/* Entrenamiento */}
      <section className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-widest text-white/40">Entrenamiento semanal</h2>
        <div className="card p-5">
          <p className="text-xl font-black">{plan.splitName}</p>
          <p className="text-sm text-white/50">
            {plan.totalSemanal} series efectivas por semana · cerca del fallo (RIR {plan.rir})
          </p>
          {plan.volumenReducido.length > 0 && (
            <p className="mt-2 text-xs text-gold">Volumen reducido en los grupos afectados para proteger la articulación ({plan.volumenReducido.join(', ')}).</p>
          )}
          <div className="mt-4 space-y-2.5">
            {plan.days.map((d, i) => (
              <div key={d.name} className="rounded-xl border border-white/5 bg-ink-900 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-bold"><span className="mr-2 text-volt">D{i + 1}</span>{d.name}</span>
                  <span className="text-xs text-white/40">{d.total} series</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {d.groups.map((g) => (
                    <span key={g.key} className="rounded-lg bg-white/5 px-2.5 py-1 text-xs text-white/80">
                      {g.name} <b className="text-volt">{g.sets}</b>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-bold">Rutina día por día</p>
          {form.molestia !== 'ninguna' && (
            <p className="text-xs text-gold">Rutina adaptada por molestia: {MOLESTIAS[form.molestia]}. Volumen reducido en los grupos afectados para proteger la articulación.</p>
          )}
          {routine.map((d, i) => (
            <details key={d.name} open={i === 0} className="card group overflow-hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between p-4">
                <span className="font-bold"><span className="mr-2 text-volt">D{i + 1}</span>{d.name}</span>
                <span className="text-xs text-white/40">{d.total} series ▾</span>
              </summary>
              <div className="space-y-3 border-t border-white/5 p-4">
                {d.groups.map((g) => (
                  <div key={g.key}>
                    <p className="mb-1 text-xs font-bold uppercase tracking-wider text-volt">{g.name}</p>
                    {g.exercises.map((e) => (
                      <div key={e.name} className="flex items-center justify-between gap-3 py-1.5 text-sm">
                        <span className="min-w-0 flex-1">{e.name}</span>
                        <span className="shrink-0 text-right">
                          <b>{e.sets}×{e.reps}</b>
                          <span className="block text-[11px] text-white/40">descanso {e.rest}</span>
                        </span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </details>
          ))}
        </div>

        <div className="card p-5">
          <p className="mb-3 text-sm font-bold">Series por semana y grupo muscular</p>
          <div className="space-y-2">
            {plan.weekly.map((w) => (
              <div key={w.key} className="flex items-center gap-3 text-sm">
                <span className="w-32 shrink-0 text-white/70">{w.name}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-volt" style={{ width: `${Math.min(100, (w.sets / 24) * 100)}%` }} />
                </div>
                <span className="w-12 text-right font-bold">{w.sets}</span>
                <span className="w-8 text-right text-xs text-white/35">{w.freq}×</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <p className="mb-3 text-sm font-bold">Rangos de repeticiones</p>
          <div className="space-y-3">
            {REP_RANGES.map((r) => (
              <div key={r.tipo} className="flex items-center gap-4">
                <div className="grid h-12 w-16 shrink-0 place-items-center rounded-xl bg-volt/10 text-lg font-black text-volt">{r.reps}</div>
                <div className="min-w-0">
                  <p className="text-sm font-bold">{r.tipo} <span className="font-normal text-white/40">· {r.rest}</span></p>
                  <p className="text-xs text-white/50">{r.ej}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-widest text-white/40">Menú ejemplo · {menu.meals.length} comidas</h2>
        <p className="rounded-xl border border-white/10 bg-ink-900 px-3 py-2 text-xs text-white/60">
          Valores nutricionales basados en USDA FoodData Central / Tabla Peruana (INS). Carnes y avena se pesan en crudo; arroz, papa y camote cocidos.
        </p>
        {menu.gap && (
          <p className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-200">
            Por los topes de porción y grasa por comida, este menú queda ~{menu.gap.kcal} kcal por debajo de tu objetivo diario. Complétalos con arroz o avena extra repartidos en el día.
          </p>
        )}
        {menu.meals.map((m) => (
          <div key={m.name} className="card p-4">
            <div className="mb-2 flex items-baseline justify-between gap-2">
              <p className="font-bold">{m.name}</p>
              <p className="shrink-0 text-xs text-white/40">{m.kcal} kcal</p>
            </div>
            {m.items.map((it) => (
              <div key={it.key + it.qty} className="flex justify-between py-1 text-sm">
                <span className="text-white/80">{it.name}</span>
                <b className="text-volt">{it.label}</b>
              </div>
            ))}
            <p className="mt-2 border-t border-white/5 pt-2 text-xs text-white/40">Proteína: {m.p}g · Carbos: {m.c}g · Grasas: {m.f}g</p>
          </div>
        ))}
        <div className="card overflow-hidden">
          <p className="border-b border-white/5 bg-white/5 px-4 py-2.5 text-sm font-bold">
            Tabla de Intercambios <span className="font-normal text-white/50">(para variar sin cambiar tus macros)</span>
          </p>
          <div className="grid grid-cols-[2fr_3fr] border-b border-white/5 bg-white/[.03] text-[10px] font-bold uppercase tracking-wider text-white/40">
            <span className="px-3 py-2">Alimento base</span>
            <span className="border-l border-white/5 px-3 py-2">Equivalencias</span>
          </div>
          {EXCHANGES.map((e) => (
            <div key={e.base} className="grid grid-cols-[2fr_3fr] border-b border-white/5 text-sm last:border-0">
              <p className="px-3 py-2.5 font-bold text-volt">{e.base}</p>
              <ul className="space-y-1.5 border-l border-white/5 px-3 py-2.5 text-white/75">
                {e.options.map((o) => (
                  <li key={o} className="relative pl-4 before:absolute before:left-0.5 before:top-0 before:text-volt before:content-['•']">{o}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="text-xs text-white/40">
          Total: {menu.total.kcal} kcal · Proteína: {menu.total.p}g · Carbos: {menu.total.c}g · Grasas: {menu.total.f}g. Si reemplazas arroz cocido por papa o camote cocido, aumenta un 25% el peso para mantener los mismos carbohidratos.
        </p>
        <p className="text-center text-[11px] font-semibold text-white/30">{menu.source === 'ia' ? 'Menú diseñado con IA' : 'Menú estándar'}</p>
      </section>

      {isPerformance(form) && (
        <section className="card relative overflow-hidden border-flame/40 p-5">
          <div className="absolute -left-10 -top-10 h-36 w-36 rounded-full bg-flame/20 blur-3xl" />
          <p className="relative text-xs font-bold uppercase tracking-widest text-flame">Alto rendimiento</p>
          <h2 className="relative mt-1 text-xl font-black leading-tight">Protocolo de Recuperación y Soporte Avanzado</h2>
          <p className="relative mt-2 text-sm text-white/60">
            Con {nut.pPerKg} g/kg de proteína y {plan.range[0]}–{plan.range[1]} series semanales por grupo, la recuperación es lo que define tu progreso.
            Armamos un stack de suplementación personalizado para tu fase, tu volumen y tu calendario.
          </p>
          <a href={url} target="_blank" rel="noopener noreferrer"
            className="relative mt-4 block w-full rounded-xl bg-flame py-3.5 text-center text-sm font-black uppercase tracking-wide text-white transition active:scale-[.98]">
            Consultar mi stack personalizado →
          </a>
        </section>
      )}

      {/* CTA */}
      <section className="space-y-3">
        <a href={url} target="_blank" rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#25d366] px-5 py-5 text-center text-base font-black leading-tight text-black shadow-xl shadow-[#25d366]/25 transition active:scale-[.98]">
          <span className="text-2xl">💬</span>
          Recibir asesoría y suplementación personalizada por WhatsApp
        </a>
        <button onClick={() => downloadPlanPdf({ form, nut, routine, menu })}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-volt/60 bg-volt/10 px-5 py-4 text-base font-black text-volt transition active:scale-[.98]">
          ⬇ Descargar Plan Completo (PDF)
        </button>
        <button onClick={onReset} className="w-full py-3 text-sm font-semibold text-white/40 hover:text-white/70">
          ↺ Recalcular
        </button>
      </section>
    </div>
  )
}
