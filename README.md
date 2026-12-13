# design

A small Vite + TypeScript demo app built on two in-house packages, each in its own repo:

- **[frame-css](https://github.com/3n3a/frame-css)**: a CSS reset, design tokens, a responsive app shell, layout classes and the OpenMono font.
- **[frame-js](https://github.com/3n3a/frame-js)**: tiny DOM helpers (`$`, `$$`, `el`, `ready`, chainable `Element` methods), `sidebar()` and a `HashRouter` for `Page` classes.

Full documentation for each lives in its repo's README.

```sh
npm install     # fetches both packages from GitHub and builds them (their `prepare` scripts run)
npm run dev     # start Vite
npm run build   # type-check + production build
```

## The app

Everything is in `src/main.ts`: it builds the app shell, registers one `Page` subclass per route
(`overview`, `weights`, `ligatures`, `settings`, `impressum`) with a `HashRouter` rendering into `#output`,
and wires up the mobile sidebar with `sidebar()`.

```ts
import 'frame-css'
import { $, HashRouter, Page, sidebar } from 'frame-js'
```

## Dependencies

Both packages are installed from GitHub, pinned to a tag:

```json
"frame-css": "github:3n3a/frame-css#v1.0.0",
"frame-js": "github:3n3a/frame-js#v1.0.0"
```

To update, release a new tag in the package repo, change the `#vX.Y.Z` ref here and run `npm install`.

### Working on a package locally

The repos are checked out next to this one (`../frame-js`, `../frame-css`).

```sh
npm install ../frame-js           # temporarily link the local checkout
(cd ../frame-js && npm run dev)   # rebuild on change
```

When done: release the package, then point `package.json` back to the `github:…#vX.Y.Z` ref and
run `npm install` before committing. Never commit a `file:` dependency.

## Claude skills

`.claude/skills/frame-js` and `.claude/skills/frame-css` explain how to use both packages and how to
develop them further.
