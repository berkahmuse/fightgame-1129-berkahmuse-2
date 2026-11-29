// input.js — keyboard (two players, one keyboard) + mouse clicks.
// Buffers attack presses for a few frames so inputs "come out when you mean them".

export const P1_KEYS = {
  left: ['KeyA'], right: ['KeyD'], jump: ['KeyW'], block: ['KeyS'],
  jab: ['KeyF'], heavy: ['KeyG'], sweep: ['KeyV'], special: ['KeyH'],
};
export const P2_KEYS = {
  left: ['ArrowLeft'], right: ['ArrowRight'], jump: ['ArrowUp'], block: ['ArrowDown'],
  jab: ['Comma'], heavy: ['Period'], sweep: ['Slash'], special: ['ShiftRight'],
};

const BUFFER_FRAMES = 7;

export class Input {
  constructor(canvas) {
    this.down = new Set();
    this.buffer = { p1: [], p2: [] }; // {move, framesLeft}
    this.clicks = []; // {x, y} in canvas pixels
    this.anyKey = false;
    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
      if (!e.repeat) {
        this.down.add(e.code);
        this.anyKey = true;
        this.pushBuffered(1, e.code);
        this.pushBuffered(2, e.code);
      }
    });
    window.addEventListener('keyup', (e) => this.down.delete(e.code));
    window.addEventListener('blur', () => this.down.clear());
    canvas.addEventListener('pointerdown', (e) => {
      const r = canvas.getBoundingClientRect();
      this.clicks.push({
        x: (e.clientX - r.left) * (canvas.width / r.width),
        y: (e.clientY - r.top) * (canvas.height / r.height),
      });
      this.anyKey = true;
    });
  }

  pushBuffered(player, code) {
    const map = player === 1 ? P1_KEYS : P2_KEYS;
    for (const move of ['jab', 'heavy', 'sweep', 'special']) {
      if (map[move].includes(code)) this.buffer[player === 1 ? 'p1' : 'p2'].push({ move, frames: BUFFER_FRAMES });
    }
  }

  held(player, action) {
    const map = player === 1 ? P1_KEYS : P2_KEYS;
    return map[action].some((c) => this.down.has(c));
  }

  consumeBuffered(player, move) {
    const list = this.buffer[player === 1 ? 'p1' : 'p2'];
    const i = list.findIndex((b) => b.move === move);
    if (i === -1) return false;
    list.splice(i, 1);
    return true;
  }

  tick() {
    for (const key of ['p1', 'p2']) {
      for (const b of this.buffer[key]) b.frames -= 1;
      this.buffer[key] = this.buffer[key].filter((b) => b.frames > 0);
    }
  }

  consumeClick() {
    return this.clicks.shift() ?? null;
  }

  consumeAnyKey() {
    const v = this.anyKey;
    this.anyKey = false;
    return v;
  }
}
