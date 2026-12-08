import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Car,
  Check,
  Code2,
  Compass,
  Copy,
  CopyCheck,
  MoveHorizontal,
  MoveVertical,
  RotateCcw,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react'
import { Layout } from './components/Layout'
import {
  Card,
  Feedback,
  GhostButton,
  Hint,
  PrimaryButton,
  Progress,
  RestartButton,
  ScorePill,
  SectionTitle,
  StatBox,
} from './components/ui'
import { ovaConfig } from './ova.config'
import { AxisDiagram } from './components/AxisDiagram'
import { ParkingLot } from './components/ParkingLot'
import {
  DEFAULT_SETTINGS,
  PHASES,
  TOLERANCE,
  cssFor,
  type Align,
  type Direction,
  type Justify,
  type Phase,
  type Settings,
} from './components/flexbox'

type Delta = { dx: number; dy: number }

type FeedbackState = { status: 'correct' | 'wrong' | 'info'; title: string; text: string } | null

const DIRECTION_OPTIONS: Array<{ value: Direction; label: string }> = [
  { value: 'row', label: 'row (horizontal)' },
  { value: 'column', label: 'column (vertical)' },
]

const JUSTIFY_OPTIONS: Array<{ value: Justify; label: string }> = [
  { value: 'flex-start', label: 'flex-start (início)' },
  { value: 'center', label: 'center (centro)' },
  { value: 'flex-end', label: 'flex-end (fim)' },
  { value: 'space-between', label: 'space-between' },
  { value: 'space-around', label: 'space-around' },
]

const ALIGN_OPTIONS: Array<{ value: Align; label: string }> = [
  { value: 'flex-start', label: 'flex-start (início)' },
  { value: 'center', label: 'center (centro)' },
  { value: 'flex-end', label: 'flex-end (fim)' },
  { value: 'stretch', label: 'stretch (esticar)' },
]

const GAP_OPTIONS = [0, 8, 16, 24]

function buildGuidance(delta: Delta, settings: Settings, phase: Phase): string {
  const { dx, dy } = delta
  const vertical = settings.direction === 'column'
  const main = vertical ? dy : dx
  const cross = vertical ? dx : dy
  const position = `Seu carro está ${Math.round(dx)} px ${dx >= 0 ? 'à direita' : 'à esquerda'} e ${Math.round(Math.abs(dy))} px ${dy >= 0 ? 'abaixo' : 'acima'} da vaga.`

  const directionOk = phase.targets.some((target) => target.direction === settings.direction)

  const gapTwin = phase.targets.find(
    (target) =>
      target.direction === settings.direction &&
      target.justify === settings.justify &&
      target.align === settings.align &&
      target.marginAuto === settings.marginAuto &&
      target.gap !== settings.gap,
  )
  if (gapTwin && Math.abs(cross) <= TOLERANCE && Math.abs(main) > TOLERANCE) {
    return `Quase: o gap deslocou o carro. Com gap de ${settings.gap}px ele ficou ${Math.round(
      Math.abs(main),
    )}px fora do lugar; nesta vaga o gap correto é ${gapTwin.gap}px. ${position}`
  }

  const autoTarget = phase.targets.find((target) => target.marginAuto && !settings.marginAuto)
  if (directionOk && autoTarget && Math.abs(cross) <= TOLERANCE) {
    return `O eixo transversal está certo! Para chegar até a vaga, use margin-left: auto no carro ou justify-content: flex-end. ${position}`
  }

  if (directionOk && Math.abs(cross) <= TOLERANCE && Math.abs(main) > TOLERANCE) {
    return `O eixo transversal já está certo! Faltou ajustar o eixo principal com justify-content (${vertical ? 'vertical, pois o direction é column' : 'horizontal, pois o direction é row'}). ${position}`
  }

  if (directionOk && Math.abs(main) <= TOLERANCE && Math.abs(cross) > TOLERANCE) {
    return `O eixo principal já está certo! Faltou ajustar o eixo transversal com align-items. ${position}`
  }

  if (!directionOk) {
    return `Confira o flex-direction: nesta vaga o eixo principal precisa ser ${phase.targets[0].direction === 'row' ? 'horizontal (row)' : 'vertical (column)'}. ${position}`
  }

  return `${position} Combine justify-content (eixo principal) e align-items (eixo transversal) até o carro cobrir a vaga.`
}

export default function App() {
  const [phaseIndex, setPhaseIndex] = useState(0)
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)
  const [adjustments, setAdjustments] = useState(0)
  const [attempts, setAttempts] = useState(0)
  const [completed, setCompleted] = useState<Record<number, number>>({})
  const [feedback, setFeedback] = useState<FeedbackState>(null)
  const [explore, setExplore] = useState(false)
  const [live, setLive] = useState<Delta | null>(null)
  const [copied, setCopied] = useState(false)

  const carRef = useRef<HTMLDivElement | null>(null)
  const targetRefs = useRef<(HTMLDivElement | null)[]>([])
  const copyTimer = useRef<number | null>(null)

  const phase = PHASES[phaseIndex]
  const score = Object.values(completed).reduce((total, value) => total + value, 0)
  const maxScore = PHASES.length * 12
  const css = cssFor(settings)

  const measure = useCallback((): Delta | null => {
    const car = carRef.current
    if (!car) return null
    const carRect = car.getBoundingClientRect()
    const slots = targetRefs.current
      .slice(0, phase.targets.length)
      .filter((element): element is HTMLDivElement => Boolean(element))
    if (slots.length === 0) return null

    let best: Delta | null = null
    for (const slot of slots) {
      const rect = slot.getBoundingClientRect()
      const dx = carRect.left - rect.left
      const dy = carRect.top - rect.top
      if (!best || Math.hypot(dx, dy) < Math.hypot(best.dx, best.dy)) best = { dx, dy }
    }
    return best
  }, [phase])

  useEffect(() => {
    if (explore) {
      setLive(null)
      return
    }
    const frame = window.requestAnimationFrame(() => setLive(measure()))
    return () => window.cancelAnimationFrame(frame)
  }, [measure, settings, explore, phaseIndex])

  useEffect(() => {
    const onResize = () => setLive(measure())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [measure])

  useEffect(() => {
    return () => {
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current)
    }
  }, [])

  function update<K extends keyof Settings>(key: K, value: Settings[K]) {
    setSettings((current) => ({ ...current, [key]: value }))
    setAdjustments((current) => current + 1)
    setFeedback(null)
  }

  const resetPhaseState = () => {
    setSettings(DEFAULT_SETTINGS)
    setAdjustments(0)
    setAttempts(0)
    setFeedback(null)
  }

  const loadPhase = (index: number) => {
    targetRefs.current = []
    setPhaseIndex(index)
    resetPhaseState()
  }

  const restartPhase = () => resetPhaseState()

  const reiniciar = () => {
    targetRefs.current = []
    setPhaseIndex(0)
    setCompleted({})
    setExplore(false)
    resetPhaseState()
  }

  const runCheck = () => {
    if (explore) return
    const delta = measure()
    if (!delta) {
      setFeedback({ status: 'info', title: 'Medindo…', text: 'Ainda não consegui medir o pátio. Tente novamente.' })
      return
    }

    setAttempts((current) => current + 1)
    const inside = Math.max(Math.abs(delta.dx), Math.abs(delta.dy)) <= TOLERANCE

    if (!inside) {
      setFeedback({ status: 'wrong', title: 'Ainda não estacionou', text: buildGuidance(delta, settings, phase) })
      return
    }

    if (completed[phaseIndex] !== undefined) {
      setFeedback({
        status: 'info',
        title: 'Vaga já conquistada',
        text: `Você já tinha estacionado nesta fase e ganhou ${completed[phaseIndex]} pontos. Continue ajustando livremente para praticar!`,
      })
      return
    }

    const bonus = adjustments % 2 === 0 ? 2 : 0
    const points = 10 + bonus
    setCompleted((current) => ({ ...current, [phaseIndex]: points }))
    setFeedback({
      status: 'correct',
      title: 'Carro na vaga!',
      text: `${phase.success} Você fez ${adjustments} ajuste(s) — ${
        bonus > 0 ? 'número par, bônus de +2 pontos!' : 'número ímpar, sem bônus desta vez.'
      } (+${points} pontos)`,
    })
  }

  const copyCss = async () => {
    try {
      await navigator.clipboard.writeText(css)
      setCopied(true)
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current)
      copyTimer.current = window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  const insideLive = live ? Math.max(Math.abs(live.dx), Math.abs(live.dy)) <= TOLERANCE : false

  return (
    <Layout>
      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <span className="chip bg-brand-100 text-brand-700">Bloco F · Desenvolvimento Web</span>
          <h2 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">{ovaConfig.tituloCurto}</h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">{ovaConfig.subtitulo}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ScorePill score={score} total={maxScore} />
          <span className="chip bg-slate-100 text-slate-700">
            Vagas: {Object.keys(completed).length}/{PHASES.length}
          </span>
          <RestartButton onClick={reiniciar} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <div className="space-y-4">
          <Card>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <SectionTitle icon={<Car size={18} />} title="Pátio de estacionamento" hint={phase.name} />
              <button
                type="button"
                onClick={() => {
                  setExplore((current) => !current)
                  setFeedback(null)
                }}
                aria-pressed={explore}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
                  explore
                    ? 'border-sky-300 bg-sky-100 text-sky-800'
                    : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Compass size={15} aria-hidden="true" />
                {explore ? 'Modo explorar ativo' : 'Explorar livremente'}
              </button>
            </div>

            <p className="mb-3 flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900">
              <Target size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>
                <span className="uppercase tracking-wide">Objetivo:</span> {phase.goal}
              </span>
            </p>

            <ParkingLot
              settings={settings}
              targets={phase.targets}
              showTargets={!explore}
              carRef={carRef}
              targetRefs={targetRefs}
            />

            <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] font-bold">
              <span className="chip bg-blue-50 text-blue-700">Carro = 2º flex item</span>
              <span className="chip bg-orange-50 text-orange-700">Cone = 1º flex item (mostra o gap)</span>
              <span className="chip bg-amber-100 text-amber-800">Vaga = alvo</span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <StatBox label="Fase" value={`${phaseIndex + 1}/${PHASES.length}`} />
              <StatBox label="Ajustes" value={adjustments} tone={adjustments % 2 === 0 ? 'good' : 'warn'} />
              <StatBox label="Verificações" value={attempts} />
              <StatBox
                label="Medição"
                value={live ? (insideLive ? 'Na vaga!' : `${Math.round(live.dx)}, ${Math.round(live.dy)} px`) : '—'}
                tone={live && insideLive ? 'good' : 'default'}
              />
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <PrimaryButton onClick={runCheck} disabled={explore}>
                <Target size={16} aria-hidden="true" /> Verificar vaga
              </PrimaryButton>
              <GhostButton onClick={restartPhase}>
                <RotateCcw size={16} aria-hidden="true" /> Reiniciar fase
              </GhostButton>
            </div>

            <div className="mt-3">
              {explore ? (
                <Feedback status="info" title="Modo explorar livre">
                  Mexa nos controles sem pressa: as vagas ficam escondidas e nada é pontuado. Observe como o carro e o
                  cone se movem quando você muda o eixo principal, o transversal e o gap.
                </Feedback>
              ) : feedback ? (
                <Feedback status={feedback.status} title={feedback.title}>
                  {feedback.text}
                </Feedback>
              ) : (
                <Hint>{phase.hint}</Hint>
              )}
            </div>
          </Card>

          <Card>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <SectionTitle icon={<Code2 size={18} />} title="CSS gerado" hint="Copie e teste no seu projeto" />
              <button
                type="button"
                onClick={copyCss}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-extrabold text-slate-700 transition hover:border-brand-300 hover:bg-brand-50"
                aria-label="Copiar o código CSS gerado"
              >
                {copied ? <CopyCheck size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                {copied ? 'Copiado!' : 'Copiar CSS'}
              </button>
            </div>
            <pre className="overflow-x-auto rounded-xl bg-slate-900 p-3 font-mono text-[12px] leading-relaxed text-emerald-200">
              <code>{css}</code>
            </pre>
            <p className="mt-2 text-[11px] text-slate-500">
              O seletor <span className="font-mono font-bold">.estacionamento</span> é o container flex e{' '}
              <span className="font-mono font-bold">.carro</span> é o item que você está movendo.
            </p>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <SectionTitle icon={<Sparkles size={18} />} title="Painel de controles" hint="Cada mudança conta como um ajuste" />
            <div className="space-y-3">
              <label className="block">
                <span className="text-xs font-extrabold text-slate-700">flex-direction</span>
                <span className="block text-[11px] text-slate-500">Define a direção do eixo principal.</span>
                <select
                  value={settings.direction}
                  onChange={(event) => update('direction', event.target.value as Direction)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800"
                  aria-label="Direção do eixo principal"
                >
                  {DIRECTION_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700">
                  <MoveHorizontal size={13} className="text-brand-600" aria-hidden="true" /> justify-content
                </span>
                <span className="block text-[11px] text-slate-500">Distribui os itens no eixo principal.</span>
                <select
                  value={settings.justify}
                  onChange={(event) => update('justify', event.target.value as Justify)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800"
                  aria-label="Distribuição no eixo principal"
                >
                  {JUSTIFY_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700">
                  <MoveVertical size={13} className="text-pink-600" aria-hidden="true" /> align-items
                </span>
                <span className="block text-[11px] text-slate-500">Alinha os itens no eixo transversal.</span>
                <select
                  value={settings.align}
                  onChange={(event) => update('align', event.target.value as Align)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800"
                  aria-label="Alinhamento no eixo transversal"
                >
                  {ALIGN_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-extrabold text-slate-700">gap</span>
                  <span className="block text-[11px] text-slate-500">Espaço entre os itens.</span>
                  <select
                    value={settings.gap}
                    onChange={(event) => update('gap', Number(event.target.value))}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-800"
                    aria-label="Espaço entre os itens"
                  >
                    {GAP_OPTIONS.map((gap) => (
                      <option key={gap} value={gap}>
                        {gap} px
                      </option>
                    ))}
                  </select>
                </label>

                <div>
                  <span className="text-xs font-extrabold text-slate-700">margin-left: auto</span>
                  <span className="block text-[11px] text-slate-500">Alinhamento individual.</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.marginAuto}
                    aria-label="Ativar margin-left auto no carro"
                    onClick={() => update('marginAuto', !settings.marginAuto)}
                    className={`mt-1 flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-sm font-extrabold transition ${
                      settings.marginAuto
                        ? 'border-brand-300 bg-brand-50 text-brand-800'
                        : 'border-slate-300 bg-white text-slate-600'
                    }`}
                  >
                    {settings.marginAuto ? 'ligado' : 'desligado'}
                    <span
                      className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                        settings.marginAuto ? 'bg-brand-600' : 'bg-slate-300'
                      }`}
                      aria-hidden="true"
                    >
                      <span
                        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                          settings.marginAuto ? 'left-[22px]' : 'left-0.5'
                        }`}
                      />
                    </span>
                  </button>
                </div>
              </div>
            </div>

            <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-[11px] font-semibold text-slate-600">
              Ajustes nesta fase: <span className="font-black text-slate-900">{adjustments}</span> ·{' '}
              {adjustments % 2 === 0 ? (
                <span className="font-black text-emerald-700">número par, bônus de +2 se acertar agora!</span>
              ) : (
                <span className="font-black text-amber-700">número ímpar, ainda sem bônus.</span>
              )}
            </p>
          </Card>

          <Card>
            <SectionTitle icon={<MoveHorizontal size={18} />} title="Os dois eixos" hint="Veja a direção mudar com o flex-direction" />
            <AxisDiagram direction={settings.direction} />
          </Card>

          <Card>
            <Progress value={Object.keys(completed).length} max={PHASES.length} label="Vagas conquistadas" />
            <div className="mt-3 flex flex-wrap gap-2">
              {PHASES.map((item, index) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => loadPhase(index)}
                  aria-label={`Ir para a ${item.name}`}
                  className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    index === phaseIndex
                      ? 'bg-brand-600 text-white'
                      : completed[index] !== undefined
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {completed[index] !== undefined ? <Check size={12} className="mr-1 inline" aria-hidden="true" /> : null}
                  Fase {index + 1}
                </button>
              ))}
            </div>
            {Object.keys(completed).length === PHASES.length ? (
              <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-amber-100 px-3 py-1.5 text-xs font-black text-amber-800">
                <Trophy size={14} aria-hidden="true" /> Pátio completo! {score} pontos.
              </p>
            ) : null}
          </Card>
        </div>
      </div>
    </Layout>
  )
}
