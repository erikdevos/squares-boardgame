# Lanternfall (working title)

A tile-laying dungeon game for 2 to 4 players on one screen, or on your own against the computer. Vue 3, plain CSS, no build step.

**Play it online: https://erikdevos.github.io/squares-boardgame/**

## How to play

An original game with its own world, characters and artwork. The names below come from the default theme, Fantasy castle; the other themes use other names for the same rules.

**Goal:** have the most chests when the game ends. A bag of gold counts as 1 chest, and beating the final boss as 1.5.

### Against the computer

You play against one computer opponent unless you change it. On the start screen you choose for every seat who plays it, a person or the computer, so any mix works. The computer follows the same rules and does not know what is in the bags. Click anywhere, or press D, to speed up its turn.

### Your turn

1. **Lay a tile.** Draw a tile from the bag, turn it as you like and lay it anywhere it connects to the map.
2. **Grab a token.** If the tile is a room, a random token lands in it at once: an enemy, the final boss or a locked chest. You can't skip this.
3. **Move.** Walk up to 4 steps along connected paths. An enemy blocks the way until it is beaten.

Your turn ends when you choose to, when your steps run out, or after a fight, opening a chest or taking an item.

On the start screen you can also choose "Discover by walking": you then draw a tile when you step through an open exit, and it is laid right there.

### Fights

Step onto an enemy to fight it. Roll two dice and add your weapons. After the roll you may use up single-use weapons to raise your total.

| Your total | What happens |
| --- | --- |
| Higher than the enemy's strength | You win the reward |
| Equal | A tie: no damage, you step back |
| Lower | You lose 1 health and step back |

| Enemy | Strength | Reward |
| --- | --- | --- |
| Goblin | 5 | Short spear, +1 in every fight |
| Grumpy Toadstool | 6 | Throwing knife, +1 once |
| Gargoyle | 7 | Key |
| Bog Witch | 8 | Ember axe, +2 once, and you may curse another player |
| Black Knight | 9 | Longsword, +2 in every fight |
| Cave Troll | 10 | Morning star, +3 in every fight |
| Robber Baron | 11 | Bag of gold, counts as 1 chest |
| The Bramble King (final boss) | 15 | Counts as 1.5 chests and ends the game |

Two dice give 12 at most, so you need upgrades before you can beat the boss.

### Good to know

- **Chests:** a key opens one chest. You can carry one key at a time.
- **Carrying:** you have room for 2 weapons and 3 single-use weapons. What you leave behind stays on the tile for anyone.
- **Health:** you start with 5. End your turn on a healing well to get it all back. At 0 you miss a turn and get up with 1.
- **Curse:** switches off your hero's abilities until you end a turn on a healing well. Only one player can be cursed at a time.
- **Secret stairs:** all connect to each other, for one step.

### Heroes

| Hero | Abilities |
| --- | --- |
| Wizard | Walks through walls between explored tiles. Draws two tiles and places one. |
| Jester | May reroll both dice once per fight; the second roll counts. A double gives +1. |
| Ranger | May pass enemies without a fight. Has five steps when starting on a healing well. |
| Knight | +1 against an enemy while another player is at most two tiles away. Immune to the curse. |
| Berserker | May spend 1 health for +2, once per fight. Regains 1 health after a turn without a fight. |
| Blacksmith | Has a third weapon slot. Can turn two throwing knives into a +1 weapon. |

### End of the game

The game ends as soon as the final boss is beaten, or after the turn in which the last tile is laid. Most chests wins. If that is equal, most health wins, and if that is equal too, players share the win.

## Run and change it

The site is published from `main` with GitHub Pages: every push updates it within a few minutes.

To run it on your own computer:

```bash
npm start
```

Then open http://localhost:5180.

- `npm test` checks the rules
- `npm run simulate` lets bots play many games, for balancing
- Numbers and counts: `js/data/rules.js`
- How the computer decides: `js/engine/bot.js`, its pace: `BOT_PACE` in `js/app.js`
- Themes (names, texts, pictures): one folder each in `js/theme/`, colours in `css/themes.css`
- Plan and open work: [PLAN.md](PLAN.md), visuals: [ASSETS.md](ASSETS.md)
