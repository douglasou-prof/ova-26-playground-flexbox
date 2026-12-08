import { MoveHorizontal, MoveVertical } from 'lucide-react'
import type { Direction } from './flexbox'

export function AxisDiagram({ direction }: { direction: Direction }) {
  const vertical = direction === 'column'

  return (
    <div>
      <svg
        viewBox="0 0 280 150"
        className="w-full"
        role="img"
        aria-label={
          vertical
            ? 'Diagrama: com flex-direction column, o eixo principal é vertical e o transversal é horizontal.'
            : 'Diagrama: com flex-direction row, o eixo principal é horizontal e o transversal é vertical.'
        }
      >
        <title>{vertical ? 'Eixos com column' : 'Eixos com row'}</title>
        <defs>
          <marker id="axis-main" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="#4f46e5" />
          </marker>
          <marker id="axis-cross" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="#db2777" />
          </marker>
        </defs>

        <text x="140" y="14" textAnchor="middle" className="fill-slate-400 text-[9px] font-bold">
          container flex
        </text>
        <rect x="22" y="24" width="236" height="108" rx="16" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="7 5" />

        <g
          style={{
            transformOrigin: '140px 78px',
            transform: vertical ? 'rotate(90deg)' : 'rotate(0deg)',
            transition: 'transform 600ms ease',
          }}
        >
          <line
            x1="44"
            y1="78"
            x2="232"
            y2="78"
            stroke="#4f46e5"
            strokeWidth="4"
            strokeLinecap="round"
            markerEnd="url(#axis-main)"
            strokeDasharray="10 7"
            className="animate-pulse"
          />
          <line
            x1="140"
            y1="40"
            x2="140"
            y2="114"
            stroke="#db2777"
            strokeWidth="3"
            strokeLinecap="round"
            markerEnd="url(#axis-cross)"
            strokeDasharray="7 6"
          />
        </g>
      </svg>

      <div className="mt-2 grid grid-cols-2 gap-2 text-[11px] font-bold">
        <p className="flex items-center gap-1.5 rounded-lg bg-brand-50 px-2 py-1.5 text-brand-800">
          <MoveHorizontal size={14} aria-hidden="true" className={vertical ? 'rotate-90' : ''} />
          Eixo principal · justify-content
        </p>
        <p className="flex items-center gap-1.5 rounded-lg bg-pink-50 px-2 py-1.5 text-pink-800">
          <MoveVertical size={14} aria-hidden="true" className={vertical ? 'rotate-90' : ''} />
          Eixo transversal · align-items
        </p>
      </div>
      <p className="mt-1.5 text-[11px] text-slate-500">
        {vertical
          ? 'Com column, o eixo principal gira: agora ele é vertical.'
          : 'Com row, o eixo principal é horizontal e o transversal é vertical.'}
      </p>
    </div>
  )
}
