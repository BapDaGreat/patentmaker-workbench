import { useEffect, useMemo, useState } from 'react'
import { CLEAN_CLAIMS, ISSUE_CLAIMS } from '../data/invention'
import {
  analyzeClaims,
  applyFindingFix,
  claimElements,
  type Finding,
  type ParsedClaim,
} from '../lib/antecedent'
import { ClaimText } from './ClaimText'
import { ClaimTree } from './ClaimTree'

export function ClaimWorkbench() {
  const [draft, setDraft] = useState(CLEAN_CLAIMS)
  const [editing, setEditing] = useState(false)
  const [showLinks, setShowLinks] = useState(false)
  const [compare, setCompare] = useState(false)
  const [selectedClaim, setSelectedClaim] = useState<number | null>(1)
  const [hoverChain, setHoverChain] = useState<string | null>(null)
  const [pinnedChain, setPinnedChain] = useState<string | null>(null)
  const analysis = useMemo(() => analyzeClaims(draft), [draft])
  const activeChain = pinnedChain ?? hoverChain
  const errors = analysis.findings.filter((item) => item.severity === 'error').length
  const warnings = analysis.findings.filter((item) => item.severity === 'warning').length
  const selected = analysis.claims.find((claim) => claim.number === selectedClaim) ?? analysis.claims[0]

  useEffect(() => {
    if (!compare) return
    document.getElementById('diff-first-change')?.scrollIntoView({ block: 'center' })
  }, [compare, draft])

  const selectClaim = (number: number) => {
    setSelectedClaim(number)
    document.getElementById(`claim-${number}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const jumpToFinding = (finding: Finding) => {
    if (finding.claim) selectClaim(finding.claim)
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-line bg-surface px-3 py-2">
        <ToolButton active={draft === CLEAN_CLAIMS && !editing} onClick={() => { setDraft(CLEAN_CLAIMS); setEditing(false); setCompare(false) }}>
          Clean draft
        </ToolButton>
        <ToolButton active={draft === ISSUE_CLAIMS} onClick={() => { setDraft(ISSUE_CLAIMS); setEditing(false) }}>
          Defective draft
        </ToolButton>
        <ToolButton active={editing} onClick={() => setEditing((value) => !value)}>
          {editing ? 'Close editor' : 'Edit claims'}
        </ToolButton>
        <ToolButton active={showLinks} onClick={() => setShowLinks((value) => !value)}>
          Show all term links
        </ToolButton>
        <ToolButton active={compare} onClick={() => setCompare((value) => !value)}>
          Compare with clean
        </ToolButton>
        <p className="ml-auto hidden font-mono text-[11px] text-muted md:block">
          {errors} error{errors === 1 ? '' : 's'} · {warnings} clarity note{warnings === 1 ? '' : 's'}
        </p>
      </div>

      <div className="claim-scroll min-h-0 flex-1 overflow-auto lg:grid lg:grid-cols-[232px_minmax(0,1fr)_320px] lg:overflow-hidden">
      <aside className="claim-scroll hidden min-h-0 overflow-auto border-r border-line bg-surface lg:block">
        <ClaimTree claims={analysis.claims} selected={selected?.number ?? null} onSelect={selectClaim} />
        {selected ? <ClaimInspector claim={selected} /> : null}
      </aside>

      <section className="bg-surface lg:claim-scroll lg:min-h-0 lg:overflow-auto">
        <div className="border-b border-line px-4 py-3 lg:hidden">
          <ClaimTree claims={analysis.claims} selected={selected?.number ?? null} onSelect={selectClaim} />
        </div>

        <div className="mx-auto max-w-3xl px-4 py-6 sm:px-8">
          <div className="mb-6 flex items-end justify-between gap-4 border-b border-line pb-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Claims</p>
              <h1 className="mt-1 font-serif text-[28px] leading-none">Sample claim set</h1>
            </div>
            <p className="max-w-[220px] text-right text-[12px] leading-5 text-muted">
              Hover a term to trace its antecedent chain. Errors stay marked.
            </p>
          </div>

          {compare ? <DiffView current={draft} /> : null}

          {editing ? (
            <textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              spellCheck={false}
              className="min-h-[520px] w-full resize-y border border-line bg-canvas p-4 font-mono text-[13px] leading-6 outline-none focus:border-prussian"
            />
          ) : (
            <div className="space-y-8">
              {analysis.claims.map((claim) => (
                <article
                  key={claim.number}
                  id={`claim-${claim.number}`}
                  className={`scroll-mt-4 ${selectedClaim === claim.number ? 'bg-prussian-soft/40' : ''}`}
                >
                  <ClaimArticle
                    claim={claim}
                    draft={draft}
                    marks={analysis.marks}
                    showLinks={showLinks}
                    activeChain={activeChain}
                    onHoverChain={setHoverChain}
                    onSelectChain={(chainId) => setPinnedChain((current) => (current === chainId ? null : chainId))}
                  />
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <aside className="border-t border-line bg-canvas lg:claim-scroll lg:min-h-0 lg:overflow-auto lg:border-t-0 lg:border-l">
        <div className="border-b border-line px-4 py-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">EPO diagnostics</p>
          <h2 className="mt-1 font-serif text-xl">Antecedent basis & clarity</h2>
          <p className="mt-2 text-[13px] leading-5 text-muted">
            Article 84 EPC. A later “the” must resolve to an earlier introduction. Relative terms need a technical boundary.
          </p>
        </div>
        <ul>
          {analysis.findings.map((finding) => (
            <li key={finding.id} className="border-b border-line px-4 py-4">
              <button type="button" onClick={() => jumpToFinding(finding)} className="w-full text-left">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  {finding.claim ? `Claim ${finding.claim}` : 'Claim set'} · {finding.severity}
                </p>
                <h3
                  className={`mt-1 text-[14px] font-medium ${
                    finding.severity === 'error'
                      ? 'text-crimson'
                      : finding.severity === 'warning'
                        ? 'text-amber'
                        : 'text-ok'
                  }`}
                >
                  {finding.title}
                </h3>
                <p className="mt-2 text-[13px] leading-5 text-ink">{finding.detail}</p>
                <p className="mt-2 text-[13px] leading-5 text-muted">{finding.suggestion}</p>
              </button>
              {finding.severity !== 'ok' && finding.end > finding.start ? (
                <button
                  type="button"
                  onClick={() => setDraft((current) => applyFindingFix(current, finding))}
                  className="mt-3 text-[12px] font-medium text-prussian hover:underline"
                >
                  Apply suggested fix
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      </aside>
      </div>
    </div>
  )
}

function ClaimArticle({
  claim,
  draft,
  marks,
  showLinks,
  activeChain,
  onHoverChain,
  onSelectChain,
}: {
  claim: ParsedClaim
  draft: string
  marks: ReturnType<typeof analyzeClaims>['marks']
  showLinks: boolean
  activeChain: string | null
  onHoverChain: (chainId: string | null) => void
  onSelectChain: (chainId: string | null) => void
}) {
  const slice = draft.slice(claim.start, claim.end)
  const comprising = slice.search(/comprising\s*:/i)
  const headEnd =
    comprising >= 0
      ? comprising + (slice.slice(comprising).match(/comprising\s*:/i)?.[0].length ?? 0)
      : slice.length
  const elements = claimElements(claim)

  const render = (text: string, absStart: number) => {
    const localMarks = marks
      .filter((mark) => mark.start >= absStart && mark.end <= absStart + text.length)
      .map((mark) => ({ ...mark, start: mark.start - absStart, end: mark.end - absStart }))
    return (
      <ClaimText
        text={text}
        marks={localMarks}
        showLinks={showLinks}
        activeChain={activeChain}
        onHoverChain={onHoverChain}
        onSelectChain={onSelectChain}
      />
    )
  }

  return (
    <div className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3 px-1 py-2">
      <div className="pt-1 text-right font-mono text-[13px] text-prussian">{claim.number}.</div>
      <div className="font-serif text-[17px] leading-8 text-ink">
        {elements.length > 0 ? (
          <>
            <p>{render(slice.slice(0, headEnd), claim.start)}</p>
            <ol className="mt-3 space-y-2">
              {elements.map((element, index) => {
                const localStart = slice.indexOf(element)
                const absStart = claim.start + Math.max(localStart, 0)
                const last = index === elements.length - 1
                return (
                  <li key={`${claim.number}-${element}`} className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-2">
                    <span className="pt-1 font-mono text-[11px] text-muted">{index + 1}</span>
                    <p>
                      {last ? 'and ' : null}
                      {localStart >= 0 ? render(element, absStart) : element}
                      {last ? '.' : ';'}
                    </p>
                  </li>
                )
              })}
            </ol>
          </>
        ) : (
          <p>{render(slice, claim.start)}</p>
        )}
      </div>
    </div>
  )
}

function ClaimInspector({ claim }: { claim: ParsedClaim }) {
  const elements = claimElements(claim)
  return (
    <div className="border-t border-line px-4 py-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Selected claim</p>
      <p className="mt-2 font-serif text-lg">Claim {claim.number}</p>
      <p className="mt-1 text-[12px] leading-5 text-muted">
        {claim.parent ? `Dependent on claim ${claim.parent}.` : 'Independent claim.'}{' '}
        {elements.length > 0 ? `${elements.length} recited elements.` : 'Further limitation.'}
      </p>
    </div>
  )
}

function DiffView({ current }: { current: string }) {
  const clean = CLEAN_CLAIMS.split('\n')
  const next = current.split('\n')
  const rows = Math.max(clean.length, next.length)
  const firstChange = Array.from({ length: rows }, (_, index) => index).find(
    (index) => (clean[index] ?? '') !== (next[index] ?? ''),
  )
  return (
    <div className="mb-6 border border-line">
      <div className="grid grid-cols-2 border-b border-line font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
        <p className="border-r border-line px-3 py-2">Clean draft</p>
        <p className="px-3 py-2">Current text</p>
      </div>
      <div className="max-h-72 overflow-auto font-mono text-[11px] leading-5">
        {Array.from({ length: rows }, (_, index) => {
          const left = clean[index] ?? ''
          const right = next[index] ?? ''
          const changed = left !== right
          return (
            <div
              key={index}
              id={index === firstChange ? 'diff-first-change' : undefined}
              className={`grid grid-cols-2 ${changed ? 'bg-[#f4e4c4]' : ''}`}
            >
              <pre className="overflow-hidden border-r border-line px-3 py-0.5 whitespace-pre-wrap text-muted">{left || ' '}</pre>
              <pre className={`overflow-hidden px-3 py-0.5 whitespace-pre-wrap ${changed ? 'text-amber' : ''}`}>{right || ' '}</pre>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function ToolButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 px-2.5 py-1 text-[12px] ${
        active ? 'bg-nav text-white' : 'text-muted hover:text-ink'
      }`}
    >
      {children}
    </button>
  )
}
