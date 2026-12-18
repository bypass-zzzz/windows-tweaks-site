// Draws the aurora and the sample graphs. Everything stops when off screen,
// when paused, or when the visitor prefers reduced motion.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const button = document.querySelector('[data-pause]');
const scenes = [];
let paused = reduced.matches;
let clock = 40; // seconds of animation shown so far
let last = 0;
let frame = 0;

const visible = new IntersectionObserver((entries) => {
  for (const entry of entries) scenes.find((s) => s.canvas === entry.target).seen = entry.isIntersecting;
  start();
});

function addScene(canvas, draw) {
  scenes.push({ canvas, draw, seen: false });
  visible.observe(canvas);
  draw(clock);
}

function tick(now) {
  frame = 0;
  if (paused) return;
  const passed = now - last;
  if (passed >= 32) {
    clock += Math.min(passed, 100) / 1000;
    last = now;
    for (const scene of scenes) if (scene.seen) scene.draw(clock);
  }
  start();
}
function start() {
  if (!paused && !frame && scenes.some((s) => s.seen)) frame = requestAnimationFrame(tick);
}
function setPaused(value) {
  paused = value;
  button.textContent = paused ? 'Play motion' : 'Pause motion';
  start();
}
button.hidden = false;
button.addEventListener('click', () => setPaused(!paused));
reduced.addEventListener('change', () => setPaused(reduced.matches));
setPaused(paused);

// Aurora: three curtains of thin vertical rays, drawn small and scaled up by CSS.
const sky = document.querySelector('[data-aurora]');
const skyContext = sky.getContext('2d');
const rays = ['#60e8c2', '#4f8dff', '#a45cff'].map((color) => {
  const ray = Object.assign(document.createElement('canvas'), { width: 1, height: 64 });
  const context = ray.getContext('2d');
  const fade = context.createLinearGradient(0, 0, 0, 64);
  fade.addColorStop(0, color + '00');
  fade.addColorStop(0.72, color + 'b0');
  fade.addColorStop(1, color + '00');
  context.fillStyle = fade;
  context.fillRect(0, 0, 1, 64);
  return ray;
});
addScene(sky, (t) => {
  const { width, height } = sky;
  skyContext.globalCompositeOperation = 'source-over';
  skyContext.clearRect(0, 0, width, height);
  skyContext.globalCompositeOperation = 'lighter';
  rays.forEach((ray, i) => {
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const bottom = height * (0.62 - i * 0.07) + 17 * Math.sin(u * 5 + t * 0.16 + i * 1.9) + 8 * Math.sin(u * 13 - t * 0.23 + i);
      const tall = 62 + 26 * Math.sin(u * 7 - t * 0.19 + i * 2.4);
      const shimmer = 0.55 + 0.45 * Math.sin(u * 46 + 4 * Math.sin(u * 9 + t * 0.3) + t * 0.55 + i * 2);
      const drift = 0.5 + 0.5 * Math.sin(u * 4.2 - t * 0.12 + [3.4, 4.6, 2.2][i]);
      // Dimmer on the left, where the headline sits.
      skyContext.globalAlpha = [1, 0.6, 0.6][i] * shimmer * drift * (0.22 + 0.78 * Math.min(1, u * 1.35) ** 2);
      skyContext.drawImage(ray, x, bottom - tall, 1, tall);
    }
  });
});

// Sample graphs: a repeatable wave per tile, sampled once a second and scrolled smoothly.
for (const canvas of document.querySelectorAll('[data-graph]')) {
  const [base, swing, offset, digits] = canvas.dataset.graph.split(',').map(Number);
  const color = getComputedStyle(canvas).color;
  const number = canvas.parentElement.querySelector('[data-value]');
  const at = (s) => {
    const spike = Math.max(0, Math.sin(s * 0.21 + offset)) ** 12;
    return base + swing * (0.45 * Math.sin(s * 0.9 + offset) + 0.35 * Math.sin(s * 2.3 + offset * 3) + 0.2 * Math.sin(s * 4.1) + 1.7 * spike);
  };
  const context = canvas.getContext('2d');
  addScene(canvas, (t) => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const scale = Math.min(devicePixelRatio, 2);
    if (canvas.width !== Math.round(width * scale)) {
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
    }
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.clearRect(0, 0, width, height);
    const points = 26;
    const gap = width / (points - 2);
    const newest = Math.floor(t);
    context.beginPath();
    for (let i = 0; i <= points; i++) {
      const x = width - (i - 1 + (t - newest)) * gap;
      const y = height * 0.66 - ((at(newest - i) - base) / swing) * height * 0.26;
      context.lineTo(x, y);
    }
    context.strokeStyle = color;
    context.lineWidth = 2;
    context.lineJoin = 'round';
    context.stroke();
    context.lineTo(-gap * 2, height);
    context.lineTo(width + gap, height);
    const fill = context.createLinearGradient(0, 0, 0, height);
    fill.addColorStop(0, color.replace('rgb(', 'rgba(').replace(')', ', .38)'));
    fill.addColorStop(1, color.replace('rgb(', 'rgba(').replace(')', ', 0)'));
    context.fillStyle = fill;
    context.fill();
    number.textContent = at(newest - 1).toFixed(digits);
  });
}
