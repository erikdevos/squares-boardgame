import { createApp, nextTick } from '../vendor/vue.esm-browser.prod.js';
import { theme, THEMES, itemId } from './theme/theme.js';
import { RULES, EXPLORERS, GUARDIANS, SINGLE_USE } from './data/rules.js';
import { createGame, apply, legalActions, reachable, currentPlayer, fightParts, fightTotal, lastTurn, toolBonus } from './engine/game.js';
import { decide } from './engine/bot.js';
import { DIRS, exits } from './engine/board.js';
import { tilePicture, tileBackPicture, tileBackArt, tokenPicture, tokenBackPicture, tokenBackArt, itemPicture } from './theme/art.js';
import { Icon, Die, PlayerSheet, PlayerChip, Rules, Skills, TilePreview, Bag, ThemePicker } from './components/parts.js';
import { play, wait, pause, hurry, calm, reduced } from './components/motion.js';
import { Board } from './components/board.js';

const SAVE = 'lanternfall-save-2';
const load = () => {
  try {
    // Games from before the single-use weapons: the old travel item becomes the heavy one.
    const game = JSON.parse(localStorage.getItem(SAVE)?.replaceAll('"line"', '"blast"') ?? 'null');
    if (game) game.log = game.log.filter((m) => m.id !== 'usedLine');
    // Tokens are laid automatically now, so a game saved while choosing a room cannot go on.
    return game && game.phase !== 'token' ? Object.freeze(game) : null;
  } catch { return null; }
};

// Width of the side panel. The player can drag its edge; the choice is remembered.
const SIDE = { key: 'lanternfall-side', start: 451, min: 340 };
const widest = () => Math.max(SIDE.min, Math.min(820, Math.round(innerWidth * (innerHeight < 500 ? 0.42 : 0.6))));
const clampSide = (px) => Math.round(Math.min(widest(), Math.max(SIDE.min, px)));
const loadSide = () => { try { return Number(localStorage.getItem(SIDE.key)) || SIDE.start; } catch { return SIDE.start; } };

// A phone held upright: the map fills the screen and the sheets stay away until you ask for them.
// The same condition is in the style sheets.
const PHONE = matchMedia('(max-width: 820px) and (orientation: portrait)');
const TOUCH = matchMedia('(hover: none)');

// The label under the score: a star, a shield and a broken heart.
const VERDICTS = {
  win: { text: 'You win', icon: 'M10 1.500L12.600 7L18.500 7.700L14.100 11.800L15.300 17.700L10 14.700L4.700 17.700L5.900 11.800L1.500 7.700L7.400 7Z' },
  tie: { text: 'A tie: no damage', icon: 'M10 1.500L17 4V10Q17 15.500 10 18.500Q3 15.500 3 10V4Z' },
  lose: { text: 'You lose 1 health', icon: 'M9 17L2 10A4.700 4.700 0 0 1 9 4L7.500 8L10.500 11ZM11 17L18 10A4.700 4.700 0 0 0 11.500 3.800L10 7.800L13 10.800Z' },
};

const BOT_VERDICTS = { win: { text: 'The computer wins' }, lose: { text: 'It loses 1 health' } };

// How long you can look at things before the computer goes on, in milliseconds.
const BOT_PACE = { move: 380, roll: 800, reroll: 900, flare: 900, blast: 900, stoke: 900, resolve: 1200, static: 900, leave: 900 };
const BOT_PAUSE = 600; // before everything else

const App = {
  components: { Icon, Die, PlayerSheet, PlayerChip, Rules, Skills, TilePreview, Bag, ThemePicker, Board },
  data: () => ({
    theme, EXPLORERS, RULES,
    defs: THEMES.map((t) => t.art.defs ?? '').join(''), // gradients, shared by all drawings
    game: null,
    saved: load(),
    seats: [{ name: 'Player 1', explorer: 'surveyor', bot: false }, { name: 'Computer', explorer: 'gambler', bot: true }],
    option: 0,
    mode: RULES.tileLaying,
    rot: 0, // how the player holds the new tile
    spot: null, // where the player put it, not final yet
    walking: false,
    busy: false, // something is moving over the table
    flyers: [], // pieces in the air
    reveal: null, // the room you just laid, while its token is still in the bag
    hidden: '', // tile whose pieces are in the air
    held: null, // where you are dragging the tile in your hand
    rolling: null, // faces of the dice while they tumble
    counted: null, // how many parts of your total are added up so far; null means all
    mayEnd: true,
    showHelp: false,
    showThemes: false,
    side: loadSide(), // wanted width of the side panel
    room: widest(), // the most this window allows
    sizing: false,
    phone: PHONE.matches,
    touch: TOUCH.matches,
    drawer: null, // on a phone: 'menu', or the number of the player whose sheet is open
  }),
  computed: {
    me() { return currentPlayer(this.game); },
    info() { return theme.explorers[this.me.explorer]; },
    actions() { return legalActions(this.game); },
    // The computer's turn: you can look around, but not touch its things.
    botTurn() { return Boolean(this.game) && this.game.phase !== 'over' && Boolean(this.me.bot); },
    botDoes() {
      if (this.reveal) return 'Reaches into the token bag…';
      return { draw: 'Reaches into the tile bag…', place: 'Lays a tile…', loot: 'Leaves something behind…', static: 'Picks someone to curse…' }[this.game.phase] ?? 'Is on the move…';
    },
    tap() { return this.touch ? 'Tap' : 'Click'; },
    gear() { return [...this.me.tools.map((value) => itemId({ type: 'tool', value })), ...this.me.charges, ...Array(this.me.keys).fill('key')]; },
    here() { return this.game.tiles[`${this.me.x},${this.me.y}`]; },
    targets() {
      if (this.walking || this.busy || this.reveal || this.botTurn) return [];
      if (this.hand) {
        return this.hand.spots.filter((s) => s !== this.ghost?.spot).map(({ x, y }) => ({ type: 'spot', x, y }));
      }
      return [
        ...reachable(this.game).map((t) => ({ type: 'move', ...t })),
        ...this.actions.filter((a) => a.type === 'explore'),
      ];
    },
    // Your total, part by part while it is being added up.
    shownParts() { return this.rolling ? this.fight.parts.filter((p) => p.id !== 'dice') : this.fight.parts.slice(0, this.counted ?? undefined); },
    tally() { return this.fight.dice && !this.rolling ? this.shownParts.reduce((sum, p) => sum + p.value, 0) : '?'; },
    // What the dice have to do, before you roll.
    needed() {
      const more = this.fight.strength - this.fight.total;
      return more < 2 ? 'Any roll wins' : more < 12 ? `Roll more than ${more} to win` : 'The dice alone are not enough here';
    },
    verdict() {
      const f = this.fight;
      return f?.dice && !this.rolling && this.counted === null ? { outcome: f.outcome, ...VERDICTS[f.outcome], ...(this.botTurn && BOT_VERDICTS[f.outcome]) } : null;
    },
    // The tile in your hand, and the ghost of it on the map once a spot is chosen.
    hand() {
      if (this.game.phase !== 'place') return null;
      return this.game.pending.options[this.option] ?? this.game.pending.options[0];
    },
    ghost() {
      if (!this.hand) return null;
      const { card, spots } = this.hand;
      const spot = spots.length === 1 ? spots[0] : spots.find((s) => s.x === this.spot?.x && s.y === this.spot?.y);
      if (!spot) return null;
      return { x: spot.x, y: spot.y, card, spot, rot: this.fitting(card, spot, this.rot), count: spot.rotations.length };
    },
    stages() {
      if (this.game.mode !== 'free') return [];
      const now = ['draw', 'place'].includes(this.game.phase) ? 0 : this.reveal ? 1 : 2;
      return ['Lay a tile', 'Grab a token', 'Move'].map((name, i) => ({ name, now: i === now, done: i < now }));
    },
    fight() {
      if (this.game.phase !== 'fight') return null;
      const f = this.game.pending;
      const strength = GUARDIANS[f.guardian].strength;
      const total = fightTotal(this.game);
      return {
        ...f, strength, total, parts: fightParts(this.game), loot: itemId(GUARDIANS[f.guardian].loot),
        outcome: total > strength ? 'win' : total === strength ? 'tie' : 'lose',
      };
    },
    handTiles() { return this.game.phase === 'place' ? this.game.pending.options : []; },
    // What the room you just laid turned out to hold.
    found() {
      const last = this.game.log.at(-1);
      return this.game.phase === 'move' && last?.id === 'found' && last.player === this.game.current
        && last.round === this.game.round ? last.token : null;
    },
    final() { return this.game.phase !== 'over' && lastTurn(this.game); },
    winners() {
      const names = this.game.ranking.filter((r) => r.won).map((r) => this.game.players[r.player].name);
      return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)} share the win` : `${names[0]} wins`;
    },
    // The sheet of the player whose turn it is lies on top, then the others in turn order.
    sheets() {
      const { players, current } = this.game;
      return players.map((_, i) => (current + i) % players.length)
        .map((i) => ({ i, player: players[i], bonus: toolBonus(this.game, i) }));
    },
    sideNow() { return Math.min(this.side, this.room); },
    sideMin: () => SIDE.min,
    // Steps where nothing on the map can be used. A phone then keeps the space for the choices.
    focused() { return ['fight', 'loot', 'static', 'over'].includes(this.game.phase); },
    // Nothing left to do here but end the turn.
    onlyEnd() { return !this.targets.length && !['fight', 'open', 'pickup'].some((t) => this.can(t)); },
    // Taking the result is the obvious step, unless a lost roll can still be improved.
    settled() { return this.fight?.outcome === 'win' || !['reroll', 'flare', 'blast', 'stoke'].some((t) => this.can(t)); },
    // Your single-use weapons, once the dice are down. finishes: this one alone turns the fight into a win.
    oneShots() {
      if (!this.fight?.dice || this.fight.outcome === 'win') return [];
      const list = Object.entries(SINGLE_USE).filter(([id]) => this.can(id)).map(([id, bonus]) => {
        const total = this.fight.total + bonus;
        return { id, total, count: this.me.charges.filter((c) => c === id).length, wins: total > this.fight.strength };
      });
      const cheapest = list.find((w) => w.wins);
      return list.map((w) => ({ ...w, finishes: w === cheapest }));
    },
    unmoved() { return this.game.mode === 'free' && this.game.steps >= RULES.steps; },
    messages() { // the log keeps quiet about a token you have not seen yet
      const end = this.reveal ? this.game.log.findLastIndex((m) => m.id === 'found') : this.game.log.length;
      return this.game.log.slice(0, end).slice(-7).reverse();
    },
    openSeats() { return EXPLORERS.filter((e) => !this.seats.some((s) => s.explorer === e)); },
  },
  watch: {
    async drawer(now, before) {
      if (now === null || before !== null) return;
      await nextTick();
      this.$refs.drawer?.showModal();
    },
    phone() { this.drawer = null; },
    game(g, before) {
      if (g?.phase === 'move' && before?.phase === 'place') this.guardEnd();
      this.option = 0;
      this.rot = 0;
      this.spot = null;
      if (!g) return;
      if (g.phase === 'over') localStorage.removeItem(SAVE);
      else localStorage.setItem(SAVE, JSON.stringify(g));
      this.playBot();
    },
  },
  mounted() {
    window.addEventListener('keydown', this.onKey);
    window.addEventListener('resize', () => { this.room = widest(); });
    PHONE.addEventListener('change', (e) => { this.phone = e.matches; });
    TOUCH.addEventListener('change', (e) => { this.touch = e.matches; });
  },
  // The box with the current step grows and shrinks smoothly instead of jumping.
  beforeUpdate() { this.tall = this.$refs.turn?.offsetHeight; },
  updated() {
    const box = this.$refs.turn;
    if (!box || !this.tall || reduced()) return;
    this.growing?.cancel();
    const now = box.offsetHeight;
    if (Math.abs(now - this.tall) < 3) return;
    this.growing = box.animate([{ height: `${this.tall}px`, overflow: 'hidden' }, { height: `${now}px`, overflow: 'hidden' }], { duration: 240, easing: 'ease-out' });
  },
  methods: {
    itemId,
    capital: (text) => text[0].toUpperCase() + text.slice(1),
    start() {
      const players = this.seats.map((s, i) => ({ ...s, name: s.name.trim() || `${s.bot ? 'Computer' : 'Player'} ${i + 1}` }));
      this.game = Object.freeze(createGame({ players, mode: this.mode }));
    },
    resume() { this.game = this.saved; },
    guardEnd() { // a double click must not end the turn by accident
      this.mayEnd = false;
      clearTimeout(this.endTimer);
      this.endTimer = setTimeout(() => { this.mayEnd = true; }, 600);
    },
    hurry,
    setSide(px) {
      this.side = clampSide(px);
      try { localStorage.setItem(SIDE.key, this.side); } catch { /* not remembered, still works */ }
    },
    resetSide() { this.setSide(SIDE.start); },
    grip(e) { // drag the edge of the side panel
      if (e.button) return;
      e.preventDefault();
      const bar = e.currentTarget;
      const shift = e.clientX + this.sideNow; // keeps the edge under the pointer
      bar.setPointerCapture(e.pointerId);
      this.sizing = true;
      const move = (ev) => { this.side = clampSide(shift - ev.clientX); };
      const drop = () => {
        for (const [type, f] of [['pointermove', move], ['pointerup', drop], ['pointercancel', drop]]) bar.removeEventListener(type, f);
        this.sizing = false;
        bar.blur(); // the arrow keys are for walking again
        this.setSide(this.side);
      };
      for (const [type, f] of [['pointermove', move], ['pointerup', drop], ['pointercancel', drop]]) bar.addEventListener(type, f);
    },
    gripKey(e) {
      const to = { ArrowLeft: this.sideNow + 20, ArrowRight: this.sideNow - 20, Home: SIDE.min, End: this.room, Enter: SIDE.start }[e.key];
      if (!to) return;
      e.preventDefault(); // arrow keys walk otherwise
      this.setSide(to);
    },
    async unfold(panel) { // Rules or Theme, below the log
      this[panel] = !this[panel];
      await nextTick();
      if (this[panel]) document.querySelector(panel === 'showHelp' ? 'aside .help' : 'aside .themes').scrollIntoView({ block: 'nearest' });
    },
    async quit() {
      if (this.busy) { // only during the computer's turn: let the pieces land first
        hurry();
        await this.shown;
        await nextTick(); // the last move is saved by now
      }
      this.reveal = null;
      this.drawer = null;
      this.saved = load();
      this.game = null;
    },
    // The first free name: Player 1, Player 2, or Computer, Computer 2.
    freeName(bot) {
      const names = ['', 2, 3, 4].map((n) => (bot ? `Computer ${n}`.trim() : `Player ${n || 1}`));
      return names.find((name) => !this.seats.some((s) => s.name === name));
    },
    addSeat() { // one more of what your last opponent is
      const { bot } = this.seats.at(-1);
      this.seats.push({ name: this.freeName(bot), explorer: this.openSeats[0], bot });
    },
    setBot(seat, bot) { // a name you typed yourself stays
      if (seat.bot === bot) return;
      seat.bot = bot;
      if (/^((Player|Computer)( \d)?)?$/.test(seat.name.trim())) seat.name = this.freeName(bot);
    },
    choose(seat, explorer) { // taking someone's explorer swaps the two
      const other = this.seats.find((s) => s.explorer === explorer);
      if (other) other.explorer = seat.explorer;
      seat.explorer = explorer;
    },
    randomise() {
      const pool = [...EXPLORERS];
      for (const s of this.seats) [s.explorer] = pool.splice(Math.floor(Math.random() * pool.length), 1);
    },
    act(action) { this.game = Object.freeze(apply(this.game, action)); },
    can(type) { return this.actions.find((a) => a.type === type); },
    // First rotation that fits the spot, starting from how the tile is held now.
    fitting(card, spot, from) {
      for (let i = 0; i < 4; i++) {
        const fit = spot.rotations.find((r) => exits(card.shape, r) === exits(card.shape, (from + i) % 4));
        if (fit !== undefined) return fit;
      }
      return spot.rotations[0];
    },
    rotate() {
      if (!this.hand || this.busy || this.botTurn) return;
      this.rot = this.ghost
        ? this.fitting(this.hand.card, this.ghost.spot, (this.ghost.rot + 1) % 4) : (this.rot + 1) % 4;
    },

    // ---------- things that happen on the table ----------

    // Runs one sequence at a time. A click anywhere hurries it along.
    show(sequence) {
      if (!this.busy) this.shown = this.run(sequence);
      return this.shown;
    },
    async run(sequence) {
      this.busy = true;
      try { await sequence(); } finally {
        calm();
        Object.assign(this, { busy: false, flyers: [], hidden: '', rolling: null, counted: null });
        this.guardEnd();
      }
    },
    // Pieces fly from one place to another and turn over on the way. big: hold it up in the middle first.
    async fly(list) {
      this.flyers = list.map((f, id) => ({ ...f, id }));
      await nextTick();
      const at = (r, lift = 0, grow = 1) => ({
        transform: `translate(${r.left + r.width / 2 - 50}px, ${r.top + r.height / 2 - 50 - lift}px) scale(${(r.width * grow) / 100})`,
      });
      const between = (a, c) => ({
        left: (a.left + c.left) / 2, top: (a.top + c.top) / 2, width: (a.width + c.width) / 2, height: (a.height + c.height) / 2,
      });
      await Promise.all(this.flyers.map(({ id, from, to, big }) => {
        const el = document.getElementById(`flyer-${id}`);
        const time = big ? 2000 : 750;
        const path = big
          ? [at(from), { ...at(big), offset: 0.28 }, { ...at(big, 0, 1.06), offset: 0.76 }, at(to)]
          : [at(from), { ...at(between(from, to), 50, 1.15), offset: 0.5 }, at(to)];
        const turn = [0, 0, 180, 180].map((d, i) => ({
          transform: `rotateY(${d}deg)`, offset: (big ? [0, 0.3, 0.5, 1] : [0, 0.25, 0.8, 1])[i],
        }));
        return Promise.all([play(el, path, time), play(el?.firstElementChild, turn, time)]);
      }));
    },

    // Reach into the tile bag; the tile turns over on its way to your hand.
    draw(action) {
      return this.show(async () => {
        const bag = this.$refs.tileBag;
        await bag.reach(tileBackArt(), 0.3);
        const from = bag.heldRect();
        this.act(action);
        await nextTick();
        const hands = [...document.querySelectorAll('.hand-tile')];
        const flight = this.fly(this.handTiles.map((o, i) => ({
          from, to: hands[i].getBoundingClientRect(), back: tileBackPicture(), front: tilePicture(o.card),
        })));
        await nextTick();
        bag.letGo();
        await flight;
      });
    },
    place() {
      if (!this.ghost || this.busy) return;
      const { x, y, rot } = this.ghost;
      this.act({ type: 'place', option: this.option, x, y, rot });
      const tile = this.game.tiles[`${x},${y}`];
      if (tile.guardian || tile.vault) this.reveal = { x, y, token: tile.guardian || 'vault' };
    },
    // Reach into the token bag; the token is shown to everyone and lands in the new room.
    grabToken() {
      return this.show(async () => {
        const { x, y, token } = this.reveal;
        const { tokenBag: bag, board } = this.$refs;
        await bag.reach(tokenBackArt(), 0.48);
        const flight = this.fly([{
          from: bag.heldRect(), to: board.tokenRect(x, y), big: board.middle(),
          back: tokenBackPicture(), front: tokenPicture(token, GUARDIANS[token]?.strength),
        }]);
        await nextTick();
        bag.letGo();
        await flight;
        this.reveal = null;
      });
    },
    // What you win, open or pick up goes from the map to its own place on your sheet.
    take(action, back, front, item) {
      return this.show(async () => {
        const { x, y } = this.me;
        const from = this.$refs.board.tokenRect(x, y);
        const kind = { tool: 'tool', flare: 'item', blast: 'item', key: 'key' }[item];
        const group = kind ? `.sheet.active .${kind}` : '.sheet.active .pile';
        const place = document.querySelector(this.phone ? '.chip.active .icon' : `${group} li.empty`)
          ?? document.querySelector(`${group} li:last-child`);
        const box = place.getBoundingClientRect();
        const size = this.phone ? box.width : 46;
        const to = { left: box.left, top: Math.min(box.top, innerHeight + 40), width: size, height: size };
        const flight = this.fly([{ from, to, back, front }]);
        this.hidden = `${x},${y}`;
        await flight;
        this.act(action);
      });
    },
    roll(type) {
      return this.show(async () => {
        const face = () => 1 + Math.floor(Math.random() * 6);
        this.rolling = [face(), face()];
        this.act({ type }); // the real result is fixed now; the tumbling is only for show
        for (let i = 0; i < 8; i++) {
          await wait(90);
          this.rolling = [face(), face()];
        }
        // The dice land, then every bonus is added, and only then you see how it ends.
        this.counted = 1;
        this.rolling = null;
        await wait(420);
        while (this.counted < this.fight.parts.length) {
          this.counted += 1;
          await wait(340);
        }
        this.counted = null;
        await wait(380);
      });
    },
    resolve() {
      const { outcome, guardian, strength, loot } = this.fight;
      if (outcome !== 'win') return this.act({ type: 'resolve' });
      return this.take({ type: 'resolve' }, tokenPicture(guardian, strength), itemPicture(loot === 'treasure' ? 'vault' : loot), GUARDIANS[guardian].loot.type);
    },
    open() { return this.take({ type: 'open' }, tokenPicture('vault'), itemPicture('vault'), 'treasure'); },
    pickup(action) {
      const art = itemPicture(itemId(action.item));
      return this.take(action, art, art, action.item.type);
    },

    // ---------- the computer ----------

    // Plays on until it is a person's turn, with the same moves over the table as yours.
    async playBot() {
      if (this.botPlays || !this.botTurn) return;
      this.botPlays = true;
      try {
        while (this.botTurn) await this.botStep();
      } finally {
        this.botPlays = false;
        calm();
        this.guardEnd();
      }
    },
    async botStep() {
      await this.shown; // your own last move may still be going on
      const { game } = this;
      if (!this.botTurn) return;
      if (this.reveal) {
        await pause(BOT_PAUSE);
        if (this.game === game) await this.grabToken();
        return;
      }
      const action = decide(game);
      const { type } = action;
      if (type === 'place') { // hold the tile over its spot first
        await pause(BOT_PAUSE);
        if (this.game !== game) return;
        Object.assign(this, { option: action.option, rot: action.rot, spot: action });
      }
      await pause(BOT_PACE[type] ?? BOT_PAUSE);
      if (this.game !== game) return; // you went back to the menu meanwhile
      if (type === 'draw' || type === 'explore') await this.draw(action);
      else if (type === 'place') this.place();
      else if (type === 'roll' || type === 'reroll') await this.roll(type);
      else if (type === 'resolve') await this.resolve();
      else if (type === 'open') await this.open();
      else if (type === 'pickup') await this.pickup(action);
      else this.act(action);
    },

    // Pick the tile up from your hand and drag it over the map; it snaps to every spot where it fits.
    lift(e, i) {
      if (this.busy || this.botTurn || e.button) return;
      this.option = i;
      const start = { x: e.clientX, y: e.clientY };
      const above = e.pointerType === 'mouse' ? 0 : 60; // your finger must not cover the tile
      const move = (ev) => {
        if (ev.pointerId !== e.pointerId) return;
        if (!this.held && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < 6) return;
        this.held = { x: ev.clientX, y: ev.clientY - above };
        const cell = this.$refs.board.cellAt(ev.clientX, ev.clientY - above);
        this.spot = this.hand.spots.find((s) => s.x === cell?.x && s.y === cell?.y) ?? null;
      };
      const drop = (ev) => {
        if (ev.pointerId !== e.pointerId) return;
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', drop);
        window.removeEventListener('pointercancel', drop);
        if (this.held) { this.dropped = true; setTimeout(() => { this.dropped = false; }); }
        this.held = null;
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', drop);
      window.addEventListener('pointercancel', drop);
    },
    tapHand(i) { // a click turns the tile, or takes the other one
      if (this.dropped || this.busy || this.botTurn) return;
      if (this.option !== i) this.option = i;
      else this.rotate();
    },

    pick(target) {
      if (this.busy) return;
      if (target.type === 'spot') this.spot = target;
      else if (target.type === 'explore') this.draw(target);
      else if (target.path) this.walk(target.path);
      else this.act(target);
    },
    async walk(path) {
      if (this.walking) return;
      this.walking = true;
      for (const [i, { x, y }] of path.entries()) {
        if (i) await new Promise((done) => setTimeout(done, 220));
        if (this.game?.phase !== 'move') break;
        this.act({ type: 'move', x, y });
      }
      this.walking = false;
    },
    text({ id, player, token, total }) {
      return theme.log[id].replace('{p}', this.game.players[player].name)
        .replace('{t}', theme.tokens[token]).replace('{n}', total);
    },
    onKey(e) {
      if (!this.game || this.drawer !== null || e.defaultPrevented || e.target.closest('input[type="text"], input:not([type])') || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape') { this.showHelp = false; this.showThemes = false; return; }
      const letter = e.key.toLowerCase();
      const onButton = e.target.tagName === 'BUTTON';
      if (this.busy || this.botTurn) {
        if (!e.repeat && (letter === 'd' || (e.key === 'Enter' && !onButton))) hurry();
        return;
      }
      if (this.reveal) {
        if (!e.repeat && (letter === 'd' || (e.key === 'Enter' && !onButton))) this.grabToken();
        return;
      }
      if (this.game.phase === 'place') {
        if (letter === 'r') this.rotate();
        else if (e.key === 'Enter' && !onButton && !e.repeat) this.place();
        return;
      }
      if (letter === 'd') {
        if (this.can('draw') && !e.repeat) this.draw({ type: 'draw' });
        return;
      }
      const dir = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(e.key);
      if (this.game.phase !== 'move' || dir < 0 || this.walking) return;
      e.preventDefault();
      const x = this.me.x + DIRS[dir].dx;
      const y = this.me.y + DIRS[dir].dy;
      const target = this.actions.find((t) => ['move', 'explore'].includes(t.type) && t.x === x && t.y === y);
      if (target) this.pick(target);
    },
  },
  template: `
  <svg class="defs" aria-hidden="true"><defs v-html="defs"></defs></svg>
  <main v-if="!game" class="setup">
    <h1>{{ theme.title }}</h1><p class="intro">{{ theme.intro }}</p>
    <ThemePicker/>
    <p v-if="saved"><button class="primary" @click="resume">Continue saved game</button></p>
    <section v-for="(seat, i) in seats" :key="i" class="seat" :style="{ '--who': theme.explorers[seat.explorer].color }">
      <div class="seat-head"><label>Name <input v-model="seat.name" maxlength="18"></label>
        <div class="played-by" role="group" :aria-label="'Who plays ' + seat.name"><button :aria-pressed="!seat.bot" @click="setBot(seat, false)">Person</button><button :aria-pressed="seat.bot" @click="setBot(seat, true)">Computer</button></div>
        <button v-if="seats.length > RULES.minPlayers" @click="seats.splice(i, 1)">Remove</button></div>
      <div class="cast" role="group" :aria-label="theme.say.cast + ' for ' + seat.name">
        <button v-for="e in EXPLORERS" :key="e" :aria-pressed="seat.explorer === e" @click="choose(seat, e)"><Icon kind="pawn" :id="e"/>{{ theme.explorers[e].name }}</button></div>
      <Skills :id="seat.explorer"/>
    </section>
    <fieldset class="modes"><legend>Laying tiles</legend>
      <label><input type="radio" v-model="mode" value="free"> <span><b>Draw and place.</b> Start each turn by drawing a tile and laying it anywhere it connects. A new room gets its token at once. Then walk up to 4 steps.</span></label>
      <label><input type="radio" v-model="mode" value="walk"> <span><b>Discover by walking.</b> Step through an open exit to draw a tile. It is laid where you step, and its token appears there.</span></label>
    </fieldset>
    <p class="row launch"><button v-if="seats.length < RULES.maxPlayers" @click="addSeat">Add player</button>
      <button @click="randomise">{{ theme.say.random }}</button><button class="primary" @click="start">Start new game</button></p>
  </main>

  <div v-else class="game" :class="{ sizing, focused }" :style="{ '--side': sideNow + 'px' }" @pointerdown.capture="(busy || botTurn) && hurry()">
    <nav v-if="phone" class="chips" aria-label="Players">
      <PlayerChip v-for="(p, i) in game.players" :key="p.explorer" :player="p" :active="i === game.current && game.phase !== 'over'" :has-static="game.staticOn === i" :disabled="busy && !botTurn" @click="drawer = i"/>
      <button class="more" aria-label="Menu: log, rules and theme" :disabled="busy && !botTurn" @click="drawer = 'menu'"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 5H18M2 10H18M2 15H18"/></svg></button></nav>
    <Board ref="board" :game="game" :bare="focused" :targets="targets" :ghost="busy ? null : ghost" :reveal="reveal" :hidden="reveal ? reveal.x + ',' + reveal.y : hidden" @pick="pick" @rotate="rotate">
      <p v-if="phone && messages.length" class="ticker" aria-hidden="true">{{ text(messages[0]) }}</p>
      <div class="table">
        <div class="tray">
          <button v-for="(o, i) in handTiles" :key="i" class="hand-tile" :class="{ chosen: i === option && handTiles.length > 1, away: busy || (ghost && i === option) }"
            :aria-label="theme.tiles[o.card.kind] + ' in your hand: ' + tap.toLowerCase() + ' to turn, drag to the map'" @pointerdown="lift($event, i)" @click="tapHand(i)">
            <TilePreview :card="o.card" :rot="i === option ? (ghost ? ghost.rot : rot) : 0"/></button>
        </div>
        <div class="bags">
          <Bag ref="tileBag" id="tiles" :label="theme.bags.tiles" :count="game.deck.length" :ready="!busy && !botTurn && Boolean(can('draw'))" @grab="draw({ type: 'draw' })"/>
          <Bag ref="tokenBag" id="tokens" :label="theme.bags.tokens" :count="game.bag.length + (reveal ? 1 : 0)" :ready="!busy && !botTurn && Boolean(reveal)" @grab="grabToken"/>
        </div>
      </div>
    </Board>
    <div class="grip" role="separator" aria-orientation="vertical" tabindex="0" aria-label="Width of the side panel" :aria-valuenow="sideNow" :aria-valuemin="sideMin" :aria-valuemax="room"
      title="Drag to resize, double-click to reset" @pointerdown="grip" @dblclick="resetSide" @keydown="gripKey"></div>
    <aside>
      <section ref="turn" class="turn" :style="{ '--who': info.color }" aria-live="polite" :inert="busy || botTurn">
        <template v-if="game.phase === 'over'">
          <h2>{{ winners }}</h2><p>{{ game.ending === 'boss' ? theme.say.endBoss : theme.say.endTiles }}</p>
          <ol class="ranking"><li v-for="r in game.ranking" :key="r.player"><Icon kind="pawn" :id="game.players[r.player].explorer"/><b>{{ game.players[r.player].name }}</b> <span>{{ r.points }} {{ r.points === 1 ? theme.say.chest : theme.say.chests }}, {{ r.health }} health</span></li></ol>
          <button class="primary" @click="quit">New game</button>
        </template>
        <template v-else>
          <header><h2>{{ me.name }}</h2><span class="role">{{ info.name }}</span>
            <button v-if="phone && gear.length" class="gear" :aria-label="'Your gear: ' + gear.map((id) => theme.items[id]).join(', ') + '. Open sheet'" @click="drawer = game.current"><Icon v-for="(id, i) in gear" :key="i" kind="item" :id="id"/></button>
            <span class="steps" role="img" :aria-label="game.steps + ' steps left'"><i v-for="n in Math.max(RULES.steps, game.steps)" :key="n" :class="{ used: n > game.steps }"></i></span></header>

          <ol v-if="stages.length" class="stages"><li v-for="s in stages" :key="s.name" :class="{ now: s.now, done: s.done }" :aria-current="s.now ? 'step' : null">{{ s.name }}</li></ol>

          <p v-if="final" class="final">{{ theme.say.lastTurn }}</p>
          <p v-if="botTurn && !fight" class="bot-does">{{ botDoes }}</p>
          <template v-else-if="reveal"><p>You laid a room. Reach into the token bag to find out what is inside.</p>
            <div class="row"><button class="primary next" @click="grabToken">Grab a token<kbd> (D)</kbd></button></div></template>
          <template v-else>
          <template v-if="game.phase === 'draw'"><p>Reach into the tile bag to extend the map.</p>
            <div class="row"><button class="primary next" @click="draw({ type: 'draw' })">Draw a tile<kbd> (D)</kbd></button></div></template>

          <template v-if="game.phase === 'move'">
            <template v-if="game.steps">
              <div v-if="found && !phone" class="fight"><Icon kind="token" :id="found"/>
                <div><h3>{{ capital(theme.tokens[found]) }}</h3><p>{{ found === 'vault' ? theme.say.chestFound : theme.say.enemyFound }}</p></div></div>
              <p><b>Your move: {{ game.steps }} {{ game.steps === 1 ? 'step' : 'steps' }} left.</b> {{ phone ? 'Tap a' : 'Pick any' }} marked tile{{ game.mode === 'walk' ? ', or a + to explore' : '' }}.<template v-if="!phone"> The number is how many steps it takes.</template></p>
            </template>
            <p v-else>No steps left. You can still use this tile.</p>
            <div class="row">
              <button v-if="can('fight')" class="primary next" @click="act({ type: 'fight' })">Fight {{ theme.tokens[here.guardian] }}</button>
              <button v-if="can('open')" class="primary next" @click="open">{{ theme.say.openChest }}</button>
              <button v-for="a in actions.filter(a => a.type === 'pickup')" :key="a.index" @click="pickup(a)">Take {{ theme.items[itemId(a.item)] }}</button>
              <button v-if="can('craft')" @click="act({ type: 'craft' })">{{ theme.say.craft }}</button>
              <button :class="{ 'primary next': onlyEnd }" :disabled="!mayEnd || walking" @click="act({ type: 'end' })">{{ here.kind === 'spring' ? theme.say.healEnd : unmoved ? 'End turn without moving' : 'End turn' }}</button>
            </div>
          </template>

          <p v-if="game.phase === 'place' && busy">Drawing a tile…</p>
          <template v-else-if="game.phase === 'place'">
            <div class="fight"><TilePreview v-if="!phone" :card="hand.card" :rot="ghost ? ghost.rot : rot"/><div><h3>{{ theme.tiles[hand.card.kind] }}</h3>
              <p>{{ !ghost ? 'Drag it from your hand to the map, or pick a +.' : ghost.count > 1 ? tap + ' the tile to turn it, or pick another spot.' : 'It fits one way here.' }}</p></div></div>
            <div v-if="handTiles.length > 1" class="row"><button v-for="(o, i) in handTiles" :key="i" :aria-pressed="option === i" @click="option = i">Tile {{ i + 1 }}: {{ theme.tiles[o.card.kind] }}</button></div>
            <div class="row"><button v-if="!ghost || ghost.count > 1" @click="rotate">Rotate<kbd> (R)</kbd></button><button v-if="ghost" class="primary next" @click="place">Place tile<kbd> (Enter)</kbd></button></div>
          </template>

          <template v-if="fight">
            <div class="fight"><Icon kind="token" :id="fight.guardian"/><div><h3>{{ theme.tokens[fight.guardian] }}</h3>
              <p>Reward: {{ theme.items[fight.loot] }}</p></div></div>
            <div class="duel" :class="verdict?.outcome">
              <div class="dice" :class="{ rolling, blank: !fight.dice, landed: fight.dice && !rolling }"><Die v-for="(d, i) in rolling ?? fight.dice ?? [0, 0]" :key="i" :value="d"/></div>
              <div class="score" aria-hidden="true">
                <span class="mine"><small>{{ me.bot ? 'Computer' : 'You' }}</small><b :key="tally">{{ tally }}</b></span><i>against</i>
                <span class="theirs"><small>Enemy</small><b>{{ fight.strength }}</b></span></div>
              <ul class="sum"><li v-for="p in shownParts" :key="p.id">{{ theme.parts[p.id] }} <b>{{ p.id === 'dice' ? p.value : '+' + p.value }}</b></li></ul>
              <p v-if="verdict" :key="verdict.outcome" class="verdict"><svg viewBox="0 0 20 20" aria-hidden="true"><path :d="verdict.icon"/></svg><span class="unseen">{{ fight.total }} against {{ fight.strength }}: </span>{{ verdict.text }}</p>
              <p v-else class="verdict open">{{ rolling ? 'Rolling…' : fight.dice ? 'Adding up…' : needed }}</p>
            </div>
            <div v-if="!busy && !botTurn" class="choices">
            <div v-if="oneShots.length" class="one-shots"><p>Use up a weapon? It works once.</p>
              <button v-for="w in oneShots" :key="w.id" class="with-icon" :class="{ 'primary next': w.finishes }" @click="act({ type: w.id })"><Icon kind="item" :id="w.id"/><span>{{ theme.items[w.id] }}{{ w.count > 1 ? ' (you have ' + w.count + ')' : '' }}<small>makes {{ w.total }}{{ w.wins ? ': you win' : w.total === fight.strength ? ': a tie' : ', still short' }}</small></span></button></div>
            <div class="row">
              <button v-if="can('roll')" class="primary next" @click="roll('roll')">Roll dice</button>
              <button v-if="can('reroll')" @click="roll('reroll')">Reroll both</button>
              <button v-if="can('stoke')" @click="act({ type: 'stoke' })">Spend 1 health (+2)</button>
              <button v-if="can('resolve')" :class="{ 'primary next': settled }" @click="resolve">{{ fight.outcome === 'win' ? 'Take reward' : 'Step back' }}</button>
            </div>
            </div>
          </template>

          <template v-if="game.phase === 'loot'"><p>Your bag is full. What do you leave here?</p>
            <div class="row"><button v-for="(c, i) in game.pending.choices" :key="i" class="with-icon" @click="act({ type: 'leave', index: i })"><Icon kind="item" :id="itemId(c)"/>{{ theme.items[itemId(c)] }}</button></div></template>

          <template v-if="game.phase === 'static'"><p>{{ theme.say.curse }}</p>
            <div class="row"><button v-for="i in game.pending.targets" :key="i" @click="act({ type: 'static', player: i })">{{ game.players[i].name }}</button>
              <button @click="act({ type: 'static', player: null })">Nobody new</button></div></template>
          </template>
        </template>
      </section>

      <template v-if="!phone">
      <section class="players" aria-label="Players"><PlayerSheet v-for="s in sheets" :key="s.player.explorer" :player="s.player" :active="s.i === game.current" :has-static="game.staticOn === s.i" :bonus="s.bonus"/></section>
      <section class="log"><h3>Log</h3><ul><li v-for="(m, i) in messages" :key="game.log.length - i">{{ text(m) }}</li></ul></section>
      <footer class="row"><span>Round {{ game.round }}</span>
        <button @click="unfold('showHelp')" :aria-expanded="showHelp">Rules</button>
        <button @click="unfold('showThemes')" :aria-expanded="showThemes">Theme</button><button :disabled="busy && !botTurn" @click="quit">Menu</button></footer>
      <ThemePicker v-if="showThemes" :disabled="busy && !botTurn"/>
      <Rules v-if="showHelp" :mode="game.mode"/>
      </template>
    </aside>
    <dialog v-if="phone && drawer !== null" ref="drawer" class="drawer" :aria-label="drawer === 'menu' ? 'Menu' : 'Player sheet'" @close="drawer = null" @click.self="$refs.drawer.close()">
      <div class="drawer-body">
        <div class="drawer-bar"><h2>{{ drawer === 'menu' ? 'Round ' + game.round : 'Player sheet' }}</h2><button @click="$refs.drawer.close()">Close</button></div>
        <template v-if="drawer === 'menu'">
          <section v-if="messages.length" class="log"><h3>Log</h3><ul><li v-for="(m, i) in messages" :key="game.log.length - i">{{ text(m) }}</li></ul></section>
          <h3>Rules</h3><Rules :mode="game.mode"/>
          <ThemePicker/>
          <button @click="quit">Back to the start screen</button>
        </template>
        <template v-else>
          <div class="chips"><PlayerChip v-for="(p, i) in game.players" :key="p.explorer" :player="p" :active="i === drawer" :has-static="game.staticOn === i" @click="drawer = i"/></div>
          <PlayerSheet v-for="s in sheets.filter((s) => s.i === drawer)" :key="s.i" full :player="s.player" :active="s.i === game.current" :has-static="game.staticOn === s.i" :bonus="s.bonus"/>
        </template>
      </div>
    </dialog>
    <div v-for="f in flyers" :key="f.id" :id="'flyer-' + f.id" class="flyer" aria-hidden="true"><div class="card"><div class="face" v-html="f.back"></div><div class="face front" v-html="f.front"></div></div></div>
    <div v-if="held && !ghost" class="held" :style="{ transform: 'translate(' + (held.x - 48) + 'px,' + (held.y - 48) + 'px)' }"><TilePreview :card="hand.card" :rot="rot"/></div>
  </div>`,
};

createApp(App).mount('#app');
