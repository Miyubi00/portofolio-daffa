// Keahlian sebagai kepingan yang jatuh, bisa diseret dan dilempar.
import Matter from 'matter-js';
const { Engine, Bodies, Body, Composite, Constraint } = Matter;

export function chipFisika(arena: HTMLElement) {
  const els = [...arena.querySelectorAll<HTMLElement>('.chip')];
  const mesin = Engine.create();
  mesin.gravity.y = 1.1;
  let benda: { el: HTMLElement; b: Matter.Body; w: number; h: number }[] = [];
  let hidup = false, lebar = 0, tinggi = 0;
  let tarik: Matter.Constraint | null = null;

  function mulai() {
    Composite.clear(mesin.world, false);
    arena.classList.add('fisika');
    lebar = arena.clientWidth;
    tinggi = arena.clientHeight;
    const T = 200;
    Composite.add(mesin.world, [
      Bodies.rectangle(lebar / 2, tinggi + T / 2, lebar + T * 2, T, { isStatic: true }),
      Bodies.rectangle(-T / 2, -tinggi / 2, T, tinggi * 4, { isStatic: true }),
      Bodies.rectangle(lebar + T / 2, -tinggi / 2, T, tinggi * 4, { isStatic: true }),
    ]);
    benda = els.map((el, i) => {
      const w = el.offsetWidth, h = el.offsetHeight;
      const b = Bodies.rectangle(w / 2 + Math.random() * Math.max(1, lebar - w), -50 - i * 64, w, h, {
        chamfer: { radius: h / 2 - 1 }, restitution: 0.42, friction: 0.35, angle: Math.random() * 0.8 - 0.4,
      });
      Composite.add(mesin.world, b);
      return { el, b, w, h };
    });
    hidup = true;
  }

  const titik = (e: PointerEvent) => {
    const r = arena.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const lepas = () => {
    if (tarik) Composite.remove(mesin.world, tarik);
    tarik = null;
  };
  els.forEach((el, i) => {
    el.addEventListener('pointerdown', (e) => {
      if (!hidup) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      lepas();
      const p = titik(e), b = benda[i].b;
      tarik = Constraint.create({ pointA: p, bodyB: b, pointB: { x: p.x - b.position.x, y: p.y - b.position.y }, length: 0, stiffness: 0.14, damping: 0.12 });
      Composite.add(mesin.world, tarik);
    });
    el.addEventListener('pointermove', (e) => { if (tarik) tarik.pointA = titik(e); });
    el.addEventListener('pointerup', lepas);
    el.addEventListener('pointercancel', lepas);
  });

  addEventListener('resize', () => { if (hidup && arena.clientWidth !== lebar) mulai(); });

  return {
    mulai,
    kocok() {
      benda.forEach(({ b }) => {
        Body.setVelocity(b, { x: Math.random() * 24 - 12, y: -Math.random() * 18 - 8 });
        Body.setAngularVelocity(b, Math.random() * 0.4 - 0.2);
      });
    },
    detak() {
      if (!hidup) return;
      const r = arena.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      Engine.update(mesin, 1000 / 60);
      benda.forEach(({ el, b, w, h }) => {
        const v = Math.hypot(b.velocity.x, b.velocity.y);
        if (v > 34) Body.setVelocity(b, { x: (b.velocity.x / v) * 34, y: (b.velocity.y / v) * 34 });
        if (b.position.y > tinggi + 200 || b.position.x < -100 || b.position.x > lebar + 100) Body.setPosition(b, { x: lebar / 2, y: -80 });
        el.style.transform = `translate(${b.position.x - w / 2}px, ${b.position.y - h / 2}px) rotate(${b.angle}rad)`;
      });
    },
  };
}
