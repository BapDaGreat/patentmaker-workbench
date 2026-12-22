import { PRIOR_ART, PROBLEM_SOLUTION, type Disclosure } from '../data/invention'

const LABEL: Record<Disclosure, string> = {
  disclosed: 'Disclosed',
  partial: 'Partial',
  distinguishing: 'Distinguishing',
}

const TONE: Record<Disclosure, string> = {
  disclosed: 'text-ok',
  partial: 'text-amber',
  distinguishing: 'text-prussian',
}

export function PriorArtMatrix() {
  return (
    <div className="claim-scroll h-full overflow-auto bg-surface">
      <div className="mx-auto max-w-6xl px-5 py-6 sm:px-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Comparison</p>
        <h1 className="mt-1 font-serif text-[28px] leading-none">Prior art matrix</h1>
        <p className="mt-3 max-w-2xl text-[14px] leading-6 text-muted">
          Element-by-element comparison of the sample claims against two demonstration documents.
        </p>

        <div className="mt-6 grid gap-6 border-y border-line py-4 md:grid-cols-2">
          <DocLine id={PRIOR_ART.d1.id} title={PRIOR_ART.d1.title} cite={PRIOR_ART.d1.cite} />
          <DocLine id={PRIOR_ART.d2.id} title={PRIOR_ART.d2.title} cite={PRIOR_ART.d2.cite} />
        </div>

        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line-strong">
                <th className="py-3 pr-6 text-[12px] font-medium">Feature</th>
                <th className="py-3 pr-6 font-mono text-[11px] font-medium text-muted">Claim</th>
                <th className="py-3 pr-6 text-[12px] font-medium">D1</th>
                <th className="py-3 text-[12px] font-medium">D2</th>
              </tr>
            </thead>
            <tbody>
              {PRIOR_ART.rows.map((row) => (
                <tr key={row.feature} className="border-b border-line align-top">
                  <td className="py-4 pr-4 text-[14px] leading-6">{row.feature}</td>
                  <td className="py-4 pr-4 font-mono text-[12px] text-prussian">{row.claim}</td>
                  <td className="py-4 pr-4">
                    <Status value={row.d1} />
                    <p className="mt-1 text-[13px] leading-5 text-muted">{row.d1Note}</p>
                  </td>
                  <td className="py-4">
                    <Status value={row.d2} />
                    <p className="mt-1 text-[13px] leading-5 text-muted">{row.d2Note}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <section className="mt-10 max-w-3xl pb-10">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
            EPO problem-solution approach
          </p>
          <h2 className="mt-1 font-serif text-2xl">Technical problem and inventive step</h2>
          <dl className="mt-5 space-y-5">
            <Note term="Closest prior art" text={PROBLEM_SOLUTION.closest} />
            <Note term="Distinguishing features" text={PROBLEM_SOLUTION.distinguishing} />
            <Note term="Objective technical problem" text={PROBLEM_SOLUTION.problem} />
            <Note term="Inventive step" text={PROBLEM_SOLUTION.step} />
          </dl>
        </section>
      </div>
    </div>
  )
}

function DocLine({ id, title, cite }: { id: string; title: string; cite: string }) {
  return (
    <div>
      <p className="font-mono text-[12px] text-prussian">{id}</p>
      <h2 className="mt-1 font-serif text-xl">{title}</h2>
      <p className="mt-1 text-[13px] leading-5 text-muted">{cite}</p>
    </div>
  )
}

function Status({ value }: { value: Disclosure }) {
  return <p className={`font-mono text-[11px] uppercase tracking-[0.08em] ${TONE[value]}`}>{LABEL[value]}</p>
}

function Note({ term, text }: { term: string; text: string }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-6">
      <dt className="text-[13px] font-medium">{term}</dt>
      <dd className="text-[14px] leading-7 text-ink">{text}</dd>
    </div>
  )
}
