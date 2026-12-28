# Checklist: context and visuals

The game has six themes, each with its own original drawings and texts:

| Theme | Folder | Setting |
| --- | --- | --- |
| Fantasy castle ("Mosswall Castle"), the default | `js/theme/fantasy/` | A gray stone castle overgrown with leaves and branches |
| Egyptian tomb ("Tomb of the Silent Sun") | `js/theme/tomb/` | A painted sandstone tomb in lapis, gold and turquoise |
| Space station ("Station Ombra") | `js/theme/station/` | A silent station in cool gray and orange, overgrown by a glowing plant |
| Deep sea ("Lanternfall") | `js/theme/diving/` | A sunken observatory in brass and sea green, overgrown with coral and kelp |
| Dev ("Dev mode") | `js/theme/dev/` | No theme: gray shapes and labels that say what a piece does |
| Neon city ("Halogen Row") | `js/theme/neon/` | A locked-down city at night in yellow, pink and cyan |

To replace a drawing, put your own file in the project and add it to `images` in that theme's
`texts.js`, using the file name below without extension as the id:

```js
images: { 'corridor-straight': 'assets/neon/tiles/corridor-straight.svg' }
```

The ids are the same in every theme. They follow the deep sea names, so `rust-moth` is the Ad Drone
in Neon city and the Goblin in Fantasy castle, and `surveyor-pawn` is the Breacher or the Wizard. The lists below use `assets/<theme>/` as the folder.

**Adding a theme:** copy a theme folder, change `texts.js` and `art.js`, add it to `THEMES` in
`js/theme/theme.js` (the first one there is the default), and give it a colour block in `css/themes.css`. `npm test` tells you if a text
or drawing is missing.

This works for tiles, enemies, pawns, items, `tile-back`, `token-back`, portraits and
ability icons. The other interface images are not used on screen yet.

## Context

- [x] Rules reference: the Dutch rulebook PDF you supplied (8 pages, all readable)
- [ ] Your answers to "Choices for you" in [PLAN.md](PLAN.md)
- [x] Your theme: neon, yellow, retro-futuristic gradients. A few reference images for the mood are still welcome
- [ ] What you enjoy most in the physical game, and what annoys you
- [ ] How long a game should take

A library of the original tiles is **not needed**. The tile shapes are simple exit patterns
(straight, corner, T, cross), and this game has its own deck and artwork.

## Format

- SVG preferred, otherwise WebP or PNG. Square tiles at 512 x 512 px.
- Exits sit in the middle of a side and are a quarter of the side wide, so all tiles line up.
- Draw each tile once. The game rotates it, so avoid text and strong directional shadows.
- Tokens, items and pawns need a transparent background and must be readable at 48 px.
- Use only art you made, commissioned or have a licence for.

## Tiles: `assets/<theme>/tiles/` (12)

- [ ] `healing-spot-cross.svg` start tile
- [ ] `corridor-straight.svg`
- [ ] `corridor-corner.svg`
- [ ] `corridor-t.svg`
- [ ] `corridor-cross.svg`
- [ ] `gate.svg` straight
- [ ] `healing-spot.svg` T
- [ ] `room-straight.svg`
- [ ] `room-corner.svg`
- [ ] `room-t.svg`
- [ ] `room-cross.svg`
- [ ] `tile-back.svg` back of a tile

## Explorers: `assets/<theme>/explorers/` (6 portraits, 6 pawns, 12 ability icons)

Per explorer: `name-portrait`, `name-pawn`, `name-ability-1`, `name-ability-2`. The portrait is on the
player sheet: upright, 4:5 (for example 480 x 600 px). The whole picture is shown. Ability icons are square and shown at about 24 px.

- [ ] Surveyor
- [ ] Gambler
- [ ] Diver
- [ ] Bellringer
- [ ] Stoker
- [ ] Tinker

## Enemies: `assets/<theme>/enemies/` (8)

- [ ] `rust-moth.svg`
- [ ] `lens-crab.svg`
- [ ] `ink-eel.svg`
- [ ] `lockwarden.svg`
- [ ] `brass-heron.svg`
- [ ] `tide-engine.svg`
- [ ] `drowned-astronomer.svg`
- [ ] `great-orrery.svg` final boss, also used large

## Items: `assets/<theme>/items/` (9)

- [ ] `tool-1.svg`
- [ ] `tool-2.svg`
- [ ] `tool-3.svg`
- [ ] `flare.svg` light single-use weapon (+1)
- [ ] `blast.svg` heavy single-use weapon (+2)
- [ ] `key.svg`
- [ ] `chest.svg`
- [ ] `treasure.svg`
- [ ] `chart.svg` star chart, final boss reward

## Interface: `assets/<theme>/ui/`

- [ ] `logo.svg`
- [ ] `background.svg` table behind the board
- [ ] `heart-full.svg` and `heart-empty.svg`
- [ ] `step.svg` steps left this turn
- [ ] `curse.svg` curse marker
- [ ] `token-back.svg`
- [ ] Dice: drawn in CSS, no image needed
- [ ] Heading and text font, with web licence
- [ ] Colour palette: background, floor, wall, accent, danger, and one colour per player

## Texts: `texts.js` in each theme folder

- [ ] Game title and one-line intro
- [ ] Names of explorers, enemies and items
- [ ] One-line ability descriptions
- [ ] Short lines for win, lose, draw and end of game
