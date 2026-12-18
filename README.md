# Byron Theme Workbench

[简体中文](README.zh.md) · [Issues](https://github.com/ByronYe/byron-theme/issues) · [MIT License](LICENSE)

**Byron Theme Workbench** (Chinese: **Byron 主题与外观工作台**) is a single, no-build DSH bundle for the DeepSeek Harness Web GUI. It brings a One Dark–inspired color theme together with layout, reading, zoom, and typing controls. Everything ships in one package named `byron-theme`; there are no separate add-ons to install.

![Bundled One Dark palette illustration](docs/preview.svg)

*The bundled palette illustration above is artwork, not a UI screenshot.*

## Features

### One Dark color theme

- A One Dark–inspired palette for the canvas, surfaces, overlays, inputs, bubbles, menus, buttons, and interaction states.
- Coordinated text, border, brand, status, diff, chart, JSON tree, card, tooltip, toast, and scrollbar colors.
- Code blocks and syntax highlighting use One Dark colors for keywords, strings, functions, comments, constants, and more.
- Selection background and text caret are tuned for the dark palette as well.
- Choosing **One Dark** sets the host appearance to Dark and applies the theme through DSH's theme token overrides. **System**, **Light**, and **Dark** switch back to the host's built-in appearance.

### Layout and readability

- **Hide left history** hides the turn-navigation rail beside the conversation. The transcript and composer widen into the freed space. This option is off by default.
- **Hide right info** toggles the host's right info panel (environment, subagents, and similar content) through the host's own control. The conversation widens to use that room, and the checkmark mirrors the host panel's state.
- **Polish output typography** is on by default. It styles assistant prose only, leaving reasoning rows, user bubbles, tool cards, and compact Markdown alone. Headings and short lead-in paragraphs become clearer section anchors; emphasis, line and paragraph spacing, lists, blockquotes, inline code, and table headers are adjusted for easier scanning.

### Typing and zoom

- **Ctrl+wheel zoom** is on by default. Ctrl+wheel (or Cmd+wheel) steps the host's text, code, and terminal font sizes. This bundle clamps them at text 10–22, code 10–16, and terminal 10–20. Embedded Office viewports are left alone.
- **Ctrl+Enter for newline** is on by default. Inside the composer, Ctrl+Enter (or Cmd+Enter) takes the host's line-break path instead of submitting. It ignores Alt/Shift combinations, simultaneous Ctrl+Meta, and IME composition, and does not intercept keys elsewhere. Turning it off restores the host's original behavior.

### Theme menu

The menu is keyboard-operable: arrow keys move between items, Home and End jump to the ends, Right enters a category, Left returns to the root menu, and Escape or Tab closes the menu. Clicking outside also closes it.

## Requirements and compatibility

- **Declared DSH compatibility:** `engines.dsh` is `^0.3.0-rc.3`.
- **Validation baseline:** the current host used while preparing this release is DSH **0.3.0-rc.4** (the version reported by the running Runtime). No other DSH version in the declared range has been tested for this release.
- The Client bundle targets the DSH Web GUI (`dsh.client.platform: web`); the Host half is an empty `apply()`.
- No build step and no npm runtime dependencies. React and ReactDOM are provided by the DSH Client loader.

## Installation

The package is published to npm as `byron-theme@0.1.1` (the previous release was `0.1.0`). The commands below install it from the npm registry. If plugin search does not show it, enter the package name explicitly.

### Desktop app

Open **Plugins → Add plugin**, then search for or enter `byron-theme`.

### dsh web

```sh
dsh plugin --profile web add byron-theme
```

No build or post-install script is needed or included.

### Xiaogong series marker

This package carries a machine-readable series marker: the top-level field `"xiaogong": { "series": "dsh" }` and the `"xiaogong-dsh"` keyword in `keywords`. They let the company-internal “Xiaogong Suite” plugin manager recognize plugins in our series; other series plugins should carry the same marker. Neither field affects installation or use by ordinary DSH users, and neither is a security signature, permission, or endorsement.

## Usage

### Open the workbench

- **Windows desktop app:** click **Theme** in the window title bar, beside the app menus. The host's Windows title-bar marker selects this entry; the caption slot is hidden when the host is in fullscreen.
- **Other environments:** use the **palette button** at the left of the conversation title bar (its accessible name starts with “Change theme”).

Click the button to open the **Theme** menu. It contains three categories: **Colors**, **Layout**, and **Features**.

### Colors

Under **Theme → Colors**, **One Dark** appears under “Plugin theme”; **System**, **Light**, and **Dark** appear under “Built-in appearance”.

- Choosing **One Dark** turns on the plugin palette and asks the host to use its Dark appearance.
- Choosing **System**, **Light**, or **Dark** in this submenu turns One Dark off and applies that built-in host appearance.
- If the host appearance is changed elsewhere to a non-dark scheme, One Dark also turns off. A change that still resolves to dark (for example, System while the operating system is dark) leaves One Dark active.

### Layout

Open **Theme → Layout**.

| Menu item | Default | Effect |
| --- | --- | --- |
| **Hide left history** | Off | Hides the turn-navigation rail and widens the transcript and composer. |
| **Hide right info** | Mirrors the host | Clicks the host's right-panel toggle. If that toggle is absent or disabled, the click is ignored. |
| **Polish output typography** | On | Enlarges headings and emphasis, styles short lead-ins, and improves paragraph, list, quote, code, and table hierarchy in assistant output. |

### Features

Open **Theme → Features**.

| Menu item | Default | Effect |
| --- | --- | --- |
| **Ctrl+wheel zoom** | On | While Ctrl or Cmd is held, the wheel changes the host's text, code, and terminal font sizes one step at a time. |
| **Ctrl+Enter for newline** | On | Inside the composer, Ctrl+Enter (or Cmd+Enter) inserts a line break rather than sending. |

The **Ctrl+wheel zoom** tooltip shows the current text, code, and terminal font sizes.

## Configuration, data, and privacy

- **Configuration and credentials:** none. The bundle needs no account, API key, token, environment variable, or configuration file. There is no `Config` export and the patch row has no `config`.
- **Network and telemetry:** neither `index.js` nor `client.js` makes network requests, loads remote assets, or reports analytics. There is no telemetry, advertising, or update check in the plugin.
- **Local files:** the plugin writes no files on the local machine. It does not use Node's filesystem or child-process APIs.
- **Browser storage:** preferences are written only to the current browser origin's `localStorage`, under these keys:
  - `byron-theme:skin` — `onedark` or `default`
  - `byron-theme:wheel-zoom` — `on` or `off`
  - `byron-theme:ctrl-enter-newline` — `on` or `off`
  - `byron-theme:hide-rail` — `on` or `off`
  - `byron-theme:output-enhance` — `on` or `off`

Storage access is wrapped so a blocked storage area only loses the remembered choice for later visits; the controls still work in the current session while the page is open. Preferences do not sync between browsers or devices. The only other browser state is the plugin's DOM attributes, injected styles, and event listeners; these are removed or cleaned up when the plugin is disabled. Font sizes changed through the host theme service are host preferences and are covered below.

## Disabling and uninstalling

**Disabling the bundle** immediately removes its injected stylesheet, One Dark token overrides, plugin attributes, event listeners, and output marks. The menu disappears and the host's built-in appearance returns. In detail:

- Ctrl+wheel zoom and Ctrl+Enter newline handling stop immediately.
- The **Hide left history** and **Polish output typography** styling is removed.
- Font sizes changed through the host's theme service are **host preferences** and remain after the plugin is disabled.
- The **Hide right info** item changes the host panel through the host's own toggle. If it left that panel hidden, disabling the plugin does not reopen it; use the host's right-panel toggle to show it again.
- Saved choices stay in `localStorage`. Re-enabling restores the saved toggles. One Dark resumes only if the host's active scheme is dark when the plugin activates; if it is light at that point, the saved One Dark choice is reset to `default`.

**Uninstalling** removes the bundle and its UI. The host's built-in appearance returns because the plugin code no longer runs. Browser `localStorage` is not cleared by uninstalling; remove the site data or the `byron-theme:*` keys if you also want to forget the saved choices. The host font sizes and right-panel visibility described above are also not reset by uninstalling.

## Credits and sources

The One Dark palette and syntax colors in this project are an independent, One Dark–inspired implementation. We gratefully acknowledge the Atom One Dark projects as the inspiration and source of the One Dark palette:

- [Atom One Dark Syntax](https://github.com/atom/one-dark-syntax) — MIT, Copyright (c) 2016 GitHub Inc.
- [Atom One Dark UI](https://github.com/atom/one-dark-ui) — MIT, Copyright (c) 2014 GitHub Inc.

The full upstream MIT notices are reproduced in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

This project is **not affiliated with, sponsored by, or endorsed by Atom or GitHub**. “One Dark” and the names of the upstream projects are used only to identify the inspiration and its colors.

## License

Byron Theme Workbench is released under the [MIT License](LICENSE).

Copyright (c) 2026 Byron Ye

## Issues and contributions

Please report bugs and compatibility problems through the [GitHub issue tracker](https://github.com/ByronYe/byron-theme/issues). Include your DSH version, host environment (Windows desktop or web), and clear reproduction steps when possible.

## Screenshots

These are real screenshots of the local DSH Web GUI **0.3.0-rc.4**, captured from an isolated profile running the packed `byron-theme@0.1.0` bundle. The view is a clean new session with no user conversation history.

### Theme and color menu

![Byron Theme Workbench Theme and Colors menu with One Dark and built-in appearance choices](assets/screenshots/01-theme-panel.png)

*The Colors submenu: One Dark under Plugin theme, with System, Light, and Dark under Built-in appearance.*

### One Dark applied

![A clean new DSH Web session with the Byron Theme Workbench One Dark palette applied](assets/screenshots/02-one-dark-conversation.png)

*One Dark on an empty new session: a calm, dark `#282c34` canvas with coordinated surfaces, controls, and text.*

### Layout and typography controls

![Byron Theme Workbench Layout submenu with Hide left history enabled and Polish output typography checked](assets/screenshots/03-layout-and-typography.png)

*The Layout submenu in One Dark. Hide left history is enabled here and the composer widens to use the space; Polish output typography is on by default.*
