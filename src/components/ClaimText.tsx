import type { TextMark } from '../lib/antecedent'

interface ClaimTextProps {
  text: string
  marks: TextMark[]
  showLinks: boolean
  activeChain: string | null
  onHoverChain: (chainId: string | null) => void
  onSelectChain: (chainId: string | null) => void
}

export function ClaimText({
  text,
  marks,
  showLinks,
  activeChain,
  onHoverChain,
  onSelectChain,
}: ClaimTextProps) {
  if (text.length === 0) return null

  const chainAt = new Array<string | null>(text.length).fill(null)
  const flagAt = new Array<'missing' | 'vague' | null>(text.length).fill(null)

  for (const mark of marks) {
    for (let i = Math.max(0, mark.start); i < Math.min(text.length, mark.end); i += 1) {
      if (mark.kind === 'missing' || mark.kind === 'vague') {
        flagAt[i] = mark.kind
      } else if (mark.chainId) {
        chainAt[i] = mark.chainId
      }
    }
  }

  const nodes: { text: string; chainId: string | null; flag: 'missing' | 'vague' | null }[] = []
  let start = 0
  for (let i = 1; i <= text.length; i += 1) {
    if (i === text.length || chainAt[i] !== chainAt[start] || flagAt[i] !== flagAt[start]) {
      nodes.push({
        text: text.slice(start, i),
        chainId: chainAt[start] ?? null,
        flag: flagAt[start] ?? null,
      })
      start = i
    }
  }

  return (
    <span className="whitespace-pre-wrap">
      {nodes.map((node, index) => {
        const chained = Boolean(node.chainId)
        const lit = chained && activeChain === node.chainId
        const traced = chained && (showLinks || lit)
        const className = [
          'rounded-[2px] transition-colors',
          node.flag === 'missing' ? 'text-crimson underline decoration-crimson decoration-2 underline-offset-4' : '',
          node.flag === 'vague' ? 'text-amber underline decoration-amber decoration-2 underline-offset-4' : '',
          !node.flag && traced ? 'underline decoration-prussian/50 decoration-dotted underline-offset-4' : '',
          lit ? 'bg-prussian-soft' : '',
          chained || node.flag ? 'cursor-pointer' : '',
        ]
          .filter(Boolean)
          .join(' ')

        if (!chained && !node.flag) {
          return <span key={index}>{node.text}</span>
        }

        return (
          <span
            key={index}
            className={className}
            onMouseEnter={() => onHoverChain(node.chainId)}
            onMouseLeave={() => onHoverChain(null)}
            onClick={() => onSelectChain(node.chainId)}
          >
            {node.text}
          </span>
        )
      })}
    </span>
  )
}
