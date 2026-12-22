import { useState } from 'react'
import { ClaimWorkbench } from './components/ClaimWorkbench'
import { Dossier } from './components/Dossier'
import { Mark } from './components/Mark'
import { PriorArtMatrix } from './components/PriorArtMatrix'
import { SpecFigure } from './components/SpecFigure'

const TABS = [
  { id: 'claims', label: 'Claims' },
  { id: 'spec', label: 'Specification' },
  { id: 'art', label: 'Prior art' },
  { id: 'dossier', label: 'Dossier' },
] as const

type TabId = (typeof TABS)[number]['id']

export default function App() {
  const [tab, setTab] = useState<TabId>('claims')

  return (
    <div className="flex h-dvh flex-col bg-canvas text-ink">
      <header className="shrink-0 border-b border-white/10 bg-nav text-white">
        <div className="flex h-12 items-center gap-3 px-3 sm:px-4">
          <Mark />
          <div className="hidden min-w-0 sm:block">
            <p className="text-[13px] font-medium tracking-tight">Claim Workbench</p>
            <p className="font-mono text-[10px] text-white/45">EPO practice · CatchGrade sample</p>
          </div>

          <nav
            className="ml-auto flex items-center rounded-md bg-white/6 p-0.5 sm:ml-4"
            aria-label="Workbench sections"
          >
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`rounded-[5px] px-2 py-1 text-[12px] whitespace-nowrap sm:px-3 ${
                  tab === item.id ? 'bg-white text-nav' : 'text-white/70 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
        <p className="border-t border-white/8 px-3 py-1.5 font-mono text-[10px] leading-4 text-white/55 sm:px-4">
          Staging Concept & Technical Showcase for PatentMaker Software · Built by Dayle Angelo Peña
        </p>
      </header>

      <main className="min-h-0 flex-1 overflow-hidden">
        {tab === 'claims' ? <ClaimWorkbench /> : null}
        {tab === 'spec' ? <SpecFigure /> : null}
        {tab === 'art' ? <PriorArtMatrix /> : null}
        {tab === 'dossier' ? <Dossier /> : null}
      </main>
    </div>
  )
}
