const canvas = document.getElementById("sky");
const ctx = canvas.getContext("2d");

let width = 0;
let height = 0;
let stars = [];
let shootingStars = [];
let nextShootingStar = 1500;
let lastTime = performance.now();

function pickStarColor() {
  const r = Math.random();
  if (r < 0.72) return "255, 255, 255";
  if (r < 0.93) return "182, 214, 255";
  return "255, 238, 200";
}

function createStars() {
  const count = Math.min(300, Math.max(130, Math.floor((width * height) / 5500)));
  stars = [];

  for (let i = 0; i < count; i++) {
    const isBright = Math.random() < 0.14;
    const radius = isBright
      ? 1.25 + Math.random() * 0.8
      : 0.4 + Math.random() * 0.95;

    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius,
      baseAlpha: isBright ? 0.55 + Math.random() * 0.4 : 0.2 + Math.random() * 0.55,
      twinkleSpeed: 0.001 + Math.random() * 0.0028,
      phase: Math.random() * Math.PI * 2,
      color: pickStarColor(),
      sparkle: isBright && Math.random() < 0.55
    });
  }
}

function spawnShootingStar() {
  const angle = Math.PI * (0.12 + Math.random() * 0.12);
  const speed = 700 + Math.random() * 380;

  shootingStars.push({
    x: width * (0.05 + Math.random() * 0.65),
    y: height * (0.04 + Math.random() * 0.38),
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    length: 75 + Math.random() * 65,
    age: 0,
    maxAge: 0.45 + Math.random() * 0.35
  });
}

function resize() {
  const dpr = window.devicePixelRatio || 1;
  width = window.innerWidth;
  height = window.innerHeight;

  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  createStars();
}

function drawBackground() {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
  skyGrad.addColorStop(0, "#02040a");
  skyGrad.addColorStop(0.55, "#030610");
  skyGrad.addColorStop(1, "#071226");

  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height);
}

function drawStars(now) {
  for (let i = 0; i < stars.length; i++) {
    const s = stars[i];
    const wave = 0.5 + 0.5 * Math.sin(now * s.twinkleSpeed + s.phase);
    const alpha = Math.min(1, s.baseAlpha * (0.35 + wave * 0.85));

    if (s.sparkle && wave > 0.72) {
      const glow = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.radius * 4.5);
      glow.addColorStop(0, `rgba(${s.color}, ${alpha * 0.55})`);
      glow.addColorStop(1, `rgba(${s.color}, 0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius * 4.5, 0, Math.PI * 2);
      ctx.fill();

      const glint = s.radius * 3.2 * wave;
      ctx.strokeStyle = `rgba(${s.color}, ${alpha * 0.7})`;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(s.x - glint, s.y);
      ctx.lineTo(s.x + glint, s.y);
      ctx.moveTo(s.x, s.y - glint);
      ctx.lineTo(s.x, s.y + glint);
      ctx.stroke();
    }

    ctx.fillStyle = `rgba(${s.color}, ${alpha})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function updateShootingStars(dt) {
  nextShootingStar -= dt * 1000;
  if (nextShootingStar <= 0) {
    spawnShootingStar();
    nextShootingStar = 2400 + Math.random() * 3200;
  }

  for (let i = shootingStars.length - 1; i >= 0; i--) {
    const st = shootingStars[i];
    st.age += dt;

    if (st.age >= st.maxAge) {
      shootingStars.splice(i, 1);
      continue;
    }

    st.x += st.vx * dt;
    st.y += st.vy * dt;

    const progress = st.age / st.maxAge;
    const alpha = progress < 0.2
      ? progress / 0.2
      : 1 - (progress - 0.2) / 0.8;

    const speed = Math.hypot(st.vx, st.vy);
    const tailX = st.x - (st.vx / speed) * st.length;
    const tailY = st.y - (st.vy / speed) * st.length;

    const grad = ctx.createLinearGradient(st.x, st.y, tailX, tailY);
    grad.addColorStop(0, `rgba(255, 255, 255, ${alpha * 0.95})`);
    grad.addColorStop(0.35, `rgba(175, 215, 255, ${alpha * 0.45})`);
    grad.addColorStop(1, "rgba(175, 215, 255, 0)");

    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(st.x, st.y);
    ctx.lineTo(tailX, tailY);
    ctx.stroke();

    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.beginPath();
    ctx.arc(st.x, st.y, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function animate(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  drawBackground();
  drawStars(now);
  updateShootingStars(dt);

  requestAnimationFrame(animate);
}

window.addEventListener("resize", resize);
resize();
requestAnimationFrame(animate);

const music = document.getElementById("bg-music");

function unlockMusic() {
  if (!music) return;
  music.play().then(() => {
    window.removeEventListener("click", unlockMusic);
    window.removeEventListener("keydown", unlockMusic);
    window.removeEventListener("touchstart", unlockMusic);
  }).catch(() => {});
}

if (music) {
  music.play().catch(() => {
    window.addEventListener("click", unlockMusic);
    window.addEventListener("keydown", unlockMusic);
    window.addEventListener("touchstart", unlockMusic);
  });
}

const pages = {
  home: document.getElementById("home-page"),
  about: document.getElementById("about-page")
};

const pageButtons = document.querySelectorAll("[data-page]");
const drawer = document.getElementById("mobile-drawer");
const menuOpen = document.getElementById("menu-open");
const menuClose = document.getElementById("menu-close");

function switchPage(target) {
  Object.keys(pages).forEach((key) => {
    if (pages[key]) {
      pages[key].classList.toggle("active", key === target);
    }
  });

  pageButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.page === target);
  });

  if (drawer) {
    drawer.classList.remove("open");
  }

  window.scrollTo(0, 0);
}

pageButtons.forEach((btn) => {
  btn.addEventListener("click", () => switchPage(btn.dataset.page));
});

if (menuOpen && drawer) {
  menuOpen.addEventListener("click", () => drawer.classList.add("open"));
}

if (menuClose && drawer) {
  menuClose.addEventListener("click", () => drawer.classList.remove("open"));
}

const heroImg = document.querySelector(".hero-img");
const heroImages = [
  "who is this.jpeg",
  "cool me.jpeg"
];

if (heroImg && heroImages.length > 1) {
  heroImages.forEach((src) => {
    const preload = new Image();
    preload.src = src;
  });

  let currentHero = 0;

  setInterval(() => {
    heroImg.style.opacity = "0";
    setTimeout(() => {
      currentHero = (currentHero + 1) % heroImages.length;
      heroImg.src = heroImages[currentHero];
      heroImg.style.opacity = "1";
    }, 450);
  }, 3500);
}