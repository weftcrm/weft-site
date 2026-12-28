// Woven selvedge. Sample the front and back faces of a twisting strip.
const scale = 4,
  width = 1440 * scale,
  height = 250 * scale
const pixels = Buffer.alloc(width * height * 4)
let seed = 19
function noise() {
  seed = (16807 * seed) % 2147483647
  return seed / 2147483647 - 0.5
}
const { sin, cos, asin, tanh, abs, PI, floor, min, max, pow, sqrt, hypot, exp } = Math
const center = (u) => 130 - 34 * cos((u - 0.5) * PI * 4.1) + 10 * sin((u - 0.5) * PI * 3.2)

// Ease the reversal through the middle without a jump in angular acceleration.
function twist(u) {
  const phase = sin((u - 0.533) * PI * 1.1)
  return 3.68 * phase * phase * tanh(16 * phase) - 0.14
}

function text(x, y) {
  x = 1.2 * floor((x - y * 0.03) / 1.2) + 0.6
  y = 1.2 * floor(y / 1.2) + 0.6
  y += 2
  // The angle, stem widths and tight advances follow the monospace wordmark.
  if (x >= -82 && x < -57) return abs(abs(y - 4) - (-58 - x) * 0.47) < 3.15
  if (x >= -45 && x < -13) {
    const u = abs(x + 29)
    if (y < -11 || y > 19) return false
    return abs(u - (13 - 0.173 * (y + 11))) < 3.25 || (y >= 0 && abs(u - (2.1 + 0.23 * y)) < 3.05)
  }
  if (x >= -9 && x < 20) {
    const p = x - 5.5,
      q = y - 4
    const side = Math.hypot(p * 1.1, q)
    return (
      (abs(side - 12.8) < 3.15 && (q < 2 || p < 4 || q > 9) && !(q > 0 && p > 10)) ||
      (abs(q) < 2.5 && p < 13 && p > -12)
    )
  }
  if (x >= 23 && x < 48) {
    return (
      (x > 30 && x < 37 && y >= -13 && y < 19) ||
      (y < -10 &&
        ((x < 39 && abs(Math.hypot(x - 41, y + 11) - 7.7) < 3.35) ||
          (x >= 39 && abs(y + 18.5) < 3.35))) ||
      (y >= -11 && y < -5)
    )
  }
  if (x >= 51 && x < 77) {
    return (
      (x >= 59 && x < 66 && y >= -19 && y < 8) ||
      (y >= -11 && y < -5) ||
      (y >= 8 &&
        ((x < 70 && abs(Math.hypot(x - 70, y - 8) - 7.6) < 3.35) ||
          (x >= 70 && abs(y - 15.5) < 3.3)))
    )
  }
  return false
}

// Cross-section in the original 1440 × 250 artwork. The rolled edge has a
// finite radius even when the broad face points directly away from the viewer.
const halfWidth = 55.25,
  radius = 17,
  outerLane = 41
const front = [63, 77, 217],
  reverse = [57, 69, 190],
  binding = [51, 60, 158],
  orange = [255, 111, 31],
  white = [255, 255, 255]
const mix = (a, b, t) => a + (b - a) * t
function smooth(value) {
  const t = max(0, min(1, value))
  return t * t * (3 - 2 * t)
}
function twill(a, b) {
  return 0.135 * sin(2 * b) + 0.19 * cos(a + b) + 0.135 * cos(2 * a - b)
}

// Project the warp as a helix. The two lanes roll together, opening out
// slightly around the binding before exchanging sides on the reverse.
function yarn(lane, halfSize, span, c, depth) {
  const offset = c * (lane + (lane - outerLane) * depth)
  const angle = asin(offset / span)
  const arc = (halfSize * (1 + 0.3 * depth ** 3)) / sqrt(halfWidth ** 2 - lane ** 2)
  return { offset, start: span * sin(angle - arc), end: span * sin(angle + arc) }
}

// Each source pixel spans a quarter of a design pixel. Integrate the part
// inside the interval to keep shallow edges smooth, even at twice the size.
function coverage(p, start, end) {
  const half = 0.5 / scale
  return scale * max(0, min(p + half, end) - max(p - half, start))
}

for (let i = 0; i < width; i++) {
  const u = (i + 0.5) / width
  const x = (u - 0.5) * 1440
  const angle = twist(u)
  const c = cos(angle),
    s = sin(angle)
  const cy = center(u)
  const grad = (145 * (center(u + 0.0001) - center(u - 0.0001))) / 40
  const warp = noise()
  const a = (PI * x) / 1.25

  // Cosine squared brings the width to its minimum with zero slope.
  // The same rotation drives both the surface normal and the orange yarns.
  const depth = s * s
  const turn = depth ** 3
  const span = radius + (halfWidth - radius) * c * c * (1 + 0.4 * depth)
  const projection = hypot(halfWidth * c, radius * depth)
  const along = (halfWidth * c) / projection,
    across = (radius * depth) / projection
  const sheen = 27 * pow(max(0, cos(angle - 0.35)), 11)
  const base = 1 - 0.05 * (1 - c) + 0.31 * sin(angle + 0.26) + 0.224 * sin(21 * u + 2.52)

  const thick = yarn(outerLane, 2.6, span, c, depth)
  const thin = yarn(35, 0.92, span, c, depth)
  const start = min(thick.start, thin.start)
  const end = max(thick.end, thin.end)
  const gapStart = min(thick.end, thin.end)
  const gapEnd = max(thick.start, thin.start)
  const pitch = 1.22 * hypot(c, 0.74 * s)

  for (let j = floor(scale * (cy - span)); j <= scale * (cy + span); j++) {
    const p = (j + 0.5) / scale - cy
    const v = max(-1, min(1, p / span))

    // Invert the projection on the near half of the section. The sign of
    // face distinguishes front from reverse. The normal lights the rolled hem.
    const z = sqrt(1 - v * v)
    const q = along * v + across * z
    const face = along * z - across * v
    const facing = smooth((face + 0.24) / 0.48)
    const ny = (q * c) / halfWidth - (face * depth) / radius
    const nz = (q * depth) / halfWidth + (face * c) / radius
    const topLight = -ny / hypot(ny, nz)
    const y = v * halfWidth
    const flat = (base + y * along * 0.0037 * s) * (0.98 - 0.15 * abs(grad))
    const roll = 0.97 + 0.1 * s - 0.12 * v + 0.36 * topLight + 0.23 * (facing - 0.5)
    const rim = 0.22 * exp(-((face - 0.21) ** 2) / 0.03) - 0.16 * exp(-(face ** 2) / 0.02)
    const light = mix(flat, roll + rim, turn)

    // Blend opposite twill directions instead of squeezing the pattern
    // through zero pitch, which produced moiré beside the old crossings.
    const b = (PI * (p - thick.offset)) / pitch
    const weave = 0.11 * cos(2 * a) + mix(twill(a, -b), twill(a, b), facing)
    const texture = 1 + weave + warp * 0.072 + noise() * 0.155
    const edge = abs(y)
    const band = edge > 49.2 || abs(edge - 46.38) < 0.6
    // Subtract only the space between the yarns. Where their projections
    // overlap, the helix and its twill remain continuous across the fold.
    const stripe = coverage(p, start, end) - coverage(p, gapStart, gapEnd)
    const color = text(x, y) ? white : band ? binding : null
    const dye = mix(light, 1, 0.39 - 0.12 * turn) * (1 - 0.18 * turn * exp(-(face ** 2) / 0.026))
    const k = (j * width + i) * 4
    for (let n = 0; n < 3; n++) {
      const value = color ? color[n] : mix(reverse[n], front[n], facing)
      const lit = mix(value * light, orange[n] * dye, stripe)
      pixels[k + n] = min(255, max(0, (lit + sheen) * texture))
    }
    pixels[k + 3] = Math.round(255 * coverage(p, -span, span))
  }
}
process.stdout.write(pixels)
