const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.18 }
);

document.querySelectorAll(".reveal").forEach((element) => {
  revealObserver.observe(element);
});

const statObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      animateStat(entry.target);
      statObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.6 }
);

document.querySelectorAll(".stat-value").forEach((stat) => {
  statObserver.observe(stat);
});

function animateStat(element) {
  const target = Number(element.dataset.target);
  const suffix = element.dataset.suffix || "";
  const duration = prefersReducedMotion ? 0 : 1800;
  const decimals = target % 1 !== 0 ? 2 : 0;

  if (!duration) {
    element.textContent = `${target.toFixed(decimals)}${suffix}`;
    return;
  }

  const startTime = performance.now();

  const update = (currentTime) => {
    const progress = Math.min((currentTime - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = target * eased;
    element.textContent = `${value.toFixed(decimals)}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  };

  requestAnimationFrame(update);
}

const tiltCard = document.querySelector(".visual-card");

if (tiltCard && !prefersReducedMotion) {
  const handleMove = (event) => {
    const rect = tiltCard.getBoundingClientRect();
    const offsetX = event.clientX - rect.left;
    const offsetY = event.clientY - rect.top;
    const rotateY = ((offsetX / rect.width) - 0.5) * 10;
    const rotateX = (0.5 - (offsetY / rect.height)) * 10;

    tiltCard.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  };

  tiltCard.addEventListener("mousemove", handleMove);
  tiltCard.addEventListener("mouseleave", () => {
    tiltCard.style.transform = "rotateX(0deg) rotateY(0deg)";
  });
}

const canvas = document.getElementById("particleCanvas");
const context = canvas.getContext("2d");
let particles = [];

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * ratio;
  canvas.height = window.innerHeight * ratio;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  createParticles();
}

function createParticles() {
  const count = Math.max(36, Math.min(80, Math.floor(window.innerWidth / 20)));
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    vx: (Math.random() - 0.5) * 0.28,
    vy: (Math.random() - 0.5) * 0.28,
    radius: Math.random() * 1.8 + 0.8,
  }));
}

function drawParticles() {
  context.clearRect(0, 0, window.innerWidth, window.innerHeight);

  particles.forEach((particle, index) => {
    particle.x += particle.vx;
    particle.y += particle.vy;

    if (particle.x < 0 || particle.x > window.innerWidth) {
      particle.vx *= -1;
    }

    if (particle.y < 0 || particle.y > window.innerHeight) {
      particle.vy *= -1;
    }

    context.beginPath();
    context.fillStyle = "rgba(124, 246, 255, 0.85)";
    context.shadowBlur = 12;
    context.shadowColor = "rgba(124, 246, 255, 0.5)";
    context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    context.fill();

    for (let next = index + 1; next < particles.length; next += 1) {
      const other = particles[next];
      const distance = Math.hypot(particle.x - other.x, particle.y - other.y);

      if (distance < 110) {
        context.beginPath();
        context.strokeStyle = `rgba(139, 92, 246, ${0.12 - distance / 1000})`;
        context.lineWidth = 1;
        context.shadowBlur = 0;
        context.moveTo(particle.x, particle.y);
        context.lineTo(other.x, other.y);
        context.stroke();
      }
    }
  });

  if (!prefersReducedMotion) {
    requestAnimationFrame(drawParticles);
  }
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

if (!prefersReducedMotion) {
  drawParticles();
} else {
  drawParticles();
}
