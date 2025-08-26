// ===== Helpers =====
const qs = (s, el=document) => el.querySelector(s);
const qsa = (s, el=document) => [...el.querySelectorAll(s)];

// ===== Modal handling =====
const openButtons = qsa('.btn.open');
const modals = {
  f1: qs('#modal-f1'),
  psy: qs('#modal-psy')
};

openButtons.forEach(btn => {
  const target = btn.dataset.target;
  btn.addEventListener('click', () => openModal(target));
});

function openModal(key) {
  const modal = modals[key];
  if (!modal) return;
  modal.setAttribute('aria-hidden', 'false');
  const input = qs('input', modal);
  setTimeout(() => input && input.focus(), 50);
}

qsa('[data-close]').forEach(btn => {
  btn.addEventListener('click', e => {
    const modal = e.target.closest('.modal');
    closeModal(modal);
  });
});

Object.values(modals).forEach(modal => {
  modal.addEventListener('click', e => {
    if (e.target === modal) closeModal(modal);
  });
});

function closeModal(modal) {
  if (!modal) return;
  modal.setAttribute('aria-hidden', 'true');
  const form = qs('form', modal);
  if (form) form.reset();
  const err = qs('.error', modal);
  if (err) err.textContent = '';
}

// ===== Password check =====
qsa('.pass-form').forEach(form => {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const key = form.dataset.check; // 'f1' | 'psy'
    const modal = modals[key];
    const input = qs('input', form);
    const val = (input?.value || '').trim().toLowerCase();

    // Read expected pass from the corresponding card's data-pass
    const card = qs(`.card[data-section="${key === 'f1' ? 'f1' : 'psy'}"]`);
    const expected = (card?.dataset.pass || '').toLowerCase();

    if (val && expected && val === expected) {
      // success
      revealSecret(key);
      confettiBurst();
      closeModal(modal);
    } else {
      const err = qs('.error', modal);
      if (err) err.textContent = 'Contraseña incorrecta. Intenta otra vez ✨';
      if (input) { input.select(); input.focus(); }
    }
  });
});

function revealSecret(key) {
  const secret = qs(`#secret-${key === 'f1' ? 'f1' : 'psy'}`);
  if (!secret) return;
  if (secret.hasAttribute('hidden')) {
    secret.hidden = false;
    typeAllParagraphs(secret);
    secret.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

// ===== Typewriter effect =====
function typeAllParagraphs(container) {
  const paras = qsa('.type', container);
  paras.forEach((p, idx) => typewriter(p, 14 + idx * 2));
}

function typewriter(el, speed = 16) {
  const text = el.textContent;
  el.textContent = '';
  let i = 0;
  const timer = setInterval(() => {
    el.textContent += text.charAt(i);
    i++;
    if (i >= text.length) clearInterval(timer);
  }, speed);
}

// ===== Simple Confetti (no dependencies) =====
const confettiCanvas = qs('#confetti');
const ctx = confettiCanvas.getContext('2d');
let confettiPieces = [];
let rafId;

function resizeCanvas() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function confettiBurst() {
  const count = 140;
  for (let i = 0; i < count; i++) {
    confettiPieces.push(createPiece());
  }
  if (!rafId) rafId = requestAnimationFrame(tick);
}

function createPiece() {
  const colors = ['#ff6b6b', '#ffd166', '#06d6a0', '#118ab2', '#9b5de5', '#f15bb5'];
  return {
    x: Math.random() * confettiCanvas.width,
    y: -10,
    w: 6 + Math.random() * 6,
    h: 8 + Math.random() * 10,
    r: Math.random() * Math.PI,
    color: colors[Math.floor(Math.random() * colors.length)],
    speed: 2 + Math.random() * 3,
    spin: (Math.random() - 0.5) * 0.2,
    opacity: 0.9
  };
}

function tick() {
  ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  confettiPieces = confettiPieces.filter(p => p.y < confettiCanvas.height + 20 && p.opacity > 0.05);
  confettiPieces.forEach(p => {
    p.y += p.speed;
    p.r += p.spin;
    p.opacity *= 0.995;

    ctx.save();
    ctx.globalAlpha = p.opacity;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.r);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h);
    ctx.restore();
  });

  if (confettiPieces.length > 0) {
    rafId = requestAnimationFrame(tick);
  } else {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
}

// Small easter egg: press "K" for confetti
window.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() === 'k') confettiBurst();
});
