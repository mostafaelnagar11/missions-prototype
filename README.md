# Missions prototype

A clickable prototype of the redesigned Missions screens, for Chatbase’s product design exercise. It is not the live product. People, companies and figures are made up.

Open `index.html` in a browser. Nothing to install.

## Moving around

- Click through as Dana would. Rows open in place, panels slide over the page, and the queue and the go-live check update as she decides.
- Only what the Figma file shows is built. A click that leads nowhere outlines what works.
- **Skip ahead**, in the top bar, moves on where only time passes.
- The menu in the top bar opens any screen or state. `←` and `→` step through them.
- `H` hides the top bar.
- Each has its own link, for example `index.html#4.3`.

## Files

| Path | What it holds |
| --- | --- |
| `index.html` | The screens, numbered as in the Figma file |
| `css/tokens.css` | Colour variables, with the same names as in Figma |
| `css/screens.css` | Styles for the screens |
| `css/app.css` | Top bar, scaling and on/off states |
| `js/links.js` | Where each control leads |
| `js/pages.js` | The pages that change in place: brief, go-live check, queue, results |
| `js/app.js` | Moving around, panels and shared controls |

Fonts: Inter, Geist and Geist Mono, under the SIL Open Font License.
