# Weft website

Run `npm start` with Node.js 20 or later. This builds the site and starts a local preview at [127.0.0.1:4173](http://127.0.0.1:4173/) with [Italian at /it/](http://127.0.0.1:4173/it/). No package installation is needed. Set `PORT` to change the preview port. Stop the server with Ctrl+C.

## Design

The `>` from the wordmark is woven from three layers. The core is the warp, plugins are the weft and the orange thread represents AI actions. Hover or focus a label to see how its threads cross the others. Follow the label to the corresponding part of the page.

Visitors can try an action directly below the weave. The activity list, draft quotes, permission diagram, Sales switch and command palette share one local example. Switch off permission to create quotes, then try both paths in the diagram. Neither can create a draft. Switch off Sales and activities still work. Turning Sales back on reveals the existing drafts.

The action log supports undo and redo. The permission switch and theme settings stay independent of that history. Redo checks the current permission before restoring a quote. AI is simulated in the browser. The demo sends and saves no data. Reloading or switching languages starts a new example.

## Keyboard

Open **Actions** with Command+K or Ctrl+K. Press a shortcut, use the arrow keys and Enter, or press `/` to search. Escape closes the palette.

| Key | Action |
| --- | --- |
| T | Complete or reopen the selected activity |
| N | Add an activity |
| Q / A | Draft a quote yourself or ask AI |
| Z / Y | Undo or redo a CRM action |
| S | Enable or disable Sales |
| P | Allow or deny quote creation |
| C / D | Cycle the action colour or toggle dark mode |
| L | Switch language |
| 1–6 | Jump to the demo, AI actions, core and plugins, hosting and licences, themes or action log |

With focus on an activity, use Up and Down to move and Enter to complete or reopen it. Z and Y also work directly in the demo outside text inputs.

## Editing

Run `npm run build` after edits. The resulting `dist/` directory works on any static host that serves directory indexes. All runtime assets are local.

- `build.mjs` generates both pages. Each `t(english, italian)` pair keeps the translations together. `workspace.mjs` contains the CRM example, theme editor and palette.
- `icons.mjs` draws the interface icons and chapter patterns. `loom.mjs` draws the permission paths and loom, and places the woven images.
- `public/site.js` handles local state, actions, theme contrast and keyboard controls. `public/site.css` styles the page. `public/workspace.css` styles the demo and palette.
- Inter and JetBrains Mono are Latin variable WOFF2 subsets from Fontsource. The SIL Open Font Licenses are alongside them in `public/fonts/`.

### Rebuilding the artwork

The normal build uses the checked-in WebP files. To regenerate them, install ImageMagick 7 and cwebp, then run `sh scripts/render.sh` from the project root.

`scripts/weave.mjs` builds curved fibres and calculates depth, shadows and highlights offline. Separate renders expose the strands hidden under other threads. `scripts/selvedge.mjs` draws a twisting ribbon with the wordmark stitched into the weave. Both use fixed seeds.

## Local checks

- Check English and Italian from 360 pixels through wide desktop sizes. Full-page references live in [screenshots/](screenshots/).
- Test the keyboard paths above, including adding an activity, undoing back to an empty log and redoing. Confirm that a new action clears redo.
- With Sales or the quote permission switched off, check both quote actions and redo. Ensure no draft is added. Re-enable them and try again.
- Choose light and dark action colours, change the font, size and corner radius, then reset. Check focus indicators and automatic text contrast in both themes.
- Enable reduced motion. The complete weave and action results should appear immediately. Confirm that the download, GitHub and MCP are all marked as upcoming.
