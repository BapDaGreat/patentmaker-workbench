export type MarkKind = 'intro' | 'reference' | 'missing' | 'vague'

export interface TextMark {
  start: number
  end: number
  kind: MarkKind
  text: string
  claim: number
  note?: string
  chainId?: string
}

export interface Finding {
  id: string
  severity: 'error' | 'warning' | 'ok'
  claim: number
  title: string
  detail: string
  suggestion: string
  start: number
  end: number
}

export interface ParsedClaim {
  number: number
  text: string
  start: number
  end: number
  parent: number | null
  preamble: string
  body: string
}

export interface Analysis {
  claims: ParsedClaim[]
  marks: TextMark[]
  findings: Finding[]
}

const STOP = new Set([
  'a',
  'an',
  'the',
  'said',
  'and',
  'or',
  'of',
  'to',
  'for',
  'on',
  'in',
  'by',
  'from',
  'with',
  'without',
  'into',
  'as',
  'at',
  'while',
  'when',
  'wherein',
  'that',
  'which',
  'who',
  'whom',
  'whose',
  'configured',
  'comprising',
  'comprises',
  'comprise',
  'is',
  'are',
  'be',
  'being',
  'been',
  'stored',
  'trained',
  'generated',
  'produced',
  'associated',
  'further',
  'stores',
  'disconnected',
  'before',
  'after',
  'via',
  'using',
  'having',
  'including',
  'assigns',
  'assign',
  'execute',
  'executes',
  'present',
  'presents',
  'capture',
  'captures',
  'resize',
  'resizes',
  'normalize',
  'correct',
  'corrects',
  'one',
])

const VAGUE: { term: string; suggestion: string }[] = [
  {
    term: 'substantially',
    suggestion:
      'Replace “substantially” with a structural or numerical limitation, or delete it. Article 84 EPC requires the claim to define the matter for which protection is sought in clear terms.',
  },
  {
    term: 'essentially',
    suggestion:
      'Replace “essentially” with a defined structural feature. Relative wording leaves the claim boundary uncertain.',
  },
  {
    term: 'approximately',
    suggestion:
      'State the permitted range expressly, for example a pixel size or a tolerance, rather than “approximately”.',
  },
  {
    term: 'about',
    suggestion:
      'If “about” qualifies a value, replace it with the value or with a closed numerical range.',
  },
  {
    term: 'fast',
    suggestion:
      'Replace “fast” with a measurable condition, such as completion of inference on the processor without a network call, or delete the adverb.',
  },
  {
    term: 'quickly',
    suggestion:
      'Replace “quickly” with a defined processing condition. Speed adjectives are unclear under Article 84 EPC.',
  },
  {
    term: 'efficient',
    suggestion:
      'Replace “efficient” with the technical feature that produces the effect, rather than the result word itself.',
  },
  {
    term: 'suitable',
    suggestion:
      'Replace “suitable” with the structure or configuration that makes the element fit for the stated purpose.',
  },
  {
    term: 'preferably',
    suggestion:
      'Optional wording such as “preferably” does not limit the claim. Move the feature into a dependent claim or delete it.',
  },
  {
    term: 'optionally',
    suggestion:
      '“Optionally” leaves the feature outside the claimed combination. Recite the feature as a required element of a dependent claim.',
  },
  {
    term: 'user-friendly',
    suggestion:
      'Replace “user-friendly” with the interface feature that is actually provided.',
  },
  {
    term: 'robust',
    suggestion:
      'Replace “robust” with the technical measure that produces the reliability, or delete the adjective.',
  },
  {
    term: 'optimal',
    suggestion:
      '“Optimal” is a result term. Recite the configuration that is actually claimed.',
  },
  {
    term: 'high quality',
    suggestion:
      'Replace “high quality” with the class labels or the measured criterion used by the classifier.',
  },
]

interface NounHit {
  article: string
  phrase: string
  start: number
  end: number
  role: 'intro' | 'reference'
}

function normalize(phrase: string): string {
  return phrase
    .toLowerCase()
    .replace(/\(\s*\d+\s*\)/g, ' ')
    .replace(/[^a-z0-9×.\-\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function skipNumeral(text: string, index: number): number {
  const slice = text.slice(index)
  const match = slice.match(/^\s*\(\s*\d+\s*\)/)
  return match ? index + match[0].length : index
}

function readNounPhrase(text: string, from: number): { phrase: string; end: number } | null {
  let i = from
  while (i < text.length && /\s/.test(text[i] ?? '')) i += 1
  const start = i
  const words: string[] = []

  while (i < text.length) {
    i = skipNumeral(text, i)
    while (i < text.length && /\s/.test(text[i] ?? '')) i += 1
    if (i >= text.length) break
    const ch = text[i] ?? ''
    if (/[,.;:]/.test(ch)) break

    const wordMatch = text.slice(i).match(/^[A-Za-z0-9][A-Za-z0-9\-×]*/)
    if (!wordMatch) break
    const word = wordMatch[0]
    const lower = word.toLowerCase()

    if (words.length > 0 && STOP.has(lower)) break
    if (words.length === 0 && STOP.has(lower) && lower !== 'plurality') break

    words.push(word)
    i += word.length

    if (lower === 'plurality') {
      const ofMatch = text.slice(i).match(/^\s+of\b/i)
      if (ofMatch) {
        words.push('of')
        i += ofMatch[0].length
        continue
      }
    }
  }

  if (words.length === 0) return null
  const phrase = words.join(' ')
  const consumed = text.slice(start, i)
  const trimmed = consumed.replace(/\s+$/g, '')
  return { phrase, end: start + trimmed.length }
}

function collectNouns(text: string, offset: number): NounHit[] {
  const hits: NounHit[] = []
  const re = /\b(a|an|the|said)\s+/gi
  let match: RegExpExecArray | null
  while ((match = re.exec(text))) {
    const article = match[1] ?? ''
    const np = readNounPhrase(text, match.index + match[0].length)
    if (!np) continue
    const role = /^(the|said)$/i.test(article) ? 'reference' : 'intro'
    hits.push({
      article,
      phrase: np.phrase,
      start: offset + match.index,
      end: offset + np.end,
      role,
    })
    re.lastIndex = Math.max(re.lastIndex, np.end)
  }
  return hits
}

export function parseClaims(source: string): ParsedClaim[] {
  const claims: ParsedClaim[] = []
  const re = /(?:^|\n)\s*(\d+)\.\s+/g
  const starts: { number: number; index: number; bodyStart: number }[] = []
  let match: RegExpExecArray | null
  while ((match = re.exec(source))) {
    starts.push({
      number: Number(match[1]),
      index: match.index + (match[0].startsWith('\n') ? 1 : 0),
      bodyStart: match.index + match[0].length,
    })
  }

  for (let i = 0; i < starts.length; i += 1) {
    const current = starts[i]
    if (!current) continue
    const end = i + 1 < starts.length ? (starts[i + 1]?.index ?? source.length) : source.length
    const text = source.slice(current.bodyStart, end).trim()
    const parentMatch = text.match(/\bof\s+(?:any\s+one\s+of\s+)?claims?\s+(\d+)/i)
    const split = text.split(/comprising\s*:/i)
    claims.push({
      number: current.number,
      text,
      start: current.bodyStart,
      end,
      parent: parentMatch ? Number(parentMatch[1]) : null,
      preamble: (split[0] ?? text).trim(),
      body: (split[1] ?? '').trim(),
    })
  }
  return claims
}

function matchesAntecedent(reference: string, introduced: string): boolean {
  const ref = normalize(reference)
  const intro = normalize(introduced)
  if (!ref || !intro) return false
  if (ref === intro) return true
  if (intro.endsWith(` ${ref}`)) return true
  if (ref.endsWith(` ${intro}`)) return true
  return false
}

export function analyzeClaims(source: string): Analysis {
  const claims = parseClaims(source)
  const marks: TextMark[] = []
  const findings: Finding[] = []
  const introducedByClaim = new Map<number, { phrase: string; chainId: string }[]>()

  const ancestors = (claim: ParsedClaim): { phrase: string; chainId: string }[] => {
    const bag: { phrase: string; chainId: string }[] = []
    const seen = new Set<number>()
    let cursor: ParsedClaim | undefined = claim
    while (cursor) {
      if (seen.has(cursor.number)) break
      seen.add(cursor.number)
      bag.push(...(introducedByClaim.get(cursor.number) ?? []))
      if (cursor.parent == null) break
      cursor = claims.find((item) => item.number === cursor?.parent)
    }
    return bag
  }

  for (const claim of claims) {
    const localIntro: { phrase: string; chainId: string }[] = []
    const nouns = collectNouns(source.slice(claim.start, claim.end), claim.start)
    const available = () => [...ancestors(claim), ...localIntro]

    for (const noun of nouns) {
      if (noun.role === 'intro') {
        const chainId = `chain-${noun.start}`
        localIntro.push({ phrase: noun.phrase, chainId })
        marks.push({
          start: noun.start,
          end: noun.end,
          kind: 'intro',
          text: source.slice(noun.start, noun.end),
          claim: claim.number,
          chainId,
        })
        continue
      }

      const match = [...available()]
        .reverse()
        .find((item) => matchesAntecedent(noun.phrase, item.phrase))
      const found = Boolean(match)
      marks.push({
        start: noun.start,
        end: noun.end,
        kind: found ? 'reference' : 'missing',
        text: source.slice(noun.start, noun.end),
        claim: claim.number,
        chainId: match?.chainId,
        note: found
          ? undefined
          : `No earlier introduction of “${noun.phrase}” was found in claim ${claim.number} or its parent claims.`,
      })

      if (!found) {
        findings.push({
          id: `antecedent-${claim.number}-${noun.start}`,
          severity: 'error',
          claim: claim.number,
          title: `Missing antecedent basis for “${noun.phrase}”`,
          detail: `Claim ${claim.number} refers to “the ${noun.phrase}” before that element has been introduced with “a” or “an”.`,
          suggestion: `Introduce the element first, for example “a ${noun.phrase}”, and only then refer to “the ${noun.phrase}”. Under Article 84 EPC and the EPO Guidelines F-IV, 4.5, a claim must be clear, including clear antecedent references.`,
          start: noun.start,
          end: noun.end,
        })
      }
    }

    introducedByClaim.set(claim.number, localIntro)

    const claimText = source.slice(claim.start, claim.end)
    for (const vague of VAGUE) {
      const vagueRe = new RegExp(`\\b${vague.term.replace(' ', '\\s+')}\\b`, 'gi')
      let vagueMatch: RegExpExecArray | null
      while ((vagueMatch = vagueRe.exec(claimText))) {
        const start = claim.start + vagueMatch.index
        const end = start + vagueMatch[0].length
        marks.push({
          start,
          end,
          kind: 'vague',
          text: vagueMatch[0],
          claim: claim.number,
        })
        findings.push({
          id: `vague-${claim.number}-${start}`,
          severity: 'warning',
          claim: claim.number,
          title: `Unclear term “${vagueMatch[0]}”`,
          detail: `Claim ${claim.number} uses “${vagueMatch[0]}”, which does not fix a technical boundary.`,
          suggestion: vague.suggestion,
          start,
          end,
        })
      }
    }
  }

  if (claims.length === 0) {
    findings.push({
      id: 'no-claims',
      severity: 'error',
      claim: 0,
      title: 'No numbered claims found',
      detail: 'The editor text does not contain a claim that starts with a number and a period, such as “1.”.',
      suggestion: 'Restore the numbered claim set, or type claims in the form “1. A system comprising: …”.',
      start: 0,
      end: 0,
    })
  } else if (findings.length === 0) {
    findings.push({
      id: 'clean',
      severity: 'ok',
      claim: 1,
      title: 'No antecedent-basis or clarity flags',
      detail: 'Each “the” / “said” reference resolves to an earlier introduction, and no listed unclear terms were found.',
      suggestion: 'A filing draft would still be checked against the description and the drawings for support under Article 84 EPC.',
      start: 0,
      end: 0,
    })
  }

  marks.sort((a, b) => a.start - b.start || a.end - b.end)
  return { claims, marks, findings }
}

export function applyFindingFix(source: string, finding: Finding): string {
  if (finding.end <= finding.start) return source

  if (finding.severity === 'error') {
    const slice = source.slice(finding.start, finding.end)
    const fixed = slice.replace(/^(the|said)\b/i, 'a')
    if (fixed === slice) return source
    return source.slice(0, finding.start) + fixed + source.slice(finding.end)
  }

  if (finding.severity === 'warning') {
    if (source.includes(' in a substantially fast manner')) {
      return source.replace(' in a substantially fast manner', '')
    }
    const term = source.slice(finding.start, finding.end)
    if (/^substantially\s*$/i.test(term) || /^fast$/i.test(term)) {
      let end = finding.end
      if (source[finding.start - 1] === ' ') {
        return source.slice(0, finding.start - 1) + source.slice(end)
      }
      return source.slice(0, finding.start) + source.slice(end)
    }
  }

  return source
}

export function claimElements(claim: ParsedClaim): string[] {
  if (!claim.body) return []
  return claim.body
    .split(/;|\n/)
    .map((part) => part.replace(/^\s*and\b\s*/i, '').replace(/\.$/, '').trim())
    .filter(Boolean)
}
