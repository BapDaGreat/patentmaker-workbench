export function Dossier() {
  return (
    <div className="claim-scroll h-full overflow-auto bg-surface">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-8 sm:px-8 lg:grid-cols-[minmax(0,1.4fr)_280px]">
        <article>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Candidate technical dossier</p>
          <h1 className="mt-2 font-serif text-4xl leading-none sm:text-5xl">Dayle Angelo Peña</h1>
          <p className="mt-4 max-w-2xl text-[16px] leading-7 text-ink">
            Computer science graduate applying for the PatentMaker Software patent-engineer training
            role. This workbench is a staging sample of claim structure, antecedent basis, reference
            numerals, and a problem-solution comparison.
          </p>

          <section className="mt-10 border-t border-line pt-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Education</p>
            <h2 className="mt-2 font-serif text-2xl">Bachelor of Science in Computer Science</h2>
            <p className="mt-2 text-[15px] leading-7">
              Notre Dame of Dadiangas University, General Santos City
            </p>
            <p className="font-mono text-[13px] text-muted">2022–2026 · August 2022 to April 2026</p>
          </section>

          <section className="mt-10 border-t border-line pt-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Technical builds</p>
            <ol className="mt-4">
              <Build
                index="01"
                name="CatchGrade"
                meta="Kotlin · TensorFlow Lite · CameraX · Android"
                href="https://github.com/BapDaGreat/CatchGrade"
                body="Open-source capstone: an on-device Android classifier for skipjack tuna. A camera or gallery image is resized to 224 × 224, normalized, and passed to a local TensorFlow Lite interpreter. The public source runs without a network call. The sample claims in this workbench are a patent-style drafting exercise inspired by that pipeline."
              />
              <Build
                index="02"
                name="ai-news-agent"
                meta="Python · Claude · RSS · Discord webhook"
                href="https://github.com/BapDaGreat/ai-news-agent"
                body="An autonomous pipeline that ingests AI news on a schedule, summarizes the items with a language model, and posts a digest to Discord."
              />
              <Build
                index="03"
                name="bRineLy"
                meta="Full-stack web platform"
                href="https://brinely.info"
                body="A pickleball court booking platform. Players find a club, choose a slot, and book; clubs manage courts and confirmations from a staff dashboard."
              />
            </ol>
          </section>
        </article>

        <aside className="lg:border-l lg:border-line lg:pl-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Record</p>
          <ul className="mt-4 space-y-3 text-[14px]">
            <li>
              <a className="text-prussian hover:underline" href="https://bapdagreat.github.io/portfolio/">
                Portfolio
              </a>
            </li>
            <li>
              <a
                className="text-prussian hover:underline"
                href="https://www.dropbox.com/scl/fi/2wzw2feb21y74pr6a1f2w/RESUME_PENA_OCT_10.pdf?rlkey=sggu5vifnve56w9adpzabnmzr&dl=0"
              >
                Résumé (PDF)
              </a>
            </li>
            <li>
              <a className="text-prussian hover:underline" href="mailto:daylepena@gmail.com">
                daylepena@gmail.com
              </a>
            </li>
          </ul>

          <div className="mt-8 border-t border-line pt-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Role fit</p>
            <ul className="mt-3 space-y-3 text-[14px] leading-6">
              <li>Recent Bachelor of Science in Computer Science.</li>
              <li>Technical English, including claim language.</li>
              <li>Patent interest shown by the claim set, drawing, and prior-art matrix.</li>
              <li>General Santos City, Philippines. Open to the Munich path in the posting.</li>
            </ul>
          </div>

          <p className="mt-8 text-[12px] leading-5 text-muted">
            The claims, documents D1 and D2, and FIG. 1 are demonstration materials. They are not a
            filed application and not a legal opinion.
          </p>
        </aside>
      </div>
    </div>
  )
}

function Build({
  index,
  name,
  meta,
  href,
  body,
}: {
  index: string
  name: string
  meta: string
  href: string
  body: string
}) {
  return (
    <li className="grid gap-2 border-t border-line py-5 sm:grid-cols-[3rem_minmax(0,1fr)]">
      <span className="font-mono text-[12px] text-muted">{index}</span>
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-serif text-xl">{name}</h3>
          <a className="font-mono text-[12px] text-prussian hover:underline" href={href}>
            {href.replace('https://', '')}
          </a>
        </div>
        <p className="mt-1 font-mono text-[11px] text-muted">{meta}</p>
        <p className="mt-2 max-w-2xl text-[14px] leading-6">{body}</p>
      </div>
    </li>
  )
}
