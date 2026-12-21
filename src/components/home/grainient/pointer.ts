// Adapted from React Bits Grainient by David Haz. See LICENSE.md.
// https://github.com/DavidHDev/react-bits/blob/7fe393495a743d9ffa48665818c5a60ff99b77bc/src/ts-default/Backgrounds/Grainient/Grainient.tsx

type Sample = { x: number; y: number; vx: number; vy: number; age: number; grow: number; done: boolean };

type Spin = { x: number; y: number; age: number; direction: number };

const MAX_STIRS = 24;
const MAX_TWIRLS = 4;
const STIR_LIFE = 1.3;
const STIR_STEP = 0.06;
const TWIRL_LIFE = 2.6;

export function createPointerEffect(canvas: HTMLCanvasElement) {
  const stirs = new Float32Array(MAX_STIRS * 4);
  const stirWeights = new Float32Array(MAX_STIRS);
  const twirls = new Float32Array(MAX_TWIRLS * 4);
  const trail: Sample[] = [];
  const spins: Spin[] = [];
  const pointer = { x: 0.5, y: 0.5, sx: 0.5, sy: 0.5, vx: 0, inside: false, fresh: true };

  const updateTouches = (dt: number, aspect: number) => {
    const follow = 1 - Math.exp(-dt / 0.06);
    const px = pointer.sx;
    const py = pointer.sy;
    pointer.sx += (pointer.x - pointer.sx) * follow;
    pointer.sy += (pointer.y - pointer.sy) * follow;
    const vx = ((pointer.sx - px) / dt) * aspect;
    const vy = (pointer.sy - py) / dt;
    pointer.vx = vx;
    const head = trail[0];
    trail.forEach(sample => {
      if (sample.done) sample.age += dt;
    });
    if (pointer.inside && Math.hypot(vx, vy) > 0.02) {
      if (!head || head.done) {
        trail.unshift({ x: 0, y: 0, vx: 0, vy: 0, age: 0, grow: 0, done: false });
        if (trail.length > MAX_STIRS) trail.pop();
      }
      const live = trail[0];
      live.x = (pointer.sx - 0.5) * aspect;
      live.y = pointer.sy - 0.5;
      live.vx = vx;
      live.vy = vy;
      live.grow = Math.min(1, live.grow + dt / STIR_STEP);
      live.done = live.grow >= 1;
    } else if (head) {
      head.done = true;
    }
    while (trail.length && trail[trail.length - 1].age > STIR_LIFE) trail.pop();
    for (let i = 0; i < MAX_STIRS; i++) {
      const sample = trail[i];
      if (!sample) {
        stirWeights[i] = 0;
        continue;
      }
      const fade = 1 - sample.age / STIR_LIFE;
      const cap = Math.min(1, 2.2 / Math.max(Math.hypot(sample.vx, sample.vy), 0.001));
      stirs.set([sample.x, sample.y, sample.vx * cap, sample.vy * cap], i * 4);
      stirWeights[i] = fade * fade * sample.grow * 0.05;
    }
    spins.forEach(spin => {
      spin.age += dt;
    });
    while (spins.length && spins[spins.length - 1].age > TWIRL_LIFE) spins.pop();
    for (let i = 0; i < MAX_TWIRLS; i++) {
      const spin = spins[i];
      if (!spin) {
        twirls[i * 4 + 2] = 0;
        continue;
      }
      const k = spin.age / TWIRL_LIFE;
      const envelope = Math.min(1, spin.age / 0.18) * (1 - k) * (1 - k);
      twirls.set([spin.x, spin.y, spin.direction * 2.4 * envelope, 0.16 + 0.1 * Math.min(1, spin.age / 0.5)], i * 4);
    }
  };

  const locate = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / Math.max(1, rect.width);
    const y = 1 - (event.clientY - rect.top) / Math.max(1, rect.height);
    pointer.inside = x >= 0 && x <= 1 && y >= 0 && y <= 1;
    pointer.x = x;
    pointer.y = y;
    if (pointer.fresh || !pointer.inside) {
      pointer.sx = x;
      pointer.sy = y;
      pointer.fresh = false;
    }
  };

  const onPointerDown = (event: PointerEvent) => {
    locate(event);
    if (!pointer.inside) return;
    spins.unshift({
      x: (pointer.x - 0.5) * (canvas.width / canvas.height),
      y: pointer.y - 0.5,
      age: 0,
      direction: pointer.vx < 0 ? 1 : -1
    });
    if (spins.length > MAX_TWIRLS) spins.pop();
  };

  const onPointerLeave = () => {
    pointer.inside = false;
  };

  window.addEventListener("pointermove", locate, { passive: true });
  window.addEventListener("pointerdown", onPointerDown, { passive: true });
  document.documentElement.addEventListener("pointerleave", onPointerLeave);

  return {
    stirs,
    stirWeights,
    twirls,
    updateTouches,
    dispose() {
      window.removeEventListener("pointermove", locate);
      window.removeEventListener("pointerdown", onPointerDown);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
    },
  };
}
