// Animations that can always be hurried along, and that never leave the game waiting.
const running = new Set();
let hurried = false;

export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Plays keyframes on an element. Resolves when done, also in a hidden tab where animations pause.
export async function play(el, frames, duration, options = {}) {
  if (!el || hurried || reduced()) return;
  const animation = el.animate(frames, { duration, easing: 'ease-in-out', fill: 'forwards', ...options });
  await until(duration + 150, () => animation.finish(), animation.finished.catch(() => {}));
}

export async function wait(ms) {
  if (!hurried && !reduced()) await until(ms, () => {});
}

// Time to read what the computer does. Unlike wait() it stays when motion is switched off.
export const pause = (ms) => until(hurried ? 0 : ms, () => {});

function until(ms, onHurry, other) {
  return new Promise((resolve) => {
    const done = () => { clearTimeout(timer); running.delete(entry); resolve(); };
    const entry = () => { onHurry(); done(); };
    const timer = setTimeout(done, ms);
    running.add(entry);
    other?.then(done);
  });
}

// Finish everything that is playing and skip the rest, until calm() is called.
export function hurry() {
  hurried = true;
  for (const finish of [...running]) finish();
}
export function calm() { hurried = false; }
