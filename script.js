/* ============================================================
   EVERGREEN MARKET — script.js
   ============================================================ */

/* ---- CART ---- */
let cartCount = 0;
const cartCountEl = document.getElementById('cartCount');
const toastEl = document.getElementById('toast');
const toastMsgEl = document.getElementById('toastMsg');
let toastTimer;

function updateCart(name) {
  cartCount++;
  cartCountEl.textContent = cartCount;
  cartCountEl.classList.add('visible');

  // Show toast
  toastMsgEl.textContent = `"${name}" added to cart`;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
}

document.querySelectorAll('[data-add]').forEach(btn => {
  btn.addEventListener('click', () => {
    const card = btn.closest('[data-name]');
    const name = card ? card.dataset.name : 'Item';

    // Button feedback
    const orig = btn.textContent;
    btn.textContent = '✓';
    btn.style.background = 'var(--gold)';
    setTimeout(() => {
      btn.textContent = orig;
      btn.style.background = '';
    }, 900);

    updateCart(name);
  });
});

/* ---- MOBILE MENU ---- */
const menuBtn = document.getElementById('menuBtn');
const mobileMenu = document.getElementById('mobileMenu');

menuBtn.addEventListener('click', () => {
  const isOpen = mobileMenu.classList.contains('open');
  mobileMenu.classList.toggle('open', !isOpen);
  menuBtn.classList.toggle('open', !isOpen);
  menuBtn.setAttribute('aria-expanded', String(!isOpen));
});

mobileMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    menuBtn.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
  });
});

/* ---- STICKY HEADER SHADOW ---- */
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

/* ---- SCROLL REVEAL ---- */
const revealEls = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

revealEls.forEach(el => revealObserver.observe(el));

/* ---- COUNTDOWN TIMER ---- */
function updateCountdown() {
  const now = new Date();
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  const diff = end - now;

  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);

  const pad = n => String(n).padStart(2, '0');
  const el = document.getElementById('countdown');
  if (el) el.textContent = `${pad(h)}:${pad(m)}:${pad(s)}`;
}

updateCountdown();
setInterval(updateCountdown, 1000);

/* ---- DEAL BUTTONS (non-cart) ---- */
document.querySelectorAll('.deal-card .btn-primary').forEach(btn => {
  btn.addEventListener('click', () => {
    const name = btn.closest('.deal-card').querySelector('h3').textContent;
    updateCart(name);
    btn.textContent = '✓ Claimed!';
    btn.style.background = 'var(--sage)';
    btn.style.color = 'var(--forest)';
    btn.disabled = true;
  });
});

/* ---- CATEGORY CARD RIPPLE ---- */
document.querySelectorAll('.cat-card').forEach(card => {
  card.addEventListener('click', e => {
    const ripple = document.createElement('span');
    const rect = card.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 1.8;
    ripple.style.cssText = `
      position:absolute;
      width:${size}px;height:${size}px;
      top:${e.clientY - rect.top - size/2}px;
      left:${e.clientX - rect.left - size/2}px;
      background:rgba(82,183,136,.18);
      border-radius:50%;
      transform:scale(0);
      animation:ripple .55s ease-out forwards;
      pointer-events:none;
    `;
    card.style.position = 'relative';
    card.style.overflow = 'hidden';
    card.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });
});

/* Ripple keyframes injected once */
const style = document.createElement('style');
style.textContent = `@keyframes ripple { to { transform:scale(1); opacity:0; } }`;
document.head.appendChild(style);

/* ---- PARALLAX BLOBS ---- */
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  const b1 = document.querySelector('.blob-1');
  const b2 = document.querySelector('.blob-2');
  if (b1) b1.style.transform = `translateY(${y * 0.08}px)`;
  if (b2) b2.style.transform = `translateY(${-y * 0.06}px)`;
}, { passive: true });

/* ---- HERO TILT on mouse move (desktop) ---- */
const heroVisual = document.querySelector('.hero-visual');
if (heroVisual && window.innerWidth > 768) {
  document.addEventListener('mousemove', e => {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const dx = (e.clientX - cx) / cx;
    const dy = (e.clientY - cy) / cy;
    heroVisual.style.transform = `perspective(800px) rotateY(${dx * 4}deg) rotateX(${-dy * 3}deg)`;
  });
}
