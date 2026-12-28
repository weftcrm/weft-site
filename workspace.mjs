import { icon } from './icons.mjs'

export function workspace(t, command) {
  const activities = [
    t('Call the customer back', 'Richiamare il cliente'),
    t('Review the meeting notes', 'Rileggere gli appunti'),
    t('Update contact details', 'Aggiornare i dati di contatto'),
  ]
  const log = t('Action log', 'Registro azioni')
  const add = t('Add activity', 'Aggiungi attività')
  const heading = t('Appearance', 'Aspetto')
  const swatches = [
    ['#4f5bd5', t('Indigo', 'Indaco')],
    ['#10786a', t('Teal', 'Verde petrolio')],
    ['#ff9558', t('Orange', 'Arancione')],
    ['#8a3262', t('Plum', 'Prugna')],
  ]
  return `<div class="studio">
    <div class="desk" id="desk" tabindex="-1">
      <div class="desk-bar">
        <div class="views" role="group" aria-label="${t('Demo view', 'Vista della demo')}">
          <button aria-pressed="true" aria-controls="activities" data-view="activities">${icon('tickbox')}${t('Activities', 'Attività')}</button>
          <button aria-pressed="false" aria-controls="quotes" data-view="quotes">${icon('quote')}${t('Quotes', 'Preventivi')}<span hidden></span></button>
        </div>
        ${command}
      </div>
      <div class="board">
        <div class="work">
          <div id="activities">
            <ul class="tasks" aria-label="${t('Sample activities', 'Attività di esempio')}">
              ${activities
                .map(
                  (
                    name,
                    i,
                  ) => `<li><button data-task="${i}" aria-pressed="${i === 2}" ${i === 0 ? 'data-selected' : ''}>
                <span class="tick">${icon('check')}</span><span>${name}</span>
              </button></li>`,
                )
                .join('')}
            </ul>
            <div class="task-tools">
              <button class="add">${icon('plus')}${add}</button>
              <form hidden>
                <input id="new-task" required maxlength="80" autocomplete="off" aria-label="${t('Activity name', 'Nome attività')}" placeholder="${t('Activity name', 'Nome attività')}">
                <button class="solid">${t('Add', 'Aggiungi')}</button>
                <button class="cancel" type="button" aria-label="${t('Cancel', 'Annulla')}">${icon('close')}</button>
              </form>
            </div>
          </div>
          <div id="quotes" hidden>
            <div class="empty">
              ${icon('quote')}
              <strong>${t('No quotes yet', 'Nessun preventivo')}</strong>
              <p>${t('Create a draft yourself or ask AI.', 'Crea una bozza o chiedi all’AI.')}</p>
            </div>
            <ol tabindex="0" aria-label="${t('Draft quotes', 'Bozze di preventivi')}" hidden></ol>
            <button class="add manual" data-quote="you">${icon('plus')}${t('New quote', 'Nuovo preventivo')}</button>
          </div>
          <div class="desk-foot">
            <button class="ask" data-quote="ai">${icon('agent')}${t('Draft a quote with AI', 'Prepara un preventivo con l’AI')}${icon('go')}</button>
            <div class="off" hidden>
              <span>${t('Sales is off', 'Sales disattivato')}</span>
              <button class="enable">${t('Enable Sales', 'Attiva Sales')} ${icon('plus')}</button>
            </div>
            <div class="denied" hidden>${icon('lock')} ${t('You can’t create quotes.', 'Non puoi creare preventivi.')} <a href="#ai">${t('Check permission', 'Verifica il permesso')} ${icon('down')}</a></div>
          </div>
        </div>
        <div id="log" tabindex="-1">
          <h3>${icon('history')}${log}</h3>
          <ol tabindex="0" aria-label="${log}">
            <li>${t('Completed', 'Completata')} · ${activities[2]}</li>
            <li>${t('Sales enabled', 'Sales attivato')}</li>
          </ol>
          <div class="rewind">
            <button class="undo">${icon('undo')}${t('Undo', 'Annulla')} <kbd>Z</kbd></button>
            <button class="redo" aria-disabled="true">${icon('redo')}${t('Redo', 'Ripeti')} <kbd>Y</kbd></button>
          </div>
        </div>
      </div>
      <div class="desk-status">
        <span class="feedback">${t('Local simulation · No data is sent', 'Simulazione locale · Nessun dato inviato')}</span>
        <span class="hint"><kbd>↑ ↓</kbd> ${t('Select', 'Scegli')} <kbd>↵</kbd> ${t('Complete / reopen', 'Completa / riapri')}</span>
      </div>
    </div>
    <div id="themes" role="group" aria-labelledby="theme-title">
      <div class="theme-heading">
        <h3 id="theme-title">${icon('sliders')}${t('Theme editor', 'Editor del tema')}</h3>
        <button class="reset">${icon('reset')}${t('Reset theme', 'Ripristina tema')}</button>
      </div>
      <div class="controls">
        <div>
          <label for="colour">${t('Action colour', 'Colore azioni')}</label>
          <div class="swatches">
            ${swatches.map(([colour, name], i) => `<button style="--swatch:${colour}" data-colour="${colour}" aria-label="${name}" title="${name}" aria-pressed="${i === 0}"></button>`).join('')}
            <label class="picker" title="${t('Custom colour', 'Colore personalizzato')}">${icon('palette')}<input id="colour" type="color" value="#4f5bd5"></label>
          </div>
        </div>
        <div>
          <label for="font">${t('Font', 'Carattere')}</label>
          <div class="typeface">
            <select id="font"><option>Inter</option><option value="JetBrains Mono">Mono</option></select>
          </div>
        </div>
        <div><label for="size">${t('Type size', 'Dimensione testo')}</label><div><input id="size" type="range" min="14" max="20" value="16"><output for="size">16px</output></div></div>
        <div><label for="radius">${t('Corner radius', 'Raggio angoli')}</label><div><input id="radius" type="range" min="0" max="22" value="6"><output for="radius">6px</output></div></div>
        <div class="appearance"><span>${heading}</span>
          <button class="mode" aria-label="${t('Dark mode', 'Tema scuro')}" aria-pressed="false">${icon('sun')}${icon('moon')}</button>
        </div>
      </div>
      <div class="contrast">
        <span>${icon('check')}<output for="colour">#4F5BD5</output> ${t('Automatic contrast', 'Contrasto automatico')}</span>
        <span>${t('Each person chooses light or dark.', 'Ognuno sceglie il tema chiaro o scuro.')}</span>
      </div>
    </div>
  </div>`
}

export function palette(t, nav, it) {
  const commands = [
    ['T', 'tickbox', t('Toggle selected activity', 'Cambia stato dell’attività')],
    ['N', 'plus', t('Add activity', 'Aggiungi attività')],
    ['Q', 'quote', t('Create a quote', 'Crea un preventivo')],
    ['A', 'agent', t('Ask AI to draft a quote', 'Chiedi un preventivo all’AI')],
    ['Z', 'undo', t('Undo last CRM action', 'Annulla ultima azione CRM')],
    ['Y', 'redo', t('Redo last CRM action', 'Ripeti ultima azione CRM')],
    ['S', 'box', t('Toggle Sales', 'Attiva o disattiva Sales')],
    ['P', 'roles', t('Change quote permission', 'Modifica permesso preventivi')],
    ['C', 'palette', t('Cycle action colour', 'Cambia colore delle azioni')],
    ['D', 'moon', t('Toggle dark mode', 'Cambia tema chiaro o scuro')],
  ]
  const find = t('Find an action or section', 'Cerca un’azione o una sezione')
  const links = { ...nav, themes: t('Themes', 'Temi'), log: t('Action log', 'Registro azioni') }
  return `<dialog aria-label="${t('Actions', 'Azioni')}">
    <div class="search">
      <h2><span>&gt;</span> ${t('Actions', 'Azioni')}</h2>
      <button class="find" aria-keyshortcuts="/">${icon('search')} ${t('Search', 'Cerca')} <kbd>/</kbd></button>
      <input type="search" autocomplete="off" placeholder="${find}" aria-label="${find}" hidden>
      <button class="close" aria-label="${t('Close', 'Chiudi')}">${icon('close')}</button>
    </div>
    <div class="results">
      <div class="commands">
        ${commands.map(([key, glyph, label]) => `<button data-key="${key}" aria-keyshortcuts="${key}">${icon(glyph)}<span>${label}</span><kbd>${key}</kbd></button>`).join('')}
        <a href="${it ? '../' : 'it/'}" data-key="L" aria-keyshortcuts="L" lang="${it ? 'en' : 'it'}">${icon('globe')}<span>${it ? 'English' : 'Italiano'}</span><kbd>L</kbd></a>
      </div>
      <nav aria-label="${t('Jump to a section', 'Vai a una sezione')}">
        ${Object.entries(links)
          .map(
            ([id, label], i) =>
              `<a href="#${id}" data-key="${i + 1}" aria-keyshortcuts="${i + 1}"><span>${label}</span><kbd>${i + 1}</kbd></a>`,
          )
          .join('')}
      </nav>
      <p role="status" hidden>${t('No matches. Try another word.', 'Nessun risultato. Prova con un’altra parola.')}</p>
    </div>
    <div class="palette-help"><kbd>↑ ↓</kbd>${t('Select', 'Scegli')} <kbd>↵</kbd>${t('Run', 'Esegui')} <kbd>Esc</kbd>${t('Close', 'Chiudi')}</div>
  </dialog>`
}
