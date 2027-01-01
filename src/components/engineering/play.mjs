// Each activity gets an isolated board and a cleanup signal for animation, timers and drag gestures.
export function game(setup) {
  return (section) => {
    const arena = section.querySelector('.arena'),
      board = arena.querySelector('.board');
    const $ = (s) => board.querySelector(s),
      all = (s) => [...board.querySelectorAll(s)];
    const score = (text) => (arena.querySelector('strong').textContent = text);
    const tell = (text, won = false) => {
      const el = arena.querySelector('.coach');
      if (el.textContent !== text) el.textContent = text;
      arena.toggleAttribute('data-won', won);
    };
    const press = (s, i) => all(s).forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
    const on = (s, fn) => all(s).forEach((b, i) => (b.onclick = () => fn(i, b)));
    const motion = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lifetime;
    function launch() {
      lifetime?.abort();
      lifetime = new AbortController();
      board.replaceChildren();
      arena.hidden = false;
      setup({ board, $, all, score, tell, press, on, motion, signal: lifetime.signal });
      arena.dataset.ready = 'yes';
    }
    arena.querySelector('[data-restart]').onclick = launch;
    launch();
  };
}
export const clamp = (x, min = 0, max = 1) => Math.max(min, Math.min(max, x));
export function gesture(element, start, move, finish, cancel = () => {}) {
  let id;
  const point = (e) => {
    const r = element.getBoundingClientRect();
    return [clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height)];
  };
  element.onpointerdown = (e) => {
    if (id !== undefined || e.button !== 0) return;
    id = e.pointerId;
    element.setPointerCapture(id);
    start(...point(e));
  };
  element.onpointermove = (e) => {
    if (e.pointerId === id) move(...point(e));
  };
  element.onpointerup = (e) => {
    if (e.pointerId === id) {
      id = undefined;
      finish(...point(e));
    }
  };
  element.onlostpointercapture = () => {
    if (id !== undefined) {
      id = undefined;
      cancel();
    }
  };
}
