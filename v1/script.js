const canvas = document.getElementById("field");
const ctx = canvas.getContext("2d", { alpha: true });

let width = 0;
let height = 0;
let particles = [];
let pointer = { x: 0.58, y: 0.42 };

function resize() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const count = Math.floor(Math.min(120, Math.max(54, width / 12)));
  particles = Array.from({ length: count }, (_, index) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.18,
    vy: (Math.random() - 0.5) * 0.18,
    r: Math.random() * 1.6 + 0.4,
    hue: index % 5 === 0 ? 198 : index % 7 === 0 ? 261 : 96,
  }));
}

function draw() {
  ctx.clearRect(0, 0, width, height);

  const glow = ctx.createRadialGradient(
    pointer.x * width,
    pointer.y * height,
    20,
    pointer.x * width,
    pointer.y * height,
    Math.max(width, height) * 0.72,
  );
  glow.addColorStop(0, "rgba(156, 255, 46, 0.18)");
  glow.addColorStop(0.42, "rgba(24, 80, 32, 0.08)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  particles.forEach((p, i) => {
    p.x += p.vx;
    p.y += p.vy;

    if (p.x < -20) p.x = width + 20;
    if (p.x > width + 20) p.x = -20;
    if (p.y < -20) p.y = height + 20;
    if (p.y > height + 20) p.y = -20;

    ctx.beginPath();
    ctx.fillStyle = `hsla(${p.hue}, 100%, 70%, 0.42)`;
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();

    for (let j = i + 1; j < particles.length; j += 1) {
      const q = particles[j];
      const dx = p.x - q.x;
      const dy = p.y - q.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance < 105) {
        ctx.strokeStyle = `rgba(156, 255, 46, ${0.09 * (1 - distance / 105)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
      }
    }
  });

  requestAnimationFrame(draw);
}

window.addEventListener("resize", resize);
window.addEventListener("pointermove", (event) => {
  pointer = {
    x: event.clientX / Math.max(width, 1),
    y: event.clientY / Math.max(height, 1),
  };
});

resize();
draw();
