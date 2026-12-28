# Plan: a tile-laying dungeon game for the browser

Working title: **Lanternfall** (placeholder, not checked for trademarks).

This is an original game in the same genre as Karak: explore by laying tiles, meet something in
each room, roll dice, collect gear, beat the final boss. It has its own name, explorers, enemies,
art, tile deck and numbers from the first version. Karak's artwork, characters, texts and tile
designs are not used, not even as temporary placeholders.

All names and pictures sit in one theme layer, so your own theme can replace the stand-in below
without touching the rules.

**Stand-in theme:** explorers with lanterns map a sunken observatory guarded by clockwork machines.
Look: deep teal, brass and paper white, drawn as flat blueprint-style shapes.

## 1. Rules for version 1

Numbers marked * are my own starting values, to be tuned by simulation and playtesting.

**Setup.** 2 to 4 players on one screen, passing the device. Each picks one of six explorers and
starts on the start tile with 5 health.

**Turn.** Two parts, in this order:

1. **Lay a tile.** Draw a tile from the bag and lay it anywhere on the map where it connects to at
   least one existing path. Other sides may end in a wall. A room always gets a token at once, on
   the room itself: an enemy or a locked chest. This cannot be skipped or moved elsewhere.
   Corridors bring no token.
2. **Move.** Walk up to 4 steps along connected tiles, including the one you just laid. Travelling
   between two gates is one step. An enemy blocks the way: you can step onto it to fight, but
   nobody passes until it is beaten (except the Diver).

You can walk between two tiles only if both have an exit on the shared side. Once all tiles are
laid, a turn is only the move.

**Other way to lay tiles.** The setup screen also offers "Discover by walking": step through an open
exit, and the new tile is laid there with its token on it. The default is `tileLaying` in
`js/data/rules.js`.

**Combat.** Two dice + tools, against the enemy's strength. After the roll you may use up
single-use weapons (+1 or +2 each) to turn a loss or tie into a win. They are gone after that.

| Result | Effect |
| --- | --- |
| Higher | You win and take its loot |
| Equal | No damage, you step back, the enemy stays |
| Lower | You lose 1 health and step back, the enemy stays |

**What ends a turn.** Using all steps, any fight, opening a chest, picking up an item, resting at
a healing spot, or choosing to stop.

**Health.** Ending your turn on a healing spot restores everything, also after stepping back onto it. At 0 health you skip your next turn and
return with 1 health.

**Bag.** 2 tools, 3 single-use weapons, 1 key. Treasure takes no space. If a slot is full, you choose
what stays behind on the tile, where anyone can pick it up.

**Curse.** Beating an Ink Eel lets you curse a player, who loses both abilities until
they rest at a healing spot or the curse moves to someone else. Only one player can be cursed.

**End.** The player with the most chests wins. The game ends in one of two ways:

- Someone beats the Great Orrery. The game stops at once, and the boss counts as 1.5 chests for
  that player. So 3 chests plus the boss (4.5) beats 4 chests.
- The tiles run out. The player who laid the last tile finishes that turn, and then the game stops.

Treasure from an enemy counts as 1 chest. With equal chests the player with the most health wins*;
if that is equal too, they share the win.

### Explorers*

| Explorer | Ability 1 | Ability 2 |
| --- | --- | --- |
| Surveyor | Walks through walls between explored tiles | Draws two tiles, places one, returns the other |
| Gambler | May reroll both dice once per fight; the second roll counts | Rolling a double gives +1 |
| Diver | May pass an enemy without fighting | Gets a fifth step when starting on a healing spot |
| Bellringer | +1 against an enemy while another player is at most 2 tiles away (walls do not matter) | Immune to the curse |
| Stoker | May spend 1 health for +2, once per fight | Regains 1 health after a turn without a fight |
| Tinker | Has a third tool slot | May turn two flares into a +1 tool |

### Tokens* (47)

| Token | Strength | Count | Gives |
| --- | --- | --- | --- |
| Rust Moth | 5 | 8 | Tool +1 |
| Lens Crab | 6 | 10 | Flare: light single-use weapon, +1 |
| Lockwarden | 7 | 8 | Key |
| Ink Eel | 8 | 5 | Harpoon: heavy single-use weapon, +2; also brings the curse |
| Brass Heron | 9 | 6 | Tool +2 |
| Tide Engine | 10 | 2 | Tool +3 |
| Drowned Astronomer | 11 | 1 | Treasure, counts as 1 chest |
| The Great Orrery | 15 | 1 | Star chart, counts as 1.5 chests, ends the game |
| Locked chest | none | 6 | 1 chest, costs a key |

### Tiles* (77 + start tile)

| Type | Straight | Corner | T | Cross | Total |
| --- | --- | --- | --- | --- | --- |
| Corridor | 6 | 6 | 6 | 4 | 22 |
| Corridor with gate | 4 | | | | 4 |
| Corridor with healing spot | | | 4 | | 4 |
| Room | 9 | 8 | 18 | 12 | 47 |

There are as many rooms as tokens, so the final boss is always somewhere in the deck.

**Two dead ends to prevent.** The map can close itself off, so a tile that would leave no open
exit while tiles remain is returned and redrawn. All players can also be stuck behind strong
enemies; the simulation in step 3 has to show how often that happens.

## 2. Tech

**Recommendation: Vue 3 as a single local file, no build step.** Alpine suits small page
interactions, but this board is a growing SVG, and Alpine's `x-for` relies on HTML `<template>`
elements, which do not work inside inline SVG. Vue handles that well and stays equally light to
set up. If you prefer Alpine, the board can be built from CSS grid cells instead of one SVG. The
rules engine is the same either way.

- Plain HTML, native CSS (custom properties, grid, nesting) and JavaScript modules.
- No Tailwind, bundler or TypeScript. JavaScript modules do need a small local web server
  (`tools/serve.js`, no extra packages).
- The rules engine is plain JavaScript that knows nothing about Vue or the screen.
- Every move is an action: `apply(state, action)` returns the new state. That makes saving, undo,
  tests and possibly online play later much easier.
- Dice and shuffles use a seed, so any game can be replayed exactly.
- Autosave in `localStorage`. Tests run with Node's built-in runner.

```
index.html
css/            base.css, board.css, panels.css, themes.css, phone.css
js/
  app.js        starts Vue
  engine/       state, tiles, movement, combat, turn, abilities, random
  data/         tiles.js, tokens.js, explorers.js   (numbers and counts)
  theme/        theme.js, art.js, fantasy/, tomb/, station/, diving/, neon/, dev/    (names, texts, drawings per theme)
  components/   board, tile, player panel, combat dialog, setup, score
assets/         tiles, explorers, enemies, items, ui
vendor/         Vue
tests/
```

## 3. Build steps

- [x] **Draw, lay and walk.** Tile bag, free placement, rotating, walking, pan and zoom.
- [x] **Fight and collect.** Tokens, dice, loot, bag, health, healing spots, gates, chests, the curse, final boss.
- [x] **Explorers.** All 12 abilities, each covered by a test.
- [x] **Basics of comfort.** Setup screen, turn hints, autosave, keyboard control.
- [x] **Feels like a table.** Two bags you reach into, a tile in your hand that you drag to the map,
  tokens and tiles that turn over, tumbling dice, loot that moves to your bag. A click or D skips
  ahead, and the "reduce motion" setting of your computer turns the movement off.
- [ ] **Playtest.** Play a few games and note what feels slow, unfair or unclear.
- [x] **Themes.** Fantasy castle (default), Egyptian tomb, Space station, Deep sea, Neon city and a plain Dev theme, to choose on the start screen or during a game. Looks only: the rules are shared.
- [x] **Player sheet.** Portrait, hearts, a place per kind of item, skills with icons, and a pile of won chests.
- [x] **Clear turns.** The next step, the current player and their pawn pulse. The side panel can be resized.
- [x] **Online.** Published from `main` with GitHub Pages: https://erikdevos.github.io/squares-boardgame/
- [x] **Phone.** Held upright, the map fills the screen. Players are small chips on top, the current step sits in a dock
  below, and sheets, log, rules and theme open in a drawer. Pinch to zoom, drag to move (`css/phone.css`).
- [ ] **Your own art.** Replace names, texts and drawings per theme using [ASSETS.md](ASSETS.md).
- [x] **Endings.** Boss beaten or tiles run out, with a score screen.
- [ ] **Balance, last.** Two rounds done after playtests (first no keys, then too many keys and chests). See below.

Not in version 1: online play, accounts, sound, undo.

### Notes for balancing

Goal: the best player ends on 3 or 4 chests before the boss counts, and only rarely on 5.

Simulated games with the numbers above (200 per player count and per mode). The simulated players
are simple, so treat this as a hint. A real playtest counts for more.

| Draw and place | 2 players | 3 players | 4 players |
| --- | --- | --- | --- |
| Chests of the best player, without the boss, middle game | 3 | 3 | 2 |
| Best player has 5 or more | about 10% | about 2% | under 1% |
| First key won in round, middle game | 4 | 3 | 3 |
| First key won in round, slowest tenth | 11 or later | 7 to 8 or later | 6 to 7 or later |
| Games ended by the boss | about 87% | about 60% | about 31% |

- The boss has strength 15, so you need 16 or more. Two dice give 12 at most, so it takes at least +4
  from weapons, and then still luck: +6 wins 17% of the time, +8 wins 42%, +10 wins 72%.
- "Discover by walking" (100 games per player count) gives two players more chests: the best player has
  4 in the middle game and 5 or more in about 19% of games. The boss ends about 60%, 23% and 11%.
- A simulated player can lock itself in by refusing every bad fight. That is not a dead end in the rules.
- The boss is in the shuffled bag like any other token. Over 47,000 shuffles it came equally often at
  every grab, from the first to the last.
- Still uneven: the Surveyor and Stoker win most with 3 or 4 players, the Diver and Tinker least (100 games per player count).

## 4. Choices for you

The first version uses these defaults. All of them can still change.

| Choice | Default |
| --- | --- |
| Framework | Vue 3, no build step |
| Players | 2 to 4 on one device, each a person or the computer. Default: you against one computer |
| Language on screen | English, with all texts in one file |
| Main device | Laptop, tablet, and phones held upright |
| Choosing explorers | Players choose, with a random button |
