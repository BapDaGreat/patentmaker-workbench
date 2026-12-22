import type { RefId } from '../data/invention'

interface PatentDrawingProps {
  active: RefId | null
  onHover: (id: RefId | null) => void
  onSelect: (id: RefId) => void
}

interface Block {
  id: RefId
  x: number
  y: number
  w: number
  h: number
  title: string
  detail: string
}

const BLOCKS: Block[] = [
  { id: '102', x: 168, y: 118, w: 196, h: 58, title: 'Camera module', detail: 'Rear capture · RGB frame' },
  { id: '104', x: 168, y: 214, w: 196, h: 58, title: 'Preprocessing unit', detail: 'Orient · resize · normalize' },
  { id: '106', x: 168, y: 310, w: 196, h: 58, title: 'Quantized network', detail: 'Three quality classes' },
  { id: '112', x: 430, y: 310, w: 150, h: 58, title: 'Local model store', detail: 'INT8 weights' },
  { id: '108', x: 168, y: 406, w: 196, h: 58, title: 'Inference runtime', detail: 'On-processor execution' },
  { id: '110', x: 168, y: 502, w: 196, h: 58, title: 'Display unit', detail: 'Class + confidence' },
  { id: '114', x: 404, y: 502, w: 168, h: 58, title: 'Scan history store', detail: 'Local reel' },
]

const FLOWS = [
  { x: 266, y1: 176, y2: 214, label: 'RGB Frame' },
  { x: 266, y1: 272, y2: 310, label: '224×224 Normalized Tensor' },
  { x: 266, y1: 368, y2: 406, label: 'Zero-Network Local Bus' },
  { x: 266, y1: 464, y2: 502, label: 'Classification result' },
]

export function PatentDrawing({ active, onHover, onSelect }: PatentDrawingProps) {
  return (
    <figure className="m-0">
      <svg
        viewBox="0 0 720 680"
        role="img"
        aria-label="FIG. 1. Sheet 1 of 1. Mobile classification system."
        className="h-auto w-full bg-white"
      >
        <rect x="18" y="18" width="684" height="644" fill="#fff" stroke="#14181f" strokeWidth="1.4" />
        <rect x="28" y="28" width="664" height="624" fill="none" stroke="#14181f" strokeWidth="0.6" />
        <text x="640" y="52" textAnchor="end" fontFamily="IBM Plex Sans, sans-serif" fontSize="11" fill="#14181f">
          Sheet 1 of 1
        </text>
        <text x="360" y="78" textAnchor="middle" fontFamily="IBM Plex Sans, sans-serif" fontSize="14" fill="#14181f">
          FIG. 1
        </text>

        <g
          onMouseEnter={() => onHover('100')}
          onMouseLeave={() => onHover(null)}
          onClick={() => onSelect('100')}
          className="cursor-pointer"
        >
          <rect
            x="132"
            y="96"
            width="468"
            height="500"
            fill={active === '100' ? '#eef3f8' : 'none'}
            stroke="#14181f"
            strokeWidth={active === '100' ? 1.8 : 1.2}
            strokeDasharray="7 5"
          />
          <Lead from={[600, 112]} elbow={[628, 112]} to={[652, 96]} />
          <Num x={656} y={94} active={active === '100'}>
            100
          </Num>
        </g>

        {FLOWS.map((flow) => (
          <g key={flow.label}>
            <path d={`M${flow.x} ${flow.y1} V${flow.y2}`} stroke="#14181f" strokeWidth="1.1" fill="none" />
            <path
              d={`M${flow.x - 4} ${flow.y2 - 7} L${flow.x} ${flow.y2} L${flow.x + 4} ${flow.y2 - 7}`}
              stroke="#14181f"
              strokeWidth="1.1"
              fill="none"
            />
            <text
              x={flow.x + 10}
              y={(flow.y1 + flow.y2) / 2 + 3}
              fontFamily="IBM Plex Mono, monospace"
              fontSize="9"
              fill="#5e6772"
            >
              {flow.label}
            </text>
          </g>
        ))}

        <path d="M364 339 H430" stroke="#14181f" strokeWidth="1.1" />
        <text x="430" y="298" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#5e6772">
          INT8 Quantized Weights
        </text>
        <path d="M364 531 H404" stroke="#14181f" strokeWidth="1.1" />

        {BLOCKS.map((block) => {
          const selected = active === block.id
          const left = block.x < 300
          return (
            <g
              key={block.id}
              onMouseEnter={() => onHover(block.id)}
              onMouseLeave={() => onHover(null)}
              onClick={() => onSelect(block.id)}
              className="cursor-pointer"
            >
              <rect
                x={block.x}
                y={block.y}
                width={block.w}
                height={block.h}
                fill={selected ? '#eef3f8' : '#fff'}
                stroke="#14181f"
                strokeWidth={selected ? 1.8 : 1.15}
              />
              <text
                x={block.x + 12}
                y={block.y + 24}
                fontFamily="IBM Plex Sans, sans-serif"
                fontSize="12"
                fill="#14181f"
              >
                {block.title}
              </text>
              <text
                x={block.x + 12}
                y={block.y + 42}
                fontFamily="IBM Plex Mono, monospace"
                fontSize="9"
                fill="#5e6772"
              >
                {block.detail}
              </text>
              {left ? (
                <>
                  <Lead from={[block.x, block.y + 18]} elbow={[118, block.y + 18]} to={[96, block.y + 4]} />
                  <Num x={62} y={block.y + 8} active={selected}>
                    {block.id}
                  </Num>
                </>
              ) : (
                <>
                  <Lead
                    from={[block.x + block.w, block.y + 18]}
                    elbow={[612, block.y + 18]}
                    to={[636, block.y + 4]}
                  />
                  <Num x={640} y={block.y + 8} active={selected}>
                    {block.id}
                  </Num>
                </>
              )}
            </g>
          )
        })}
      </svg>
      <figcaption className="mt-3 font-mono text-[11px] tracking-wide text-muted">
        FIG. 1 — Mobile classification system (100). Select a numeral in the description or a block on the sheet.
      </figcaption>
    </figure>
  )
}

function Lead({
  from,
  elbow,
  to,
}: {
  from: [number, number]
  elbow: [number, number]
  to: [number, number]
}) {
  return (
    <path
      d={`M${from[0]} ${from[1]} L${elbow[0]} ${elbow[1]} L${to[0]} ${to[1]}`}
      stroke="#14181f"
      strokeWidth="1"
      fill="none"
    />
  )
}

function Num({
  x,
  y,
  active,
  children,
}: {
  x: number
  y: number
  active: boolean
  children: string
}) {
  return (
    <text
      x={x}
      y={y}
      fontFamily="IBM Plex Mono, monospace"
      fontSize="12"
      fill={active ? '#1b4f86' : '#14181f'}
    >
      {children}
    </text>
  )
}
