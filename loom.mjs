import { icon } from './icons.mjs'

const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('')

export function plate(root, t) {
  const anchors = [
    ['core', t('Core', 'Nucleo'), 'M413 169 510 72H554'],
    ['plugins', t('Plugins', 'Plugin'), 'M490 450 594 554H622'],
    ['ai', t('AI actions', 'Azioni AI'), 'M318 492 206 342H192'],
  ]
  const desc = t(
    'Indigo warp and periwinkle weft form the > in Weft’s logo. An orange thread runs through both.',
    'Ordito indaco e trama pervinca formano il simbolo > del logo di Weft. Un filo arancione li attraversa.',
  )
  return `<figure class="plate">
    <div role="img" aria-label="${desc}">
    ${['core', 'plugins', 'ai'].map((id) => `<img class="${id}" src="${root}${id}-800.webp" srcset="${root}${id}-800.webp 800w, ${root}${id}-1600.webp 1600w" sizes="(max-width: 760px) 96vw, (max-width: 1439px) 52vw, 750px" width="800" height="656" alt="" fetchpriority="high">`).join('')}
    </div>
    <figcaption>
      ${anchors
        .map(([id, label, line]) => {
          const [x, y] = line.slice(1).split(' ')
          return `<a href="#${id}" class="pin ${id}">${label} ${icon('down')}</a>
        <svg class="lead ${id}" viewBox="0 0 800 656" aria-hidden="true">
          <path d="${line}" stroke="white" stroke-width="2.5"/><path d="${line}" stroke="currentColor"/>
          <circle cx="${x}" cy="${y}" r="8" fill="currentColor" stroke="white" stroke-width="3"/>
        </svg>`
        })
        .join('')}
    </figcaption>
  </figure>`
}

// Each horizontal bundle begins at one module. Alternate crossings by
// painting the even and odd warp passes between separate weft strokes.
export function cloth() {
  const warp = repeat(6, (row) => {
    const start = 25 + row * 50
    const end = 40 + row * 44
    const strands = repeat(10, (i) => {
      const edge = start + i - 4
      const y = end - 14 + i * 3
      return `M0 ${edge}C78 ${edge} 68 ${y} 132 ${y}H303C${355 + i * 2} ${y} ${329 + i * 5} ${edge} 422 ${edge}`
    })
    return `<path stroke="url(#warp-${row % 2})" d="${strands}"/>`
  })
  const weft = repeat(5, (col) => {
    const x = 137 + col * 38
    const skip = col % 2 === 0 ? 25 : 69
    let blue = ''
    let orange = ''
    for (let i = 0; i < 10; i++) {
      const strand = `M${x + i * 3} 0v300`
      if (col === 3 && i >= 5 && i <= 7) orange += strand
      else blue += strand
    }
    return `<g stroke-dasharray="${skip} 30 58 30 58 30 58 30">
      <path stroke="url(#weft-${col % 2})" d="${blue}"/>
      ${orange ? `<path stroke="#fc6320" d="${orange}"/>` : ''}
    </g>`
  })
  const gradients = repeat(
    2,
    (even) => `
    <linearGradient id="warp-${even}" gradientUnits="userSpaceOnUse" x1="${150 + 38 * even}" x2="${188 + 38 * even}" spreadMethod="reflect">
      <stop stop-color="#6e7bf2"/><stop offset="1" stop-color="#3038a4"/>
    </linearGradient>
    <linearGradient id="weft-${even}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${84 - 44 * even}" y2="${128 - 44 * even}" spreadMethod="reflect">
      <stop stop-color="#a6b4ff"/><stop offset="1" stop-color="#6979e8"/>
    </linearGradient>`,
  )
  return `<svg class="cloth" viewBox="0 0 422 300" fill="none" stroke-width="2.35" preserveAspectRatio="none" aria-hidden="true"><defs>${gradients}</defs>${warp}<g class="weft">${weft}</g></svg>`
}

// The same fibre positions drive the curves and the stitching at each edge.
const fibreCount = 20
const outerFibre = (fibreCount - 1) / 2
const source = { offset: 76, step: 2.8 }
const gate = { offset: 29, step: 2.6 }
const quote = { offset: 23, step: 2 }
const round = (n) => Math.round(n * 100) / 100
const bundle = (curve) => repeat(fibreCount, (i) => curve(i - outerFibre))

// Return pairs of fibres over the card edge in small blanket stitches.
// Their separate viewport keeps the loops shallow even as the cards move apart.
function stitches(height, edge, { offset, step }) {
  const loops = (kind, side) => {
    const top = height / 2 + side * offset - outerFibre * step
    const turns = repeat(fibreCount / 2, (i) => {
      const y = round(top + i * 2 * step)
      return `M0 ${y}c-6 -2.35 -6 ${round(step - 1.5)} 0 ${step}`
    })
    return `<g class="yarn-${kind}">
      <path class="cord" d="M0 ${round(top)}v${round((fibreCount - 1) * step)}"/>
      <path d="${turns}"/>
    </g>`
  }
  return `<svg class="stitches ${edge}" viewBox="-8 0 16 ${height}" preserveAspectRatio="none">
    ${loops('you', -1)}${loops('ai', 1)}
  </svg>`
}

// Soften the steep slopes where the projected fibres lie closest together.
function tone(section, kind) {
  const braid = section === 'braid'
  const values = braid ? [1, 0.77, 1, 0.77, 1] : [1, 0.89, 0.74, 0.82, 1]
  const stops = values.map((opacity, i) => {
    const lit = braid ? i === 2 : i === 1 || i === 3
    return `<stop offset="${i / 4}" stop-color="${lit ? 'var(--silk)' : 'currentColor'}" stop-opacity="${opacity}"/>`
  })
  return `<linearGradient id="${section}-${kind}" class="yarn-${kind}">${stops.join('')}</linearGradient>`
}

export function threads() {
  const route = (kind, side) => {
    const from = 112 + side * source.offset,
      to = 112 + side * gate.offset
    // Keep the fibres in order at both ends. They fan out between the loops
    // without passing through a common focus that turns into a bright stripe.
    const paths = bundle((i) => {
      const start = round(from + i * source.step)
      const shoulder = round(from + 8 * side + i * 2.15)
      const middle = round((from + to) / 2 + 5 * side + i * 2.15)
      const end = round(to + i * gate.step)
      return `M0 ${start}C77 ${start} 94 ${shoulder} 177 ${middle}S274 ${end} 350 ${end}`
    })
    // Give each route its own viewport so the animated mask spans its full run.
    return `<svg class="bundle yarn-${kind}" viewBox="0 0 350 224" preserveAspectRatio="none">
      <defs>${tone('incoming', kind)}</defs>
      <path stroke="url(#incoming-${kind})" d="${paths}"/>
    </svg>`
  }
  return `<div class="threads" aria-hidden="true">
    ${route('you', -1)}${route('ai', 1)}
    ${stitches(224, 'start', source)}${stitches(224, 'end', gate)}
  </div>`
}

export function outgoing() {
  // Two cubic curves share a horizontal tangent at the middle of the braid.
  const curve = (side, i) => {
    const start = 60 + side * gate.offset,
      middle = 60 - side * 31,
      end = 60 + side * quote.offset
    const y = [
      start + i * gate.step,
      start + i * 3.1,
      middle + i * 2.5,
      middle + i * 2.5,
      middle + i * 2.5,
      end + i * 2.8,
      end + i * quote.step,
    ]
    return y.map((v, j) => `${30 * j} ${round(v)}`)
  }
  const braid = (side) =>
    bundle((i) => {
      const [start, ...points] = curve(side, i)
      return `M${start}C${points.join(' ')}`
    })

  // Hide only the underpass at each crossing. Trace the outside fibres of
  // the upper bundle in opposite directions and cast a narrow shadow.
  const underpass = (name, side, first) => {
    const edge = (i) => curve(side, i).slice(first, first + 4)
    const [start, ...top] = edge(-outerFibre - 0.75)
    const [middle, ...bottom] = edge(outerFibre + 0.75).reverse()
    return `<mask id="${name}" maskUnits="userSpaceOnUse" x="0" y="0" width="180" height="120">
      <rect width="180" height="120" fill="white"/>
      <path d="M${start}C${top.join(' ')}L${middle}C${bottom.join(' ')}Z" fill="black" stroke="#888" stroke-width="8" paint-order="stroke"/>
    </mask>`
  }
  return `<div class="strand" aria-hidden="true">
    <svg class="bundle" viewBox="0 0 180 120" preserveAspectRatio="none">
      <defs>
        ${tone('braid', 'you')}${tone('braid', 'ai')}
        ${underpass('first-turn', -1, 0)}${underpass('second-turn', 1, 3)}
      </defs>
      <path stroke="url(#braid-you)" mask="url(#second-turn)" d="${braid(-1)}"/>
      <path stroke="url(#braid-ai)" mask="url(#first-turn)" d="${braid(1)}"/>
    </svg>
    ${stitches(120, 'start', gate)}${stitches(120, 'end', quote)}
  </div>`
}

export function selvedge(root) {
  return `<img class="selvedge" alt="" loading="lazy" decoding="async" src="${root}selvedge-1440.webp" srcset="${root}selvedge-1440.webp 1440w, ${root}selvedge-2880.webp 2880w" sizes="100vw" width="1440" height="250">`
}
