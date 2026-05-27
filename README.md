# MJML Reader

An Obsidian plugin that opens `.mjml` email templates and renders them as live HTML — the MJML equivalent of the HTML Reader plugin.

Click a `.mjml` file in your vault and it compiles in-place via [`mjml-browser`](https://www.npmjs.com/package/mjml-browser) and renders the email in a sandboxed iframe. No separate compile-and-commit step, no checked-in `.compiled.html` duplicates.

## Features

- Renders `.mjml` files as a native Obsidian file view (registers the `.mjml` extension).
- Live recompile when the file changes.
- Surfaces MJML validation warnings / compile errors inline above the preview.
- "Copy compiled HTML" toolbar action — grab the production-ready HTML for Brevo (or wherever).

## Caveats

- **Desktop only.** Bundles the MJML compiler; not built for mobile.
- **No `<mj-include>`.** `mjml-browser` has no filesystem, so file includes aren't resolved. Keep templates self-contained, or inline partials before opening.

## Build

```
yarn install
yarn build      # production bundle -> main.js
yarn dev        # watch mode
```

## Install (local)

Copy `manifest.json`, `main.js`, and `styles.css` into
`<vault>/.obsidian/plugins/mjml-reader/`, then enable it in
Settings → Community plugins.
