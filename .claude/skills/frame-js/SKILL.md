---
name: frame-js
description: How to use and extend frame-js (github.com/3n3a/frame-js), the DOM helper and router package this app imports as 'frame-js'. Use when writing UI code with $, $$, el, ready, chainable Element methods (addClass, attr, on, setText, setStyle…), sidebar(), HashRouter or Page; when adding a page or route; or when a generic helper or component should be added to or released from frame-js.
---

# frame-js

Tiny, dependency-free TypeScript layer over the DOM. Repo: https://github.com/3n3a/frame-js,
local checkout at `../frame-js`. The full API is in its `README.md`: read it before guessing a signature.

## Using it

```ts
import 'frame-css'                       // styles first (see the frame-css skill)
import { $, $$, el, ready, sidebar, HashRouter, Page } from 'frame-js'
```

- Importing `frame-js` patches `Element.prototype` (`addClass`, `removeClass`, `toggleClass`, `hasClass`,
  `addChild`, `empty`, `setText`, `html`, `attr`, `css`, `setStyle`, `on`, `off`, `$`, `$$`).
  Every setter returns the element, so chain.
- `$()` returns `undefined` when nothing matches: use `?.` or `!` deliberately.
- `$$()` returns a real array.
- `el(tag, attrs, ...children)` builds typed elements; `attr(name, true)` sets an empty attribute,
  `false`/`null` removes it.
- **XSS:** `html()` and `Page.render()` use `innerHTML`. Only put trusted or escaped strings in them;
  use `el()` / `setText()` for user data.
- Text setter is `setText` (not `text`), style setter is `setStyle` (not `style`): they avoid built-in DOM names.

### Pages and routing

```ts
class FooPage extends Page {
  html = `<section class="stack"><h1>Foo</h1><button id="go">go</button></section>`
  postRender() { $('#go')?.on('click', () => router.go('bar')) }
}
const router = new HashRouter('#output', { fallback: 'foo', onChange: (p) => (document.title = p) })
  .registerRoute('foo', FooPage)
  .start()
```

- A new instance per visit: `preRender()` → `render()` (defaults to `html`) into the outlet → `postRender()`.
- Read state in `preRender()`, attach handlers in `postRender()` (elements only exist then).
- Links `<a href="#foo">` are intercepted (no reload) and get `aria-current="page"`, which `.app-nav` styles.

### Mobile sidebar

`sidebar('.app-shell', { labels: { open: '[menu]', close: '[close]' } })` after the shell is in the DOM.
Returns `{ open, close, toggle, isOpen, destroy }`. Breakpoint default `768px` must match frame-css.

## Where new code goes

- **In frame-js:** only what is generic and reusable in any project: a clear helper or component with a
  small, documented API, no app-specific text, data, routes or styling decisions. Examples that fit:
  a new chainable `Element` method, a `dialog()`/`tabs()` behaviour for markup frame-css styles,
  a small event or store helper.
- **In the app (`src/`):** pages, app data, copy, one-off widgets and glue code.
- If you write the same thing a second time, or it is clearly generic, promote it into frame-js.
  Add the functionality when it is actually needed, not speculatively.
- A component that needs both behaviour and styles: JS in frame-js, CSS in frame-css, with class names
  that match. Release both.

## Developing frame-js

```sh
cd ../frame-js
npm install
npm run dev      # rebuild dist/frame-js.js on change (no .d.ts)
npm run build    # JS + .d.ts: run after any signature change
```

- `src/lib.ts`: `$`, `$$`, `el`, `ready`, and the `Element` methods.
  New method: declare it in `declare global { interface Element { … } }` **and** assign it on
  `Element.prototype` in the same file. Return `this` from setters. Don't shadow existing DOM members.
- `src/sidebar.ts`, `src/router.ts`: one feature per file. New features get their own file.
- `src/index.ts`: export every public function, class and type from here.
- Strict TypeScript, no runtime dependencies. Keep it small.
- Update `README.md` (tables and examples) in the same commit as the code.

Test inside this app: `npm install ../frame-js` here, keep `npm run dev` running in `../frame-js`,
run `npm run dev` here and check in the browser.

## Releasing

1. In `../frame-js`: bump `version` in `package.json` (semver: new feature → minor, breaking → major),
   commit, `git tag vX.Y.Z`, `git push --follow-tags`.
2. Here: set `"frame-js": "github:3n3a/frame-js#vX.Y.Z"` in `package.json` (replacing any local
   `../frame-js` link), `npm install`, `npm run build`, commit.
