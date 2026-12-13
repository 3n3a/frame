import 'frame-css'
import { $, HashRouter, Page, sidebar } from 'frame-js'

const weights = [
  ['font-thin', 100],
  ['font-extralight', 200],
  ['font-light', 300],
  ['font-regular', 400],
  ['font-medium', 500],
  ['font-semibold', 600],
  ['font-bold', 700],
  ['font-extrabold', 800],
  ['font-black', 900],
] as const

const weightList = weights.map(([cls, n]) => `<p class="${cls}">${n} ${cls.slice(5)}</p>`).join('')

const pages = ['overview', 'weights', 'ligatures', 'settings']

const footer = [
  {
    id: 'impressum',
    title: 'Impressum'
  }
]

// Escaped because it goes into innerHTML
const code = 'const ok = (a) =&gt; a !== null &amp;&amp; a &gt;= 0 || a &lt;= -1'


// Each page is a Page subclass. On navigation the router creates the page and
// calls preRender(), puts render() (by default `html`) into #output, then postRender().

class OverviewPage extends Page {
  html = `
    <section class="stack">
      <h1 class="font-black">OpenMono</h1>
      <p class="muted">A monospace family for code and terminals, used for the whole UI.</p>
      <div class="card stack">
        <h2 class="font-semibold">Tabular numbers</h2>
        <p class="tabular-nums">1,111.11<br>9,999.99</p>
      </div>
    </section>`
}

class WeightsPage extends Page {
  html = `
    <section class="stack">
      <h1 class="font-black">Weights</h1>
      <div class="card stack">
        <h2 class="font-semibold">Upright</h2>
        <div class="grid" style="--min: 14rem; --gap: var(--space-2)">${weightList}</div>
      </div>
      <div class="card stack">
        <h2 class="font-semibold">Italic</h2>
        <div class="grid italic" style="--min: 14rem; --gap: var(--space-2)">${weightList}</div>
      </div>
    </section>`
}

class LigaturesPage extends Page {
  html = `
    <section class="stack">
      <h1 class="font-black">Ligatures</h1>
      <div class="card stack">
        <h2 class="font-semibold">On (default)</h2>
        <pre class="font-medium">${code}</pre>
      </div>
      <div class="card stack">
        <h2 class="font-semibold">Off: .no-ligatures</h2>
        <pre class="font-medium no-ligatures">${code}</pre>
      </div>
    </section>`
}

class SettingsPage extends Page {
  ligatures: boolean = true;
  sans: boolean = false;

  preRender() {
    this.ligatures = !$('.app-shell')?.hasClass('no-ligatures')
    this.sans = document.documentElement.style.getPropertyValue('--font-ui') === 'var(--font-sans)'
  }

  // Built on each visit so the checkboxes match the current state
  render() {
    return `
    <section class="stack">
      <h1 class="font-black">Settings</h1>
      <div class="card stack">
        <label class="cluster"><input type="checkbox" id="opt-ligatures"${this.ligatures ? ' checked' : ''}> ligatures</label>
        <label class="cluster"><input type="checkbox" id="opt-sans"${this.sans ? ' checked' : ''}> sans-serif UI (--font-ui)</label>
      </div>
    </section>`
  }

  // The inputs exist only after render, so handlers are attached here
  postRender() {
    $('#opt-ligatures')?.on('change', (e) => {
      $('.app-shell')?.toggleClass('no-ligatures', !(e.target as HTMLInputElement).checked)
    })
    $('#opt-sans')?.on('change', (e) => {
      document.documentElement.setStyle(
        '--font-ui',
        (e.target as HTMLInputElement).checked ? 'var(--font-sans)' : 'var(--font-mono)',
      )
    })
  }
}

class ImpressumPage extends Page {
  html = `
    <section class="stack">
      <h1 class="font-black">Impressum</h1>
      <div class="card stack">
        <p>Test Impressum 1234</p>
      </div>
    </section>`
}

const router = new HashRouter('#output')
  .registerRoute('overview', OverviewPage)
  .registerRoute('weights', WeightsPage)
  .registerRoute('ligatures', LigaturesPage)
  .registerRoute('settings', SettingsPage)
  .registerRoute('impressum', ImpressumPage)

$('#app')?.html(`<div class="app-shell">
  <header class="app-header">
    <button class="app-sidebar-toggle" type="button" aria-controls="sidebar" aria-expanded="false">[menu]</button>
    <strong>frame</strong>
    <div class="spacer"></div>
    <nav class="cluster">v1.0.0</nav>
  </header>

  <aside class="app-sidebar" id="sidebar">
    <nav class="app-nav" aria-label="Main">
      <p class="app-nav-label">// pages</p>
      ${pages.map((p) => `<a href="#${p}">${p}</a>`).join('')}
    </nav>
  </aside>
  <div class="app-backdrop"></div>

  <main class="app-main" id="output"></main>
  <footer class="app-footer">
    ${footer.map((f) => `<a href="#${f.id}">${f.title}</a>`).join('')}
  </footer>
</div>`)

sidebar('.app-shell', { labels: { open: '[menu]', close: '[close]' } })

// Renders the page in the hash (or the first one) and marks its menu link
router.start()
