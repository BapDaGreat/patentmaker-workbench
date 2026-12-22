import { useState, type ReactNode } from 'react'
import { COMPONENTS, SPEC_SECTIONS, type RefId } from '../data/invention'
import { PatentDrawing } from './PatentDrawing'

const REF_PATTERN = /\b(100|102|104|106|108|110|112|114)\b/g

export function SpecFigure() {
  const [pinned, setPinned] = useState<RefId | null>(null)
  const [hovered, setHovered] = useState<RefId | null>(null)
  const active = pinned ?? hovered
  const selected = COMPONENTS.find((item) => item.id === active)

  const pin = (id: RefId) => {
    setPinned((current) => (current === id ? null : id))
  }

  return (
    <div className="grid h-full min-h-0 lg:grid-cols-[minmax(0,1fr)_minmax(340px,0.92fr)]">
      <article className="claim-scroll min-h-0 overflow-auto border-b border-line bg-surface lg:border-r lg:border-b-0">
        <div className="mx-auto max-w-2xl px-5 py-6 sm:px-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Description</p>
          <h1 className="mt-1 font-serif text-[28px] leading-none">Specification excerpts</h1>
          <p className="mt-3 text-[13px] leading-6 text-muted">
            Reference numerals are linked to FIG. 1. Select a numeral here or a block on the sheet.
          </p>
          <div className="mt-8 space-y-8">
            {SPEC_SECTIONS.map((section) => (
              <section key={section.id}>
                <h2 className="font-serif text-xl">{section.title}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="mt-3 font-serif text-[16px] leading-8 text-ink">
                    <LinkedParagraph
                      text={paragraph}
                      active={active}
                      onHover={setHovered}
                      onSelect={pin}
                    />
                  </p>
                ))}
              </section>
            ))}
          </div>
        </div>
      </article>

      <div className="claim-scroll min-h-0 overflow-auto bg-canvas">
        <div className="px-4 py-5 sm:px-6">
          <PatentDrawing active={active} onHover={setHovered} onSelect={pin} />
          <div className="mt-5 border-t border-line pt-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Selected element</p>
            <p className="mt-2 text-[14px]">
              {selected ? (
                <>
                  <span className="font-mono text-prussian">{selected.id}</span> {selected.name}
                </>
              ) : (
                <span className="text-muted">No reference numeral is selected.</span>
              )}
            </p>
            <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
              {COMPONENTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => pin(item.id)}
                  className={`font-mono text-[12px] ${
                    active === item.id ? 'text-prussian underline underline-offset-4' : 'text-muted hover:text-ink'
                  }`}
                >
                  {item.id} {item.short}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function LinkedParagraph({
  text,
  active,
  onHover,
  onSelect,
}: {
  text: string
  active: RefId | null
  onHover: (id: RefId | null) => void
  onSelect: (id: RefId) => void
}) {
  const parts: ReactNode[] = []
  let cursor = 0
  const re = new RegExp(REF_PATTERN)
  let match: RegExpExecArray | null
  while ((match = re.exec(text))) {
    if (match.index > cursor) parts.push(text.slice(cursor, match.index))
    const id = match[1] as RefId
    parts.push(
      <button
        key={`${id}-${match.index}`}
        type="button"
        onClick={() => onSelect(id)}
        onMouseEnter={() => onHover(id)}
        onMouseLeave={() => onHover(null)}
        className={`mx-0.5 font-mono text-[13px] ${
          active === id ? 'text-prussian underline decoration-2 underline-offset-4' : 'text-prussian/80 hover:text-prussian'
        }`}
      >
        {id}
      </button>,
    )
    cursor = match.index + match[0].length
  }
  if (cursor < text.length) parts.push(text.slice(cursor))
  return <>{parts}</>
}
