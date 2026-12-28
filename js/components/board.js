// The map: tiles, tokens and pawns in one SVG, with pan, zoom and clickable targets.
import { theme, itemId } from '../theme/theme.js';
import { tileArt, tokenArt, itemArt, pawnArt } from '../theme/art.js';
import { reduced } from './motion.js';
import { GUARDIANS } from '../data/rules.js';

export const Board = {
  // bare: on a phone, the bags are out of the way for now.
  // reveal: a room whose token is still in the bag. hidden: the tile whose pieces are in the air.
  props: { game: Object, targets: Array, ghost: Object, reveal: Object, hidden: String, bare: Boolean },
  emits: ['pick', 'rotate'],
  data() {
    const liked = innerWidth < 600 ? 1.1 : 1.5;
    return { cam: { x: 0, y: 0, zoom: liked }, size: { w: 800, h: 600 }, dragging: false, liked, laid: '' };
  },
  computed: {
    laying() { return this.game.mode === 'free' && (this.game.phase === 'place' || Boolean(this.reveal)); },
    // Height of the strip with the hand and the bags, which should not cover the map.
    strip() { return this.size.w < 560 ? (this.bare ? 14 : 98) : this.size.h < 520 ? 108 : 140; },
    narrow() { return this.size.w < 560; },
    roof() { return this.narrow ? 38 : 0; }, // strip with the latest message on a phone
    shift() { return (this.strip - this.roof) / 2; }, // how far the free part of the map lies above the middle
    tiles() { return Object.values(this.game.tiles); },
    view() {
      const w = this.size.w / this.cam.zoom;
      const h = this.size.h / this.cam.zoom;
      return `${this.cam.x - w / 2} ${this.cam.y - h / 2} ${w} ${h}`;
    },
    pawns() {
      const groups = {};
      this.game.players.forEach((p, i) => (groups[`${p.x},${p.y}`] ??= []).push(i));
      return this.game.players.map((p, i) => {
        const g = groups[`${p.x},${p.y}`];
        const tile = this.game.tiles[`${p.x},${p.y}`];
        const busy = tile.guardian || tile.vault || tile.items.length;
        return {
          id: p.explorer, active: i === this.game.current,
          x: p.x * 100 + (g.indexOf(i) - (g.length - 1) / 2) * 24, y: p.y * 100 + (busy ? 30 : 0),
        };
      });
    },
    focus() {
      const p = this.game.players[this.game.current];
      const g = this.game.mode === 'walk' && this.ghost ? this.ghost : p;
      return `${g.x},${g.y},${this.game.current}`;
    },
  },
  watch: {
    focus() { this.follow(); },
    // Laying a tile needs the whole map; after that, show everything within reach.
    laying(now) {
      if (now) this.overview();
      else this.$nextTick(this.showReach);
    },
    tiles(now, before) { // the newest tile lands with a small drop
      if (now.length === before.length + 1) this.laid = this.key(now.at(-1));
    },
  },
  mounted() {
    this.observer = new ResizeObserver(([e]) => {
      this.size = { w: e.contentRect.width || 800, h: e.contentRect.height || 600 };
      if (this.laying) this.overview();
      else this.follow();
    });
    this.fingers = new Map(); // where every finger is, for pinching
    this.observer.observe(this.$el);
    this.center();
  },
  unmounted() { this.observer.disconnect(); },
  methods: {
    tileArt, itemArt, pawnArt,
    color: (id) => theme.explorers[id].color,
    key: (t) => `${t.x},${t.y}`,
    token: (t) => tokenArt(t.guardian || 'vault', GUARDIANS[t.guardian]?.strength),
    items: (tile) => tile.items.map(itemId),
    label(t) {
      const tile = this.game.tiles[`${t.x},${t.y}`];
      const p = this.game.players[this.game.current];
      const where = [t.y < p.y && 'up', t.y > p.y && 'down', t.x < p.x && 'left', t.x > p.x && 'right'].filter(Boolean).join(' ') || 'here';
      if (t.type === 'explore') return `Explore ${where}`;
      if (t.type === 'spot') return `Put the tile here: column ${t.x}, row ${t.y}`;
      const via = t.path.length > 1 ? 'Walk' : { gate: theme.say.byGate, wall: 'Walk through the wall', path: 'Walk' }[t.via];
      return `${via} ${where}${t.path.length > 1 ? `, ${t.path.length} steps` : ''}${tile?.guardian ? `, fight ${theme.tokens[tile.guardian]}` : ''}`;
    },
    center() {
      const [x, y] = this.focus.split(',').map(Number);
      const { zoom } = this.goal ?? this.cam;
      this.glide({ x: x * 100, y: y * 100 + this.shift / zoom, zoom });
    },
    follow() { // only move the camera when the action is near the edge
      const [x, y] = this.focus.split(',').map(Number);
      const cam = this.goal ?? this.cam;
      const dx = Math.abs(x * 100 - cam.x) * cam.zoom;
      const dy = Math.abs(y * 100 + this.shift / cam.zoom - cam.y) * cam.zoom;
      if (dx > this.size.w * 0.3 || dy > this.size.h * 0.25) this.center();
    },
    // Slide the camera instead of jumping. goal is where it will end up.
    glide(to) {
      this.stop();
      if (document.hidden || reduced()) { this.cam = to; return; }
      const from = { ...this.cam };
      const start = performance.now();
      this.goal = to;
      const step = (now) => {
        const k = Math.min(1, Math.max(0, (now - start) / 380));
        const e = 1 - (1 - k) ** 3;
        this.cam = Object.fromEntries(Object.keys(to).map((p) => [p, from[p] + (to[p] - from[p]) * e]));
        if (k < 1) this.frame = requestAnimationFrame(step);
        else this.goal = null;
      };
      this.frame = requestAnimationFrame(step);
    },
    stop() { cancelAnimationFrame(this.frame); this.goal = null; },
    // Between the screen and the map, for pieces that fly or are dragged.
    cellAt(clientX, clientY) {
      const r = this.$refs.svg.getBoundingClientRect();
      if (clientX < r.left || clientX > r.right || clientY < r.top || clientY > r.bottom) return null;
      return {
        x: Math.round((this.cam.x + (clientX - r.left - r.width / 2) / this.cam.zoom) / 100),
        y: Math.round((this.cam.y + (clientY - r.top - r.height / 2) / this.cam.zoom) / 100),
      };
    },
    tokenRect(x, y) {
      const r = this.$refs.svg.getBoundingClientRect();
      const cam = this.goal ?? this.cam;
      const size = 52 * cam.zoom;
      return {
        left: r.left + r.width / 2 + (x * 100 - cam.x) * cam.zoom - size / 2,
        top: r.top + r.height / 2 + (y * 100 - 10 - cam.y) * cam.zoom - size / 2,
        width: size, height: size,
      };
    },
    middle() {
      const r = this.$refs.svg.getBoundingClientRect();
      const size = Math.min(200, r.width * 0.45, r.height * 0.45);
      return { left: r.left + (r.width - size) / 2, top: r.top + (r.height - this.strip - size) / 2, width: size, height: size };
    },
    overview() { this.fit(this.liked, this.tiles, undefined, this.narrow ? 0.4 : 0.2); },
    showReach() {
      const p = this.game.players[this.game.current];
      this.fit(this.liked, [p, ...this.targets], 1.6);
    },
    // Show all these tiles with some room around them, zoomed in no further than the limit.
    // On a phone tiles never get too small to tap: then it shows the part around the player instead.
    fit(limit = 3, cells = this.tiles, room = this.narrow ? 2.5 : 3.4, least = 0.2) {
      const xs = cells.map((t) => t.x);
      const ys = cells.map((t) => t.y);
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      const zoom = Math.min(this.size.w / ((x1 - x0 + room) * 100), (this.size.h - this.strip - this.roof) / ((y1 - y0 + room) * 100));
      const z = Math.min(limit, Math.max(least, zoom));
      const p = this.game.players[this.game.current];
      const middle = (a, b, at, space) => { // stay near the player, without showing empty table
        const spare = ((b - a + room) * 100 - space / z) / 2;
        const mid = (a + b) * 50;
        return spare > 0 ? Math.min(mid + spare, Math.max(mid - spare, at * 100)) : mid;
      };
      this.glide({
        x: middle(x0, x1, p.x, this.size.w), y: middle(y0, y1, p.y, this.size.h - this.strip - this.roof) + this.shift / z, zoom: z,
      });
    },
    // Your own zoom is remembered: the camera zooms out when it must, and comes back to it.
    zoom(by) { this.stop(); this.liked = this.cam.zoom = Math.min(3, Math.max(0.2, this.cam.zoom * by)); },
    wheel(e) { this.zoom(Math.exp(-e.deltaY * 0.0015)); },
    down(e) {
      if (this.fingers.size === 2) return;
      this.stop();
      this.fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      this.hold();
      if (this.pinch) this.dragging = true;
    },
    // Remember what is under one finger (to drag) or between two fingers (to pinch).
    hold() {
      const [[id, a], other] = this.fingers;
      this.grab = other ? null : { x: a.x, y: a.y, cx: this.cam.x, cy: this.cam.y, id };
      this.pinch = other ? { ...this.span(), zoom: this.cam.zoom } : null;
      if (this.pinch) Object.assign(this.pinch, { mapX: this.cam.x + this.pinch.x / this.cam.zoom, mapY: this.cam.y + this.pinch.y / this.cam.zoom });
    },
    span() { // middle of two fingers, measured from the centre of the map, and how far apart they are
      const [a, b] = [...this.fingers.values()];
      const r = this.$refs.svg.getBoundingClientRect();
      return { x: (a.x + b.x) / 2 - r.left - r.width / 2, y: (a.y + b.y) / 2 - r.top - r.height / 2, apart: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)) };
    },
    move(e) {
      if (!this.fingers.has(e.pointerId)) return;
      this.fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.pinch) {
        const now = this.span();
        const zoom = Math.min(3, Math.max(0.2, this.pinch.zoom * (now.apart / this.pinch.apart)));
        this.liked = zoom;
        this.cam = { x: this.pinch.mapX - now.x / zoom, y: this.pinch.mapY - now.y / zoom, zoom };
        return;
      }
      const dx = e.clientX - this.grab.x;
      const dy = e.clientY - this.grab.y;
      if (!this.dragging && Math.hypot(dx, dy) < (e.pointerType === 'mouse' ? 5 : 10)) return;
      if (!this.dragging) this.$refs.svg.setPointerCapture(e.pointerId);
      this.dragging = true;
      Object.assign(this.cam, { x: this.grab.cx - dx / this.cam.zoom, y: this.grab.cy - dy / this.cam.zoom });
    },
    up(e) {
      if (!this.fingers.delete(e.pointerId)) return;
      if (this.fingers.size) { this.hold(); return; } // one finger left: go on dragging
      this.grab = this.pinch = null;
      setTimeout(() => { if (!this.fingers.size) this.dragging = false; });
    },
    pick(t) { if (!this.dragging) this.$emit('pick', t); },
    turn() { if (!this.dragging) this.$emit('rotate'); },
  },
  template: `<div class="board" :class="{ dragging }">
    <svg ref="svg" :viewBox="view" role="group" aria-label="Map" @wheel.prevent="wheel" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up">
      <g class="shadows"><rect v-for="t in tiles" :key="key(t)" :x="t.x * 100 - 47" :y="t.y * 100 - 44" width="100" height="100" rx="7"/></g>
      <g v-for="t in tiles" :key="key(t)" :transform="'translate(' + t.x * 100 + ' ' + t.y * 100 + ')'">
        <g :class="{ laid: laid === key(t) }"><g class="tile" :transform="'rotate(' + t.rot * 90 + ')'" v-html="tileArt(t)"></g></g>
        <template v-if="hidden !== key(t)">
          <g v-if="t.guardian || t.vault" class="token" transform="translate(0 -9)" v-html="token(t)"></g>
          <g v-for="(id, i) in items(t)" :key="i" :transform="'translate(' + ((i - (t.items.length - 1) / 2) * 20) + ' -8) scale(.7)'" v-html="itemArt(id)"></g>
        </template>
        <circle v-if="reveal && key(reveal) === key(t)" class="waiting" cy="-9" r="22"/>
      </g>
      <g v-if="ghost" class="ghost" :transform="'translate(' + ghost.x * 100 + ' ' + ghost.y * 100 + ')'" @click="turn">
        <g class="spin" :style="{ transform: 'rotate(' + ghost.rot * 90 + 'deg)' }" v-html="tileArt(ghost.card)"></g>
        <rect x="-50" y="-50" width="100" height="100"/>
      </g>
      <g v-for="t in targets" :key="t.type + t.x + ',' + t.y" class="target" :class="[t.type, { danger: t.guardian }]" :transform="'translate(' + t.x * 100 + ' ' + t.y * 100 + ')'"
        role="button" tabindex="0" :aria-label="label(t)" @click="pick(t)" @keydown.enter.prevent="pick(t)" @keydown.space.prevent="pick(t)">
        <title>{{ label(t) }}</title>
        <rect x="-46" y="-46" width="92" height="92" rx="6"/><path v-if="t.type === 'explore' || t.type === 'spot'" d="M-9 0H9M0 -9V9"/>
        <g v-if="t.path" class="count" transform="translate(35 35)"><circle r="9"/><text y="4" text-anchor="middle">{{ t.path.length }}</text></g>
      </g>
      <g v-for="p in pawns" :key="p.id" class="pawn" :class="{ active: p.active }" :style="{ transform: 'translate(' + p.x + 'px,' + p.y + 'px)', '--who': color(p.id) }"><template v-if="p.active"><ellipse class="spot-ring" cy="15" rx="15" ry="7"/><ellipse class="spot-ring wave" cy="15" rx="15" ry="7"/></template><g v-html="pawnArt(p.id)"></g></g>
    </svg>
    <div class="zoom"><button @click="zoom(1.25)" aria-label="Zoom in">+</button><button @click="zoom(.8)" aria-label="Zoom out">−</button><button @click="center" aria-label="Centre on the current player">◎</button><button class="wide" @click="fit()" aria-label="Whole map"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 7V2H7M13 2H18V7M18 13V18H13M7 18H2V13"/></svg><span>Whole map</span></button></div>
    <slot/>
  </div>`,
};
