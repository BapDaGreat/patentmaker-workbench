import { claimElements, type ParsedClaim } from '../lib/antecedent'

interface ClaimTreeProps {
  claims: ParsedClaim[]
  selected: number | null
  onSelect: (claim: number) => void
}

export function ClaimTree({ claims, selected, onSelect }: ClaimTreeProps) {
  const roots = claims.filter((claim) => claim.parent == null)
  const childrenOf = (number: number) => claims.filter((claim) => claim.parent === number)

  return (
    <div className="px-3 py-4">
      <p className="px-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Dependency tree</p>
      <div className="mt-3 space-y-4">
        {roots.map((root) => {
          const children = childrenOf(root.number)
          const row = 36
          const height = Math.max(row, children.length * row)
          return (
            <div key={root.number} className="relative">
              <TreeNode
                claim={root}
                selected={selected === root.number}
                onSelect={onSelect}
                kind="independent"
              />
              {children.length > 0 ? (
                <div className="relative mt-1 pl-4">
                  <svg
                    className="pointer-events-none absolute top-0 left-3"
                    width="18"
                    height={height}
                    aria-hidden="true"
                  >
                    <path
                      d={`M8 0 V${height - row / 2}`}
                      stroke="#c9ced6"
                      strokeWidth="1"
                      fill="none"
                    />
                    {children.map((child, index) => (
                      <path
                        key={child.number}
                        d={`M8 ${index * row + row / 2} H18`}
                        stroke="#c9ced6"
                        strokeWidth="1"
                        fill="none"
                      />
                    ))}
                  </svg>
                  <div className="space-y-1 pl-4">
                    {children.map((child) => (
                      <TreeNode
                        key={child.number}
                        claim={child}
                        selected={selected === child.number}
                        onSelect={onSelect}
                        kind="dependent"
                      />
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function TreeNode({
  claim,
  selected,
  onSelect,
  kind,
}: {
  claim: ParsedClaim
  selected: boolean
  onSelect: (claim: number) => void
  kind: 'independent' | 'dependent'
}) {
  const count = claimElements(claim).length
  return (
    <button
      type="button"
      onClick={() => onSelect(claim.number)}
      className={`flex h-8 w-full items-center gap-2 px-2 text-left ${
        selected ? 'bg-prussian text-white' : 'text-ink hover:bg-canvas'
      }`}
    >
      <span className="font-mono text-[12px]">{claim.number}</span>
      <span className={`text-[11px] ${selected ? 'text-white/80' : 'text-muted'}`}>
        {kind === 'independent' ? 'Independent' : `Depends on ${claim.parent}`}
      </span>
      <span className={`ml-auto font-mono text-[10px] ${selected ? 'text-white/70' : 'text-muted'}`}>
        {count > 0 ? `${count} el.` : 'dep.'}
      </span>
    </button>
  )
}
