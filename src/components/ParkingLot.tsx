import type { RefObject } from 'react'
import { Car, Construction } from 'lucide-react'
import { CAR_H, CAR_W, CONE, type Settings } from './flexbox'

type ParkingLotProps = {
  settings: Settings
  targets: Settings[]
  showTargets: boolean
  carRef: RefObject<HTMLDivElement | null>
  targetRefs: RefObject<(HTMLDivElement | null)[]>
}

export function ParkingLot({ settings, targets, showTargets, carRef, targetRefs }: ParkingLotProps) {
  return (
    <div
      className="relative h-[280px] w-full overflow-hidden rounded-2xl border-4 border-slate-300 bg-slate-800 shadow-inner sm:h-[320px]"
      role="group"
      aria-label={`Pátio de estacionamento. flex-direction ${settings.direction}, justify-content ${settings.justify}, align-items ${settings.align}, gap de ${settings.gap} pixels${settings.marginAuto ? ', com margin-left auto no carro' : ''}.`}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.13) 1px, transparent 1px)',
          backgroundSize: '18px 18px',
        }}
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-amber-300/80" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1.5 bg-amber-300/80" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-y-0 left-0 w-1.5 bg-amber-300/80" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-1.5 bg-amber-300/80" aria-hidden="true" />

      {showTargets
        ? targets.map((target, index) => (
            <div
              key={index}
              className="pointer-events-none absolute inset-0 flex p-3"
              style={{
                flexDirection: target.direction,
                justifyContent: target.justify,
                alignItems: target.align,
                gap: target.gap,
              }}
              aria-hidden="true"
            >
              <div className="shrink-0" style={{ width: CONE, height: CONE }} />
              <div
                ref={(element) => {
                  targetRefs.current[index] = element
                }}
                className="relative flex shrink-0 items-center justify-center rounded-xl border-[3px] border-dashed border-amber-300 bg-amber-300/20 shadow-[0_0_22px_rgba(252,211,77,0.45)]"
                style={{
                  width: CAR_W,
                  height: CAR_H,
                  marginLeft: target.marginAuto ? 'auto' : undefined,
                }}
              >
                <span className="rounded bg-amber-300 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-widest text-amber-950">
                  vaga{targets.length > 1 ? ` ${String.fromCharCode(65 + index)}` : ''}
                </span>
              </div>
            </div>
          ))
        : null}

      <div
        className="absolute inset-0 flex p-3"
        style={{
          flexDirection: settings.direction,
          justifyContent: settings.justify,
          alignItems: settings.align,
          gap: settings.gap,
        }}
      >
        <div
          className="relative flex shrink-0 items-center justify-center rounded-full border-2 border-orange-200 bg-orange-500 text-white shadow"
          style={{ width: CONE, height: CONE }}
          aria-hidden="true"
        >
          <Construction size={14} />
        </div>

        <div
          ref={carRef}
          className="relative z-10 flex shrink-0 items-center justify-center rounded-xl border-2 border-white/70 bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 text-white shadow-[0_10px_18px_rgba(2,6,23,0.45)]"
          style={{
            width: CAR_W,
            height: CAR_H,
            marginLeft: settings.marginAuto ? 'auto' : undefined,
          }}
          role="img"
          aria-label="Carro que precisa ser estacionado"
        >
          <Car size={26} aria-hidden="true" />
          <span className="absolute -bottom-1 left-2 h-2 w-3 rounded-full bg-slate-900" aria-hidden="true" />
          <span className="absolute -bottom-1 right-2 h-2 w-3 rounded-full bg-slate-900" aria-hidden="true" />
        </div>
      </div>
    </div>
  )
}
