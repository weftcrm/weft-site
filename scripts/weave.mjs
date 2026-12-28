import { writeFileSync } from 'node:fs'

// Orthographic yarn renderer. Output is raw RGBA for an offline image encoder.
// The close-up views use the same camera and seed. Drawing just one set of
// threads lets the visitor see the parts normally buried at intersections.
const solo = process.argv[3]
const width = solo ? 1600 : 3200,
  height = Math.round(width * 0.82)
const scale = width / 11.48,
  count = width * height
const pixels = Buffer.alloc(count * 4)
// Paint the AI yarn over a continuous weft, so the reveal never exposes a hole.
const ai = Buffer.alloc(count * 4)
const layers = new Uint8Array(count).fill(255)
const depth = new Float32Array(count).fill(-10),
  along = new Float32Array(count),
  across = new Float32Array(count),
  band = new Uint8Array(count).fill(255)
const { min, max, pow, sin, cos, sqrt, abs, PI, exp, round } = Math
const clamp = (x) => max(0, min(1, x))
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
let seed = 15
function random() {
  seed = (16807 * seed) % 2147483647
  return seed / 2147483647
}
const colors = [
  [62, 68, 221],
  [59, 73, 230],
  [57, 63, 209],
  [51, 70, 223],
  [126, 139, 255],
  [116, 136, 255],
  [118, 126, 255],
  [121, 133, 255],
  [255, 101, 17],
]
const start = [-6.35, -6.28, -6.26, -6.29, -6.4, -6.26, -6.2, -6.29]
// t follows the length of one tape and s runs across its width. Switching
// the sign of the lift puts the warp over the weft, then under it. Ease out
// to freely hanging ends on the open side of the >.
function point(b, t, s) {
  const r = (b % 4) - 1.5,
    sign = b < 4 ? 1 : -1,
    phase = b * 1.52
  const edge = max(0, (-1.6 - t) / 4)
  const lateral = r + s * (1 + 0.07 * edge) + edge ** 2 * (-0.071 * r + 0.1 * cos(phase))
  const lift = sign * sin(PI * t) * sin(PI * r)
  let z = 0.236 * lift * (1 - smooth((-t - 1.5) / 1.1))
  z +=
    edge ** 2 * (-0.36 * sin(phase * 0.64) + 0.56 * s * cos(phase)) +
    0.23 * sin(1.6 * edge + phase) * edge
  z += 0.484 * cos((t + lateral) * 1.17) + 0.44 * sin(sign * (t - lateral) * 0.91)
  z += 0.07 * edge + 0.105 * cos(s * 3.4) - 0.045 * pow(abs(s) / 0.445, 11)
  const x = 0.819 * (t + lateral)
  const y = 0.497 * sign * (t - lateral) - 0.49 * z
  return [width * 0.654 + scale * x, height * 0.503 + scale * y, z, t, s]
}
// Stamp the lit cross-section of a filament along its centreline, keeping the
// closest surface at every pixel so strands can trade places at crossings.
function triangle(b, a, c, d) {
  const x1 = c[0] - a[0],
    x2 = d[0] - a[0],
    y1 = c[1] - a[1],
    y2 = d[1] - a[1]
  const inverse = 1 / (x1 * y2 - x2 * y1)
  const left = max(0, Math.ceil(min(a[0], c[0], d[0]))),
    right = min(width - 1, max(a[0], c[0], d[0]))
  for (
    let j = max(0, Math.ceil(min(a[1], c[1], d[1])));
    j <= min(height - 1, max(a[1], c[1], d[1]));
    j++
  ) {
    for (let i = left; i <= right; i++) {
      const m = ((i - a[0]) * y2 - (j - a[1]) * x2) * inverse
      const p = ((j - a[1]) * x1 - (i - a[0]) * y1) * inverse
      const q = 1 - m - p
      if (m < 0 || p < 0 || q < 0) continue
      const k = j * width + i,
        z = q * a[2] + m * c[2] + p * d[2]
      if (z <= depth[k]) continue
      depth[k] = z
      band[k] = b
      along[k] = q * a[3] + m * c[3] + p * d[3]
      across[k] = q * a[4] + m * c[4] + p * d[4]
    }
  }
}
// Sweep a curved mesh per fibre. A fixed seed keeps the cut edges repeatable.
for (let b = 0; b < 8; b++)
  for (let strand = 0; strand < 46; strand++) {
    const run = random(),
      rise = random(),
      phase = 6.28 * random()
    const first = -0.114 * pow(run, 2) - 0.036 * random(),
      last = 0.052 * rise

    if (solo && (solo === 'core') !== b < 4) continue
    let previous = []
    for (let i = 0; i <= 600; i++) {
      const current = []
      for (let j = 0; j <= 6; j++) {
        const a = j / 6 - 0.5
        const s = ((strand + 0.5 + a * 1.18) / 46 - 0.5) * 0.903
        const begin = start[b] + s * 0.055 * sin(b) + 0.045 * sin(2 * s + b) + first
        const end = 2 + 0.042 + last
        const t = begin + ((end - begin) * i) / 600
        const envelope = pow(clamp((-4.2 - t) / 2.3), 3)
        current[j] = point(b, t, s + 0.0085 * envelope * sin(phase) + sin(t * 16 + phase) * 0.00056)
        current[j][2] +=
          0.009 * sqrt(max(0, 1 - 4 * a * a)) + 0.002 * run + 0.014 * envelope * cos(phase)
        if (i * j) {
          triangle(b, previous[j - 1], previous[j], current[j])
          triangle(b, current[j], previous[j - 1], current[j - 1])
        }
      }
      previous = current
    }
  }
// Sample the horizon around each pixel. A raised thread casts its own
// directional shadow on the lower yarn without a second geometry pass.
const rays = Array.from({ length: 12 }, (_, i) => {
  const a = (PI * i) / 6
  const strength = (1 - 0.45 * cos(a) - 0.65 * sin(a)) / 12
  const samples = []
  for (let r = scale * 0.025; r < scale * 1.9; r *= 1.82)
    samples.push([round(r * cos(a)) + width * round(r * sin(a)), scale / r])
  return { strength, samples }
})
function occlusion(k) {
  let total = 0
  for (const { strength, samples } of rays) {
    let slope = 0
    for (const [off, r] of samples)
      if (depth[k + off] > depth[k]) slope = max(slope, (depth[k + off] - depth[k]) * r)
    total += (strength * slope) / sqrt(1 + slope * slope)
  }
  return total
}
// A neighbour in a different tape contributes shade but not surface slope.
function gradient(k, d) {
  const v = depth[k]
  const a = band[k] === band[k + d] ? depth[k + d] - v : null,
    b = band[k] === band[k - d] ? v - depth[k - d] : null
  return a == null ? (b ?? 0) : b == null ? a : (a + b) * 0.5
}
// Add silk highlights from the depth gradients and weave texture in the
// surface's own coordinates so it follows every bend.
for (let k = 0; k < count; k++) {
  if (band[k] === 255) continue
  const t = along[k],
    s = across[k],
    b = band[k],
    orange = solo !== 'plugins' && b === 6 && (abs(s + 0.105) < 0.121 || abs(s - 0.083) < 0.021)
  const color = colors[b]
  const shadow = occlusion(k)
  const dx = gradient(k, 1) * scale,
    dy = gradient(k, width) * scale
  const inverse = 1 / sqrt(dx * dx + dy * dy + 1)
  const light = clamp((0.15 * dx + 0.47 * dy + 0.72) * inverse)
  const spec = clamp((0.1 * dx + 0.21 * dy + 0.965) * inverse)
  const v = s * 26 + 0.035 * sin(10 * t),
    u = t * 21
  const weave =
    0.12 * sin(2 * PI * v) +
    0.067 * sin(2 * PI * u) * cos(PI * v) +
    0.038 * sin(PI * (v + u)) +
    0.077 * sin(11 * PI * v)
  const texture = weave + (random() - 0.5) * 0.17
  const lightness = (0.894 + 0.6 * light) * (1 + texture)
  const brightness = lightness * exp(-1.6 * shadow)
  const highlight = (62 * pow(spec, 14) + 40 * pow(1 - inverse, 2)) * exp(-shadow)
  for (let c = 0; c < 3; c++) pixels[k * 4 + c] = min(255, color[c] * brightness + highlight)
  pixels[k * 4 + 3] = 255
  layers[k] = b < 4 ? 0 : 1
  if (orange) {
    for (let c = 0; c < 3; c++)
      ai[k * 4 + c] = min(
        255,
        colors[8][c] * lightness * exp(-1.28 * shadow) * 1.13 + highlight * 0.55,
      )
    ai[k * 4 + 3] = 255
  }
}

// Dimming masks retain the full silhouette so the crops stay aligned.
// Here the masks live in the colour layers themselves. A small overlap under
// the upper layer avoids white seams when a browser resamples each image.
const path = process.argv[2] + '/' + (solo ? 'solo-' : '')
if (!solo || solo === 'ai') writeFileSync(path + 'ai.rgba', ai)
for (const [id, name] of ['core', 'plugins'].entries()) {
  if (solo && name !== solo) continue
  const rgba = Buffer.from(pixels)
  const bleed = [1, -1, width, -width, 2, -2, width * 2, -width * 2, 3, -3, width * 3, -width * 3]
  for (let k = 0; k < count; k++) {
    if (layers[k] === 255 || layers[k] === id) continue
    const near = layers[k] > id && bleed.find((offset) => layers[k + offset] === id)
    if (near) {
      for (let c = 0; c < 3; c++) rgba[k * 4 + c] = pixels[(k + near) * 4 + c]
    } else rgba[k * 4 + 3] = 0
  }
  writeFileSync(path + name + '.rgba', rgba)
}
