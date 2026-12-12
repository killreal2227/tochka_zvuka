/* Motion for Diagonals, scaled to the coordinates of the brand artwork. */
(() => {
  'use strict';
  const svg = document.querySelector('.page-pattern > .stepoint-diagonals');
  if (!svg) return;
  const dialog=document.getElementById?.('leadModal');
  let formOpen=!!dialog&&!dialog.hidden;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const lines = [...svg.querySelectorAll('[data-f]')];
  const shapes = [...svg.querySelectorAll('[data-d]')];
  const knobs = [...svg.querySelectorAll('.nd')];
  const all = [...lines, ...shapes, ...knobs];
  const artworkScale = svg.viewBox.baseVal.width / 706.05;
  const period = el => (8 + ((+el.dataset.t * 1.37) % 6)) * 2.2;
  const wave = (el, seconds) => Math.sin(seconds * 2 * Math.PI / period(el) + +el.dataset.p);
  let frameId = 0, visible = false, lastTime = null, seconds = 0;
  const turns = knobs.map((_, i) => ({
    next: 3 + i * 2.4,
    interval: 10 + i * .8,
    angle: 0,
  }));
  function frame(now) {
    frameId = 0;
    if (reduce.matches || document.hidden || !visible || formOpen) return;
    if (lastTime !== null) seconds += Math.min((now - lastTime) / 1000, .1);
    lastTime = now;
    lines.forEach(line => {
      const amplitude = 14 * artworkScale, w = wave(line, seconds);
      const x = line.dataset.f === 'l' ? -amplitude * (1-w)/2
        : line.dataset.f === 'r' ? amplitude * (1-w)/2 : amplitude * w;
      line.style.transform = `translateX(${x.toFixed(2)}px)`;
    });
    shapes.forEach(shape => {
      const v = (8 * artworkScale * wave(shape, seconds)).toFixed(2);
      const zoom = (1 + .02 * Math.sin(seconds * 2 * Math.PI / (period(shape)*1.3) + +shape.dataset.p*2)).toFixed(4);
      shape.style.transform = (shape.dataset.d === 'x' ? `translateX(${v}px)` : `translateY(${v}px)`) + ` scale(${zoom})`;
    });
    knobs.forEach((knob, i) => {
      if (seconds < turns[i].next) return;
      turns[i].angle += i % 2 ? 90 : -90;
      turns[i].next = seconds + turns[i].interval;
      knob.style.transform = `rotate(${turns[i].angle}deg)`;
    });
    frameId = requestAnimationFrame(frame);
  }
  function sync() {
    if (reduce.matches || document.hidden || !visible || formOpen) {
      if (frameId) cancelAnimationFrame(frameId);
      frameId = 0; lastTime = null;
      if (reduce.matches) all.forEach(el => { el.style.transform = ''; });
      return;
    }
    if (!frameId) { frameId = requestAnimationFrame(frame); }
  }
  reduce.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('tz:lead-open',()=>{formOpen=true;sync();});
  document.addEventListener('tz:lead-close',()=>{formOpen=false;sync();});
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => { visible = entries[0].isIntersecting; sync(); }).observe(svg);
  } else { visible = true; sync(); }
})();
