# Lanternfall (working title)

A tile-laying dungeon game for 2 to 4 players on one screen. Vue 3, plain CSS, no build step.

**Play it online: https://erikdevos.github.io/squares-boardgame/**

The site is published from `main` with GitHub Pages: every push updates it within a few minutes.

To run it on your own computer:

```bash
npm start
```

Then open http://localhost:5180.

- `npm test` checks the rules
- `npm run simulate` lets bots play many games, for balancing
- Numbers and counts: `js/data/rules.js`
- Themes (names, texts, pictures): one folder each in `js/theme/`, colours in `css/themes.css`
- Plan and open work: [PLAN.md](PLAN.md), visuals: [ASSETS.md](ASSETS.md)
