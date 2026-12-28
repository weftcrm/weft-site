// Small, single-stroke interface glyphs on a 24-unit grid.
const paths = {
  tag: 'M3 3h8l10 10-8 8L3 11zM9 8a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z',
  order: 'M4 7h16l1 14H3zM8 9V6a4 4 0 1 1 8 0v3',
  deal: 'M3 19V5m0 14h18M6 15l4-5 4 3 6-7m-5 0h5v5',
  reset: 'M3 4v6h6M3.3 10a9 9 0 1 1 1.1 7',
  redo: 'M16 4l5 5-5 5m5-5H9a6 6 0 0 0 0 12h4',
  undo: 'M8 4 3 9l5 5M3 9h12a6 6 0 0 1 0 12h-4',
  search: 'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-2 6 6 6',
  tickbox: 'M19 11v9H3V4h12M8 11l4 4L22 4',
  quote: 'M4 3h16v18l-4-2-4 2-4-2-4 2zM8 8h8m-8 4h5',
  sliders:
    'M2 7h3m6 0h11M2 17h11m6 0h3M5 7a3 3 0 1 0 6 0 3 3 0 0 0-6 0Zm8 10a3 3 0 1 0 6 0 3 3 0 0 0-6 0Z',
  go: 'M3 12h17m-7-7 7 7-7 7',
  enter: 'M20 5v10H4m6-6-6 6 6 6',
  lock: 'M4 10h16v11H4zM7 10V7a5 5 0 1 1 10 0v3m-5 5v2',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2C6 6 6 18 12 22 18 18 18 6 12 2Z',
  palette: 'M4 20l5-1 12-12-4-4L5 15zM13 7l4 4',
  down: 'M12 3v17m-7-7 7 7 7-7',
  up: 'M12 21V4m-7 7 7-7 7 7',
  download: 'M12 2v13m-5-5 5 5 5-5M4 15v5h16v-5',
  plus: 'M5 12h14M12 5v14',
  close: 'M5 5l14 14m0-14L5 19',
  arrow: 'M6 18 18 6M6 6h12v12',
  contacts:
    'M14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm-12 12a8 6 0 0 1 16 0M17 5a4 4 0 0 1 0 7m2 3q3 1 3 5',
  calendar: 'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M7 14h2m4 0h2M7 17h2',
  roles: 'M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM8 11l3 3 5-5',
  fields: 'M3 4h18v16H3zM3 10h18M9 10v10',
  files: 'M2 5h8l2 3h10v12H2zM2 11h20',
  history: 'M3 11a9 9 0 1 1 1 6M3 5v6h6m3-4v6l4 2',
  box: 'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5m-9 5v10M8 4.5l8.5 5',
  pointer: 'M3 3l18 7-8 3-3 8z',
  agent: 'M2 7c10 0 10 10 20 10M2 12h20M2 17C12 17 12 7 22 7M7 4h10M7 20h10',
  check: 'M4 12l5 5L20 6',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
  moon: 'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z',
  cloud: 'M6 19a5 5 0 0 1-1-10 7 7 0 0 1 13.5 1A4.5 4.5 0 0 1 18 19Z',
  server: 'M3 3h18v7H3zM3 14h18v7H3zM7 6.5h1m-1 11h1',
  desktop: 'M2 4h20v13H2zM8 21h8m-4-4v4',
}
export const icon = (name) =>
  `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`

export function swatch(n) {
  let cells = ''
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 5; j++) {
      if ((i + j * (n + 1)) % 5 < 2) cells += `M${i * 4} ${j * 4}h3v3h-3z`
    }
  }
  return `<svg class="swatch" aria-hidden="true" viewBox="0 0 31 19" fill="currentColor"><path d="${cells}"/></svg>`
}
