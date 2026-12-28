// Small building blocks: icons, dice, hearts and the player panel.
import { theme, THEMES, useTheme, itemId } from '../theme/theme.js';
import { nextTick } from '../../vendor/vue.esm-browser.prod.js';
import { pawnArt, itemArt, tokenArt, tileArt, sampleArt, portraitArt, abilityArt } from '../theme/art.js';
import { play } from './motion.js';
import { GUARDIANS, RULES, SINGLE_USE } from '../data/rules.js';
import { score, toolSlots } from '../engine/game.js';

export const Icon = {
  props: { kind: String, id: String, label: String },
  computed: {
    art() {
      if (this.kind === 'pawn') return pawnArt(this.id);
      if (this.kind === 'token') return tokenArt(this.id, GUARDIANS[this.id]?.strength);
      return itemArt(this.id);
    },
    box() { return this.kind === 'token' ? '-26 -27 52 52' : '-20 -21 40 42'; },
  },
  template: `<svg class="icon" :viewBox="box" :role="label ? 'img' : null" :aria-label="label" :aria-hidden="!label" v-html="art"></svg>`,
};

// A tile outside the map, such as the one you just drew.
export const TilePreview = {
  props: { card: Object, rot: Number },
  computed: { art() { return `<g transform="rotate(${this.rot * 90})">${tileArt(this.card)}</g>`; } },
  template: `<svg class="tile-preview" viewBox="-51 -51 102 102" aria-hidden="true" v-html="art"></svg>`,
};

// A bag on the table. reach() sends a glove in, which comes up holding a face-down piece.
// The hand reaches deeper than the bag, so it is cut off behind the front and never shows below it.
export const Bag = {
  props: { id: String, label: String, count: Number, ready: Boolean },
  emits: ['grab'],
  data: () => ({ piece: '', size: 1 }),
  computed: { art() { return theme.art.bags[this.id]; }, glove() { return theme.art.glove; } },
  methods: {
    async reach(piece, size) {
      Object.assign(this, { piece, size });
      await nextTick();
      const { hand, held, back, front } = this.$refs;
      const y = (n, opacity = 1) => ({ transform: `translateY(${n}px)`, opacity });
      const wiggle = [0, 0, 0, -4, 5, -4, 3, 0].map((a) => ({ transform: `rotate(${a}deg)` }));
      await Promise.all([
        play(hand, [y(-30, 0), y(-18), y(20), y(12), y(22), y(14), y(-16)], 1000),
        play(held, [{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1, offset: 0.61 }, { opacity: 1 }], 1000),
        play(back, wiggle, 1000), play(front, wiggle, 1000),
      ]);
    },
    // Where the piece is now, so it can fly on from there.
    heldRect() { return this.$refs.held.getBoundingClientRect(); },
    letGo() {
      for (const el of Object.values(this.$refs)) el.getAnimations?.().forEach((a) => a.cancel());
      this.piece = '';
    },
  },
  template: `<button class="bag-button" :class="{ ready }" :disabled="!ready" @click="$emit('grab')">
    <svg viewBox="-34 -30 68 60" aria-hidden="true">
      <g ref="back" v-html="art.back"></g>
      <clipPath :id="'inside-' + id"><rect x="-60" y="-200" width="120" height="212"/></clipPath>
      <g :clip-path="'url(#inside-' + id + ')'">
        <g ref="hand" class="hand"><g ref="held" class="held-piece"><g :transform="'translate(0 10) scale(' + size + ')'" v-html="piece"></g></g><g v-html="glove"></g></g>
      </g>
      <g ref="front" v-html="art.front"></g>
    </svg><span>{{ label }} <b>{{ count }}</b></span></button>`,
};

// Changes the look at once, before or during a game. The game itself does not notice.
export const ThemePicker = {
  props: { disabled: Boolean },
  data: () => ({ theme, THEMES }),
  methods: { useTheme, sampleArt },
  template: `<fieldset class="themes" :disabled="disabled"><legend>Theme</legend>
    <label v-for="t in THEMES" :key="t.id"><input type="radio" name="theme" :value="t.id" :checked="theme.id === t.id" @change="useTheme(t.id)">
      <svg viewBox="-100 -50 200 100" aria-hidden="true" v-html="sampleArt(t)"></svg><span>{{ t.name }}</span></label></fieldset>`,
};

export const Die = {
  props: { value: Number },
  template: `<span class="die" role="img" :aria-label="'Die: ' + value"><i v-for="n in value" :key="n" :class="'pip p' + value + '-' + n"></i></span>`,
};

export const Hearts = {
  props: { value: Number },
  data: () => ({ max: RULES.health }),
  template: `<span class="hearts" role="img" :aria-label="value + ' of ' + max + ' health'">
    <svg v-for="n in max" :key="n" viewBox="0 0 20 18" :class="{ empty: n > value }"><path d="M10 17L2 9A4.700 4.700 0 0 1 10 4A4.700 4.700 0 0 1 18 9Z"/></svg></span>`,
};

// The two skills of an explorer, with their icons.
export const Skills = {
  props: { id: String, off: Boolean },
  computed: { list() { return theme.explorers[this.id].abilities.map((a, i) => ({ ...a, art: abilityArt(this.id, i) })); } },
  template: `<ul class="skills" :class="{ off }"><li v-for="a in list" :key="a.name">
    <svg viewBox="-13 -13 26 26" aria-hidden="true" v-html="a.art"></svg><p><b>{{ a.name }}</b> {{ a.text }}</p></li></ul>`,
};

// The sheet in front of a player: portrait, health, a place for every kind of item, skills, and the
// chests won so far. Whoever is waiting has a small one, which opens with a click.
export const PlayerSheet = {
  components: { Icon, Hearts, Skills },
  props: { player: Object, active: Boolean, hasStatic: Boolean, bonus: Number, full: Boolean }, // full: always open
  data: () => ({ open: false, max: RULES.health, theme }),
  computed: {
    info() { return theme.explorers[this.player.explorer]; },
    portrait() { return portraitArt(this.player.explorer); },
    shown() { return this.active || this.full || this.open; },
    points() { return score(this.player); },
    unit() { return this.points === 1 ? theme.say.chest : theme.say.chests; },
    // Empty places show a faint picture of what belongs there.
    groups() {
      const p = this.player;
      const fill = (list, n, hint) => Array.from({ length: Math.max(n, list.length) }, (_, i) => ({ id: list[i] ?? hint, empty: !list[i] }));
      return [
        { kind: 'tool', name: theme.parts.tools, slots: fill(p.tools.map((value) => itemId({ type: 'tool', value })), toolSlots(p), 'tool-1') },
        { kind: 'item', name: 'Single use', slots: fill(p.charges, RULES.chargeSlots, 'flare') },
        { kind: 'key', name: 'Key', slots: fill(Array(p.keys).fill('key'), RULES.keySlots, 'key') },
      ];
    },
    won() { return [...Array(this.player.treasure).fill('vault'), ...Array(this.player.chart).fill('chart')]; },
  },
  methods: {
    value: (id) => id.match(/^tool-(\d)/)?.[1] ?? SINGLE_USE[id],
    help: (slot, group) => (slot.empty ? `Empty place: ${group.name.toLowerCase()}` : [theme.items[slot.id], theme.itemHelp[slot.id]].filter(Boolean).join(': ')),
  },
  template: `<article class="sheet" :class="{ active, small: !shown }" :style="{ '--who': info.color }" :aria-current="active">
    <component :is="active || full ? 'header' : 'button'" class="sheet-head" :aria-expanded="active || full ? null : open" @click="active || full || (open = !open)">
      <Icon kind="pawn" :id="player.explorer"/><span class="who"><b>{{ player.name }}</b><small>{{ info.name }}</small></span><span v-if="active" class="now-playing">Playing now</span>
      <Hearts v-if="!shown" :value="player.health"/><span v-if="hasStatic && !shown" class="static">{{ theme.say.cursedShort }}</span>
      <span class="points"><strong>{{ points }}</strong> {{ unit }}</span></component>
    <template v-if="shown">
      <div class="plate">
        <div class="self"><svg class="portrait" viewBox="0 0 120 150" role="img" :aria-label="info.name" v-html="portrait"></svg>
          <p class="bonus"><b>+{{ bonus }}</b> in every fight</p></div>
        <div class="places">
          <ul class="lives" role="img" :aria-label="player.health + ' of ' + max + ' health'"><li v-for="n in max" :key="n" :class="{ lost: n > player.health }"><svg viewBox="0 0 20 18"><path d="M10 17L2 9A4.700 4.700 0 0 1 10 4A4.700 4.700 0 0 1 18 9Z"/></svg></li></ul>
          <div v-for="g in groups" :key="g.kind" class="group" :class="g.kind"><h4>{{ g.name }}</h4>
            <ul :aria-label="g.name"><li v-for="(slot, i) in g.slots" :key="i" :class="{ empty: slot.empty }" :title="help(slot, g)">
              <Icon kind="item" :id="slot.id" :label="help(slot, g)"/><i v-if="!slot.empty && value(slot.id)">+{{ value(slot.id) }}</i></li></ul></div>
        </div>
        <p v-if="hasStatic" class="static">{{ theme.say.cursed }}</p>
        <Skills :id="player.explorer" :off="hasStatic"/>
      </div>
      <ul class="pile" :aria-label="points + ' ' + unit"><li v-for="(id, i) in won" :key="i"><Icon kind="item" :id="id"/></li>
        <li v-if="!won.length" class="none">{{ theme.say.noChests }}</li></ul>
    </template>
  </article>`,
};

// Everyone at a glance on a phone: who plays, health and chests. A tap opens the sheet.
export const PlayerChip = {
  components: { Icon },
  props: { player: Object, active: Boolean, hasStatic: Boolean },
  computed: {
    info() { return theme.explorers[this.player.explorer]; },
    points() { return score(this.player); },
    label() {
      return `${this.player.name}, ${this.info.name}${this.active ? ', playing now' : ''}: ${this.player.health} health, ${this.points} ${this.points === 1 ? theme.say.chest : theme.say.chests}${this.hasStatic ? `, ${theme.say.cursedShort.toLowerCase()}` : ''}. Open sheet`;
    },
  },
  template: `<button class="chip" :class="{ active, cursed: hasStatic }" :style="{ '--who': info.color }" :aria-label="label" :aria-current="active">
    <Icon kind="pawn" :id="player.explorer"/><span class="tally"><span><svg viewBox="0 0 20 18" aria-hidden="true"><path d="M10 17L2 9A4.700 4.700 0 0 1 10 4A4.700 4.700 0 0 1 18 9Z"/></svg>{{ player.health }}</span><span><Icon kind="item" id="vault"/>{{ points }}</span></span></button>`,
};

// The rules in short, below the log or in the menu on a phone.
export const Rules = {
  props: { mode: String },
  data: () => ({ theme, RULES }),
  template: `<section class="help">
    <p v-if="mode === 'free'"><b>Your turn.</b> Draw a tile and lay it anywhere it connects. A room gets a token at once. Then walk up to {{ RULES.steps }} steps along open paths. An enemy blocks the way until it is beaten.</p>
    <p><b>Goal.</b> {{ theme.say.goal }}</p>
    <p><b>The game ends</b> {{ theme.say.ending }}</p>
    <p><b>Fight.</b> {{ theme.say.fight }}</p>
    <p><b>Your turn ends</b> {{ theme.say.ends }}</p>
    <p><b>{{ theme.say.gates }}</b> {{ theme.say.gatesHelp }}</p>
  </section>`,
};
