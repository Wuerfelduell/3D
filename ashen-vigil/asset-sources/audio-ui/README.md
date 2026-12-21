# Sound and interface

- `manifest.json`: every sound, its files, suggested volume, loop flag, and when to play it.
- `ui/ui.js` and `ui/ui.css`: the interface, with the methods from ASSET-CONTRACT.md. `new GameUI(root, { assetBase, title })`; Options are listed below.
- `src/demo.html`: preview of the interface (serve this folder over http).
- `src/*.py`: the generators. Needs Python, numpy and ffmpeg.

## Options and methods added in version 2
- Constructor: `lang: 'de' | 'en'` (default `de`), `settings` (start values), `onSettings(settings)` (called with a full copy after every change made by the player).
- Settings and defaults: `mouseSensitivity` 1 (0.3 to 2), `invertY` false, `sfxVolume` 1 and `musicVolume` 1 (0 to 1), `quality` 'auto' ('low', 'medium', 'high'), `language` 'de', `hints` true. Missing or invalid values fall back to these. `settings.language` wins over `lang`.
- `setLanguage(lang)`, `setHints(visible)`: do not call `onSettings`.
- `announce(text, kind)` with kind 'parry', 'crit' or 'stagger'. Pass `null` as text to use the built-in word in the current language.
- The settings page opens from the title and pause menus without any call from the game. Esc there goes back one step and does not reach the game.
- `toast('No flasks left')` is translated. Other toast texts are shown as given.

## Notes for the game
- The interface never plays audio. The root element fires a `ui-sound` event with `detail` set to `ui_move`, `ui_confirm` or `ui_back`.
- Clicking a menu button closes that menu, shows the bars again where needed, then calls the callback. Exit pointer lock before opening a menu.
- Esc is left to the game. Call `hidePause()` when it is pressed during a pause.
- The buttons on the death and victory screens appear after 2.6 s.
- `setBoss` and `setPlayerHealth` draw the delayed yellow damage trail themselves.
- Music loops are seamless with Web Audio (`AudioBufferSourceNode.loop = true`), not with an `<audio>` element.

## Credits
All sounds and music were synthesised by the scripts in `src`, with no samples or recordings. The artwork is original SVG and CSS. Text uses Palatino Linotype, which ships with Windows and is not included here. No third-party credits are needed.
