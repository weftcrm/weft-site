import { cp, mkdir, writeFile } from 'node:fs/promises'
import { icon, swatch } from './icons.mjs'
import { cloth, threads, outgoing, selvedge, plate } from './loom.mjs'
import { workspace, palette } from './workspace.mjs'

await mkdir('dist/it', { recursive: true })
await cp('public', 'dist', { recursive: true })
for (const lang of ['en', 'it']) {
  const it = lang === 'it'
  const t = (en, italian) => (it ? italian : en)
  const root = it ? '../' : './'
  const nav = {
    demo: 'Demo',
    ai: t('AI actions', 'Azioni AI'),
    core: t('Core & plugins', 'Nucleo e plugin'),
    hosting: t('Hosting & licences', 'Hosting e licenze'),
  }
  const link = ([id, label]) => `<a href="#${id}">${label}</a>`
  const logo = `<a class="brand" href="#top" aria-label="Weft"><span>&gt;</span> weft</a>`
  const chapter = (n, title) => `<div class="label">${swatch(n)}<span>0${n} /</span> ${title}</div>`
  const soon = t('Coming soon', 'In arrivo')
  const core = t('Core', 'Nucleo')
  const modules = [
    ['contacts', t('Contacts and companies', 'Contatti e aziende')],
    ['calendar', t('Activities and calendar', 'Attività e calendario')],
    [
      'roles',
      t(
        'Users, sites, roles and two-step sign-in',
        'Utenti, sedi, ruoli e accesso in due passaggi',
      ),
    ],
    ['fields', t('Custom record types and fields', 'Tipi di record e campi personalizzati')],
    ['files', t('Files and notifications', 'File e notifiche')],
    [
      'history',
      t('Action log and history with undo', 'Registro azioni e cronologia con annullamento'),
    ],
  ]
  const sales = [
    ['box', t('Products', 'Prodotti')],
    ['tag', t('Price lists', 'Listini')],
    ['deal', t('Deals', 'Trattative')],
    ['quote', t('Quotes', 'Preventivi')],
    ['order', t('Orders', 'Ordini')],
  ]
  const inventory = (items) => items.map(([i, name]) => `<li>${icon(i)}${name}</li>`).join('')
  const command = `<button class="shortcut" aria-haspopup="dialog" aria-keyshortcuts="Meta+k Control+k"><span>${t('Actions', 'Azioni')}</span><kbd>⌘ K</kbd></button>`
  const desc = t(
    'Weft is an open source modular CRM. Try the interactive demo, add Sales as a plugin and see how AI uses the same actions and permissions as you.',
    'Weft è un CRM modulare open source. Prova la demo interattiva, aggiungi il plugin Sales e scopri come l’AI usa le tue stesse azioni e i tuoi permessi.',
  )
  const html = `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Weft — ${t('Open source modular CRM', 'CRM modulare open source')}</title>
  <meta name="description" content="${desc}">
  <link rel="icon" href="${root}favicon.svg">
  ${['inter', 'jetbrains-mono'].map((f) => `<link rel="preload" href="${root}fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('\n')}
  <link rel="stylesheet" href="${root}site.css">
  <link rel="stylesheet" href="${root}workspace.css">
  <script defer src="${root}site.js"></script>
</head>
<body id="top">
<a class="skip" href="#main">${t('Skip to content', 'Vai al contenuto')}</a>
<header><div class="wrap bar">
  ${logo}
  <nav aria-label="${t('Main navigation', 'Navigazione principale')}">${Object.entries(nav).map(link).join('')}</nav>
  <div class="utilities">
    <div class="languages"><a href="${root}" lang="en" hreflang="en" ${it ? '' : 'aria-current="page"'} aria-label="EN · English">EN</a><span aria-hidden="true">/</span><a href="${root}it/" lang="it" hreflang="it" ${it ? 'aria-current="page"' : ''} aria-label="IT · Italiano">IT</a></div>
    <button class="night" aria-label="${t('Dark mode', 'Tema scuro')}" aria-pressed="false">${icon('moon')}${icon('sun')}</button>
    ${command}
  </div>
</div></header>
<main id="main">
<div class="hero wrap">
  <div class="intro">
    <div class="label">${swatch(0)}${t('Open source modular CRM', 'CRM modulare open source')}</div>
    <h1>${t('A CRM,<br>woven to fit', 'Un CRM<br>su misura')}<span>.</span></h1>
    <p>${t('Start with contacts, companies and activities. Add the plugins you need. In Weft, AI can take any action you can, with the same permissions.', 'Parti da contatti, aziende e attività. Aggiungi i plugin che ti servono. In Weft l’AI può eseguire le tue stesse azioni, con i tuoi permessi.')}</p>
    <div class="actions">
      <a class="primary" href="#demo">${t('Try the demo', 'Prova la demo')} ${icon('down')}</a>
      <span class="release"><span class="sr">Download </span>${icon('download')} ${soon}</span>
    </div>
  </div>
  ${plate(root, t)}
</div>
<div class="wrap quick">
  <span><b>&gt;</b> ${t('Try an action', 'Prova un’azione')}</span>
  <button data-run="T">${icon('tickbox')}<span>${t('Check off a call', 'Spunta la chiamata')}</span>${icon('enter')}</button>
  <button data-run="A">${icon('agent')}${t('Ask AI for a quote', 'Chiedi un preventivo all’AI')}${icon('enter')}</button>
  <button data-run="C">${icon('palette')}${t('Change the colour', 'Cambia colore')}${icon('enter')}</button>
</div>
<section class="wrap chapter demo-section" id="demo" aria-labelledby="demo-title">
  ${chapter(1, t('Interactive demo', 'Demo interattiva'))}
  <div class="chapter-head">
    <h2 id="demo-title">${t('From a call to a quote.', 'Dalla chiamata al preventivo.')}</h2>
    <p>${t('Check off the call, then ask AI to draft a quote. Follow both actions in the log and undo them one by one. The demo simulates AI in your browser.', 'Spunta la chiamata, poi chiedi all’AI di preparare un preventivo. Segui le azioni nel registro e annullale una alla volta. La demo simula l’AI nel browser.')}</p>
  </div>
  <noscript><p>${t('Enable JavaScript to try the local demo. The theme editor controls action colour, font, type size and corner radius. Contrast is automatic and each person can choose light or dark.', 'Attiva JavaScript per provare la demo locale. L’editor del tema regola il colore delle azioni, il carattere, la dimensione del testo e il raggio degli angoli. Il contrasto è automatico e ognuno può scegliere il tema chiaro o scuro.')}</p></noscript>
  ${workspace(t, command)}
</section>
<section class="ink" id="ai" aria-labelledby="actions-title">
  <div class="wrap chapter">
    ${chapter(2, nav.ai)}
    <div class="ai-intro">
      <h2 id="actions-title">${t('Same action.<br>Same permissions.', 'Stessa azione.<br>Stessi permessi.')}</h2>
      <p>${t('Every feature in Weft is an action. Click to create a quote or ask AI to do it for you.', 'Ogni funzione di Weft è un’azione. Crea un preventivo con un clic o chiedi all’AI di farlo per te.')} <span class="interactive">${t('Turn off the permission in the demo and try both routes again.', 'Togli il permesso nella demo e riprova in entrambi i modi.')}</span></p>
    </div>
    <div class="flow">
      <div class="route">
        <button data-quote="you">${icon('pointer')}${t('New quote', 'Nuovo preventivo')}</button>
        <button data-quote="ai">${icon('agent')}${t('“Draft a quote”', '“Prepara un preventivo”')}</button>
      </div>
      ${threads()}
      <button class="guard" role="switch" aria-checked="true" aria-label="${t('Create quotes in this demo', 'Creare preventivi nella demo')}">
        ${icon('roles')}<span>${t('Create quotes', 'Creare preventivi')}</span>
        <span class="gate-label"><i class="toggle"></i><span>${t('Allowed', 'Consentito')}</span></span>
      </button>
      ${outgoing()}
      <div class="result">
        <div>${icon('quote')}${icon('lock')}<strong>${t('Quote', 'Preventivo')}</strong></div>
        <span>${t('Choose a route', 'Scegli un percorso')}</span>
      </div>
    </div>
    <div class="example">
      <span class="example-note">${t('Try either action in the demo.', 'Prova le due azioni nella demo.')}</span>
      <button class="enable" hidden>${t('Enable Sales', 'Attiva Sales')} ${icon('plus')}</button>
      <a href="#log">${t('View action log', 'Vedi registro azioni')} ${icon('up')}</a>
    </div>
    <div class="mcp">
      <h3>MCP <span class="tag">${soon}</span></h3>
      <p>${t('External assistants and bots will be able to use Weft through MCP, with documentation written for agents.', 'Assistenti esterni e bot potranno usare Weft tramite MCP, con documentazione scritta per gli agenti.')}</p>
    </div>
  </div>
</section>
<section class="wrap chapter product" id="core" aria-labelledby="core-title">
  ${chapter(3, nav.core)}
  <div class="chapter-head">
    <h2 id="core-title">${t('What stays.<br>What you weave in.', 'La base e la trama.')}</h2>
    <p>${t('The core is the warp, the fixed threads on a loom. Everything else is a plugin. Together, plugins form the weft.', 'Il nucleo è l’ordito, l’insieme dei fili tesi sul telaio. Tutto il resto è un plugin. Insieme, i plugin formano la trama.')} <span class="interactive">${t('Switch Sales off and see what stays in place.', 'Disattiva Sales e guarda cosa resta nella demo.')}</span></p>
  </div>
  <div class="loom">
    <div>
      <h3>${core}</h3>
      <ul class="modules">${inventory(modules)}</ul>
    </div>
    ${cloth()}
    <div id="plugins">
      <div class="sale-title"><h3>Sales</h3><span>${t('First official plugin', 'Primo plugin ufficiale')}</span>
        <button type="button" class="switch" aria-label="${t('Sales in the demo', 'Sales nella demo')}" role="switch" aria-checked="true" aria-controls="sales-items">
          <span>${t('On', 'Attivo')}</span><i class="toggle"></i>
        </button>
      </div>
      <ul id="sales-items" class="modules">${inventory(sales)}</ul>
      <div class="inactive" hidden>${icon('box')}${t('Sales is off. Your activities stay in place.', 'Sales è disattivato. Le tue attività restano al loro posto.')}</div>
      <a href="#desk">${t('See the demo', 'Vedi la demo')} ${icon('up')}</a>
    </div>
  </div>
  <details>
    <summary>${icon('box')}${t('Write your own plugin', 'Crea il tuo plugin')} ${icon('plus')}</summary>
    <div>
      <p>${t('Anyone can build a plugin with the MIT-licensed plugin kit. Describe the plugin in a manifest and use UI slots to place it in the interface.', 'Chiunque può creare un plugin con il kit sotto licenza MIT. Descrivi il plugin in un manifest e usa gli slot per inserirlo nell’interfaccia.')}</p>
      <p>${t('A barrier isolates plugin code from the core. Weft checks the integrity of official plugins.', 'Una barriera isola il codice dei plugin dal nucleo. Weft verifica l’integrità dei plugin ufficiali.')}</p>
    </div>
  </details>
</section>
<section class="wrap chapter specs" id="hosting" aria-labelledby="hosting-title">
  ${chapter(4, nav.hosting)}
  <div class="ledger">
    <div>
      <h2 id="hosting-title">${t('Run it your way.', 'Dove vuoi tu.')}</h2>
      <p>${t('Weft is in early development. It’s designed to run with just the app and a PostgreSQL database.', 'Weft è nelle prime fasi di sviluppo. È progettato per funzionare con la sola app e un database PostgreSQL.')}</p>
    </div>
    <div>
      <h3>${t('Planned hosting options', 'Opzioni di hosting previste')}</h3>
      <ul class="options">
        <li>${icon('cloud')} ${t('Weft cloud', 'Cloud di Weft')}</li>
        <li>${icon('server')} ${t('Your own server', 'Il tuo server')}</li>
        <li>${icon('desktop')} ${t('One computer', 'Un solo computer')}</li>
      </ul>
      <p>${t('A desktop app is also planned.', 'È prevista anche un’app desktop.')}</p>
    </div>
    <div id="source">
      <h3>${t('Open source licences', 'Licenze open source')}</h3>
      <dl class="options">
        <div><dt>${core}</dt><dd>AGPL-3.0</dd></div>
        <div><dt>${t('Plugin kit', 'Kit per plugin')}</dt><dd>MIT</dd></div>
        <div><dt>${t('Official templates and texts', 'Modelli e testi ufficiali')}</dt><dd>CC0</dd></div>
      </dl>
    </div>
  </div>
</section>
${selvedge(root)}
</main>
<footer class="wrap bar"><span>${t('Download & GitHub', 'Download e GitHub')} <strong>${soon}</strong></span><a href="mailto:info@weftcrm.com">info@weftcrm.com ${icon('arrow')}</a><a href="#top">${t('Back to top', 'Torna su')} ${icon('up')}</a></footer>
${palette(t, nav, it)}
<span class="sr" id="confirmation" role="status"></span>
</body></html>`
  await writeFile('dist/' + (it ? 'it/' : '') + 'index.html', html)
}
