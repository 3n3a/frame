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
- Changes reach the app only after a rebuild. Keep `npm run dev` running in `frame-css/` while you work on styles.

### 1.1 Tokens

All colours and sizes are CSS custom properties on `:root`. Override them anywhere,
globally or on a single element.

| Token | Default | Purpose |
| --- | --- | --- |
| `--font-sans`, `--font-mono` | system stacks | Body and code fonts |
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
  to `.app-shell` to slide it in and show the backdrop.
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

### 1.5 Utilities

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

```ts
const items = $$('li.todo').filter((li) => li.hasClass('done'))

const btn = el('button', { class: 'card', type: 'button', disabled: false }, 'Save')
// <button class="card" type="button">Save</button>
```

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
import { $, el, ready } from 'frame'

ready(() => {
  const app = $('#app')!

  const shell = el('div', { class: 'app-shell' },
    el('header', { class: 'app-header' },
      el('button', { class: 'app-sidebar-toggle', 'aria-label': 'Menu', 'aria-expanded': 'false' }, '☰'),
      el('strong', {}, 'My app'),
    ),
    el('aside', { class: 'app-sidebar' },
      el('nav', { class: 'stack' }, el('a', { href: '#' }, 'Home'), el('a', { href: '#' }, 'Settings')),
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

  const setOpen = (open: boolean) => {
    shell.toggleClass('is-sidebar-open', open)
    shell.$('.app-sidebar-toggle')?.attr('aria-expanded', String(open))
  }

  shell.$('.app-sidebar-toggle')?.on('click', () => setOpen(!shell.hasClass('is-sidebar-open')))
  shell.$('.app-backdrop')?.on('click', () => setOpen(false))

  app.empty().addChild(shell)
})
```
