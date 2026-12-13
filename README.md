# design

A small Vite + TypeScript app built on two in-house pieces:

- **`frame-css/`**: a CSS reset, design tokens, a responsive app shell and layout classes.
- **`frame/`**: a tiny DOM helper library (`$`, `$$`, `el`, `ready` and chainable `Element` methods).

```sh
npm install     # also builds frame/ and frame-css/ (their `prepare` scripts run)
npm run dev     # start Vite
npm run build   # type-check + production build
```

---

## 1. CSS framework (`frame-css/`)

A CSS-only package, linked as a local dependency (`"frame-css": "file:frame-css"`).
Import it once from your entry file. Vite picks up the built stylesheet and bundles it:

```ts
import 'frame-css'
```

The source is `frame-css/src/style.css`. The build output, `frame-css/dist/frame-css.css`, is minified.

```sh
cd frame-css
npm run dev     # rebuild dist/ on change
npm run build   # one-off build
```

- `dist/` is git-ignored and rebuilt by `npm install` through `prepare`.
- Vite can't use a CSS file as a library entry, so `src/index.js` imports the stylesheet.
  The JS file it produces is empty and can be ignored.
- `index.d.ts` is an empty type declaration, so TypeScript accepts `import 'frame-css'`.
- Fonts are not bundled into `frame-css.css`, because library mode would inline them as base64.
  A plugin in `vite.config.ts` copies `src/fonts.css` and `src/fonts/` to `dist/` and adds
  `@import './fonts.css'` to the built stylesheet, so the app's Vite emits each font as its own file.
- Changes reach the app only after a rebuild. Keep `npm run dev` running in `frame-css/` while you work on styles.

### 1.1 Tokens

All colours and sizes are CSS custom properties on `:root`. Override them anywhere,
globally or on a single element.

| Token | Default | Purpose |
| --- | --- | --- |
| `--font-sans` | system stack | Sans font (`.font-sans`, or set `--font-ui` to it) |
| `--font-mono` | OpenMono, then system monospace | Code font (`code`, `pre`, `kbd`, `samp`, `.font-mono`) |
| `--font-ui` | `var(--font-mono)` | Font for the whole UI: `body`, and through inheritance headings and form controls |
| `--color-bg` | `#fff` | Page background |
| `--color-surface` | `#f7f7f8` | Sidebar, cards |
| `--color-text` | `#1c1c1f` | Body text |
| `--color-muted` | `#6b6b73` | Secondary text |
| `--color-border` | `#e4e4e7` | Dividers, outlines |
| `--color-accent` | `#2563eb` | Links, focus ring |
| `--space-1` … `--space-8` | `0.25rem` … `2rem` | Spacing scale (1, 2, 3, 4, 6, 8) |
| `--radius` | `0.5rem` | Corner radius |
| `--header-height` | `3.5rem` | App header height |
| `--sidebar-width` | `16rem` | Sidebar width on desktop |
| `--content-max` | `72rem` | `.container` max width |

Dark mode follows the OS (`prefers-color-scheme: dark`) and only swaps the `--color-*` tokens.

```css
:root { --color-accent: #e11d48; --sidebar-width: 18rem; }
```

### 1.2 Reset

You get these without doing anything:

- `box-sizing: border-box` on everything; all default margins removed.
- `body` is at least full viewport height and uses the tokens for font and colour.
- Media (`img`, `svg`, `video`, `canvas`, `picture`) is `display: block; max-width: 100%`.
- Form controls inherit font and colour.
- `pre` scrolls sideways when a line is too long, instead of overflowing its container.
  It has bottom padding so the scrollbar doesn't cover the last line, and a thin scrollbar.
- Headings and paragraphs wrap nicely (`text-wrap: balance / pretty`, long words break).
- Lists with `role="list"` lose bullets and padding. Plain `<ul>` keeps them.
- The `[hidden]` attribute always hides.
- A visible focus ring (`:focus-visible`) in `--color-accent`.
- Animations and transitions are disabled for `prefers-reduced-motion: reduce`.

### 1.3 App shell

```html
<div class="app-shell">
  <header class="app-header">
    <button class="app-sidebar-toggle" aria-label="Menu">☰</button>
    <strong>My app</strong>
    <div class="spacer"></div>
    <nav class="cluster">…</nav>
  </header>

  <aside class="app-sidebar">…</aside>
  <div class="app-backdrop"></div>

  <main class="app-main">…</main>
  <footer class="app-footer">…</footer>
</div>
```

| Class | Role |
| --- | --- |
| `.app-shell` | Grid wrapper, full viewport height |
| `.app-header` | Sticky top bar, flex row with gap |
| `.app-sidebar` | Navigation column (optional) |
| `.app-backdrop` | Dim overlay behind the open sidebar on mobile (optional) |
| `.app-main` | Main content, scrolls with the page |
| `.app-footer` | Footer, muted text |
| `.app-sidebar-toggle` | Shown below 768px, hidden above |
| `.is-sidebar-open` | State class on `.app-shell`: opens the sidebar on mobile |

**Behaviour**

- **< 768px:** single column. The sidebar is off-canvas on the left. Add `is-sidebar-open`
  to `.app-shell` to slide it in and show the backdrop. `sidebar()` from `frame` does this for you.
- **≥ 768px:** the sidebar sits in its own column next to main and footer and stays
  visible while the page scrolls. `.app-sidebar-toggle` is hidden and `is-sidebar-open` has no effect.
- Without an `.app-sidebar` element the shell stays single-column at every width.

The toggle needs a few lines of JS (see the example in [section 3](#3-putting-it-together)).

### 1.4 Layout primitives

Every primitive with a gap reads `--gap`, so spacing can be tuned per element:

```html
<div class="stack" style="--gap: var(--space-8)">…</div>
```

| Class | What it does |
| --- | --- |
| `.container` | Full width up to `--content-max`, centred, horizontal padding |
| `.stack` | Vertical flex column with `--gap` (default `--space-4`) |
| `.cluster` | Horizontal flex row that wraps, items centred vertically (default gap `--space-3`) |
| `.row` | Column on mobile, row from 768px |
| `.grid` | Auto-fill grid. Columns are at least `--min` wide (default `16rem`) and never overflow |
| `.center` | Centres its content both ways |
| `.spacer` | `flex: 1`. Pushes siblings apart inside a flex row (header, cluster) |
| `.scroll` | `overflow: auto` with `min-height: 0` so it can scroll inside flex/grid |
| `.card` | Surface background, border, radius, padding |

```html
<div class="grid" style="--min: 12rem">
  <div class="card">A</div>
  <div class="card">B</div>
  <div class="card">C</div>
</div>
```

### 1.5 Typography

The package ships [OpenMono](https://github.com/anomalyco/openmono) v1.002 (SIL OFL 1.1,
licence in `frame-css/src/fonts/openmono/OFL.txt`). It includes the normal width only: all
9 weights, upright and italic. The `@font-face` rules are in `frame-css/src/fonts.css`.
Browsers download only the faces a page actually uses.

| Class | What it does |
| --- | --- |
| `.font-sans`, `.font-mono` | Set the font family from the tokens |
| `.font-thin` … `.font-black` | Weight 100 … 900: `thin`, `extralight`, `light`, `regular`, `medium`, `semibold`, `bold`, `extrabold`, `black` |
| `.italic`, `.not-italic` | Font style |
| `.no-ligatures` | Turn off OpenMono's code ligatures (`calt`) |
| `.tabular-nums` | Equal-width digits |

```html
<p class="font-mono font-semibold italic">const x = a => b !== c</p>
```

To add a width (SemiCondensed … UltraCondensed), copy its WOFF2 files from the
[release](https://github.com/anomalyco/openmono/releases) into `src/fonts/openmono/` and add
`@font-face` rules with the matching `font-stretch` (87.5%, 75%, 62.5%, 50%).

### 1.6 Utilities

| Class | What it does |
| --- | --- |
| `.visually-hidden` | Hidden on screen, still read by screen readers |
| `.truncate` | Single line with `…` overflow |
| `.muted` | `--color-muted` text |
| `.hide-mobile` | Hidden below 768px |
| `.hide-desktop` | Hidden from 768px |

The only breakpoint is **768px**. Media queries can't read CSS variables, so to change it,
search `frame-css/src/style.css` for `768px` / `767px`.

---

## 2. `frame` package (`frame/`)

A small, dependency-free helper layer over the DOM. It is linked as a local
dependency (`"frame": "file:frame"`) and imported by name:

```ts
import { $, $$, el, ready } from 'frame'
```

> **Side effect:** importing `frame` adds methods to `Element.prototype` (and their
> types to the global `Element` interface). Import it once, early, before using
> any of the chainable methods.

### 2.1 Functions

| Function | Returns | Description |
| --- | --- | --- |
| `$(selector, root = document)` | `Element \| undefined` | First match (`undefined`, not `null`, when nothing matches) |
| `$$(selector, root = document)` | `Element[]` | All matches as a real array (`map`, `filter` and so on work directly) |
| `el(tag, attrs?, ...children)` | the typed element | Creates an element, sets attributes via `.attr()`, appends children (elements or strings) |
| `ready(fn)` | `void` | Runs `fn` once the DOM has loaded, or straight away if it already has |
| `sidebar(shell?, options?)` | `Sidebar` | Makes the frame-css mobile sidebar work (see below) |
| `new HashRouter(outlet, options?)` | `HashRouter` | Hash router: renders one `Page` at a time into `outlet` (see below) |

```ts
const items = $$('li.todo').filter((li) => li.hasClass('done'))

const btn = el('button', { class: 'card', type: 'button', disabled: false }, 'Save')
// <button class="card" type="button">Save</button>
```

#### `sidebar()`

Wires up the app shell's mobile menu. `.app-sidebar-toggle` opens and closes the sidebar.
Clicking the backdrop, pressing Escape, choosing a link in the sidebar, or widening the window
past the breakpoint closes it. The button's `aria-expanded` stays in step.

```ts
const menu = sidebar('.app-shell', { labels: { open: '[menu]', close: '[close]' } })
menu.open() // also close(), toggle(), isOpen(), destroy()
```

| Option | Default | Description |
| --- | --- | --- |
| `labels` | none (text left alone) | Button text for the closed and open states |
| `breakpoint` | `'768px'` | Keep in sync with frame-css's breakpoint |

`shell` is a selector or an element (default `'.app-shell'`); it throws if nothing matches.
`destroy()` removes every listener it added.

#### `HashRouter`

Renders one page at a time, picked by the URL hash. Each page is a `Page` subclass registered
under a name. `#weights` creates the page registered as `weights` and puts its HTML into the
outlet. Links to `#weights` get `aria-current="page"`, which `.app-nav` styles as the current
page. Back, forward and direct links work.

```ts
class HomePage extends Page {
  html = `<h1>Home</h1>`
}

class AboutPage extends Page {
  render() {
    return `<h1>About</h1><button id="hi">hi</button>`
  }
  postRender() {
    $('#hi')?.on('click', () => alert('hi'))
  }
}

const pages = new HashRouter('#output', { onChange: (page) => (document.title = page) })
  .registerRoute('home', HomePage)
  .registerRoute('about', AboutPage)
  .start()
pages.go('about') // also current(), destroy()
```

On every visit the router creates a new instance of the page. It calls `preRender()`, puts
the string from `render()` into the outlet with `innerHTML`, then calls `postRender()`.
`render()` returns `html` by default. Attach event handlers in `postRender()`, because the
page's elements exist only from then on.

`outlet` is a selector or an element. A selector is looked up on each render, so it may be
added to the DOM after the router is created but before `start()`. A leading `#` in a route
name is ignored.

| Option | Default | Description |
| --- | --- | --- |
| `root` | `document` | Where to look for the outlet selector and `#name` links |
| `fallback` | first registered page | Page shown when the hash is empty or unknown |
| `onChange(page)` | none | Runs after every page change, and once at start |

### 2.2 Element methods

Every method that changes something returns the element, so calls can be chained.

| Method | Description |
| --- | --- |
| `addClass(...names)` | `classList.add` |
| `removeClass(...names)` | `classList.remove` |
| `toggleClass(name, force?)` | `classList.toggle` |
| `hasClass(name)` | `classList.contains` (returns `boolean`, not chainable) |
| `addChild(...nodes)` | Appends elements or strings (strings become text nodes) |
| `empty()` | Removes all children |
| `setText(value)` | Sets `textContent` |
| `html(value)` | Sets `innerHTML` (setter only). **Never pass untrusted input:** it is an XSS risk. Use `setText()` or `el()` instead |
| `attr(name)` | Gets an attribute (`string \| null`) |
| `attr(name, value)` | Sets an attribute. `true` → empty attribute (`disabled=""`), `false`/`null` → removes it, numbers become strings |
| `css(styles)` | `Object.assign`s onto `element.style`, e.g. `{ display: 'none' }` |
| `setStyle(name, value, priority?)` | Sets one property via `style.setProperty`: takes kebab-case names and custom properties (`'--accent'`), numbers become strings, `'important'` adds `!important`, `null` removes the property |
| `on(type, handler, options?)` | `addEventListener`, typed by event name |
| `off(type, handler, options?)` | `removeEventListener`. Pass the same handler reference you gave to `on` |
| `$(selector)` / `$$(selector)` | Query inside this element |

```ts
$('#list')
  ?.empty()
  .addChild(el('li', {}, 'one'), el('li', {}, 'two'))
  .addClass('stack')
  .attr('role', 'list')
```

`$` can return `undefined`, so use `?.` (or check the result) before chaining.

> The method is called `setText`, not `text`, because `<a>`, `<option>`, `<script>`
> and `<title>` elements already have a built-in `text` property that would hide it.
> For the same reason the single-property setter is `setStyle`, not `style`: a method named
> `style` would hide the built-in `element.style`.

### 2.3 Developing `frame`

```sh
cd frame
npm run dev     # rebuild dist/ on change (JS only)
npm run build   # build dist/frame.js + .d.ts types
```

- Source: `frame/src/lib.ts` (implementation and global types), `frame/src/index.ts` (public exports).
- Output: `frame/dist/`. It is git-ignored and rebuilt by `npm install` through `prepare`.
- `npm run dev` doesn't regenerate the `.d.ts` files. After changing a signature, run `npm run build`.
- To add a new `Element` method, declare it in the `declare global { interface Element { … } }`
  block and assign it on `Element.prototype` in `lib.ts`.

---

## 3. Putting it together

```ts
import 'frame-css'
import { $, el, ready, sidebar } from 'frame'

ready(() => {
  const app = $('#app')!

  const shell = el('div', { class: 'app-shell' },
    el('header', { class: 'app-header' },
      el('button', { class: 'app-sidebar-toggle', type: 'button', 'aria-expanded': 'false' }, '[menu]'),
      el('strong', {}, 'My app'),
    ),
    el('aside', { class: 'app-sidebar' },
      el('nav', { class: 'app-nav' }, el('a', { href: '#', 'aria-current': 'page' }, 'home'), el('a', { href: '#' }, 'settings')),
    ),
    el('div', { class: 'app-backdrop' }),
    el('main', { class: 'app-main' },
      el('div', { class: 'container stack' },
        el('h1', {}, 'Dashboard'),
        el('div', { class: 'grid' },
          el('div', { class: 'card' }, 'One'),
          el('div', { class: 'card' }, 'Two'),
        ),
      ),
    ),
    el('footer', { class: 'app-footer' }, '© 2026'),
  )

  app.empty().addChild(shell)
  sidebar(shell, { labels: { open: '[menu]', close: '[close]' } })
})
```
