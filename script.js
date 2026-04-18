/* ============================================================
   EVERGREEN MARKET — script.js (Enhanced with Cart Drawer)
   ============================================================ */

/* ================================================================
   CART STATE
   ================================================================ */
let cart = []; // [{ name, price, emoji, qty }]

const cartCountEl      = document.getElementById('cartCount');
const cartDrawerCountEl= document.getElementById('cartDrawerCount');
const cartItemsEl      = document.getElementById('cartItems');
const cartEmptyEl      = document.getElementById('cartEmpty');
const cartFooterEl     = document.getElementById('cartFooter');
const cartSubtotalEl   = document.getElementById('cartSubtotal');
const toastEl          = document.getElementById('toast');
const toastMsgEl       = document.getElementById('toastMsg');
let toastTimer;

function getEmoji(card) {
  const imgEl = card.querySelector('.product-img, .deal-emoji');
  return imgEl ? imgEl.textContent.trim().slice(0, 2) : '🛒';
}

function addToCart(name, price, emoji) {
  const existing = cart.find(i => i.name === name);
  if (existing) { existing.qty++; }
  else { cart.push({ name, price: parseFloat(price), emoji, qty: 1 }); }
  renderCart();
  showToast(`"${name}" added to cart`);
}

function removeFromCart(name) {
  cart = cart.filter(i => i.name !== name);
  renderCart();
}

function changeQty(name, delta) {
  const item = cart.find(i => i.name === name);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(name);
  else renderCart();
}

function renderCart() {
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const totalQty = cart.reduce((s, i) => s + i.qty, 0);

  if (totalQty > 0) {
    cartCountEl.textContent = totalQty;
    cartCountEl.classList.add('visible');
    cartDrawerCountEl.textContent = totalQty;
  } else {
    cartCountEl.classList.remove('visible');
    cartDrawerCountEl.textContent = '0';
  }

  if (cart.length === 0) {
    cartEmptyEl.style.display = '';
    cartFooterEl.style.display = 'none';
    cartItemsEl.innerHTML = '';
    cartItemsEl.appendChild(cartEmptyEl);
    return;
  }

  cartEmptyEl.style.display = 'none';
  cartFooterEl.style.display = '';
  cartItemsEl.innerHTML = '';

  cart.forEach(item => {
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.innerHTML = `
      <div class="cart-item-emoji">${item.emoji}</div>
      <div class="cart-item-details">
        <h4>${item.name}</h4>
        <span>₹${item.price.toFixed(0)} each</span>
      </div>
      <div class="cart-item-controls">
        <button class="qty-btn" data-action="dec" data-name="${item.name}">−</button>
        <span class="qty-val">${item.qty}</span>
        <button class="qty-btn" data-action="inc" data-name="${item.name}">+</button>
      </div>
      <div class="cart-item-price">₹${(item.price * item.qty).toFixed(0)}</div>
    `;
    cartItemsEl.appendChild(el);
  });

  cartSubtotalEl.textContent = `₹${total.toFixed(0)}`;
}

/* Qty button delegation */
cartItemsEl.addEventListener('click', e => {
  const btn = e.target.closest('.qty-btn');
  if (!btn) return;
  changeQty(btn.dataset.name, btn.dataset.action === 'inc' ? 1 : -1);
});

/* Clear cart */
document.getElementById('clearCartBtn').addEventListener('click', () => {
  cart = [];
  renderCart();
});

/* ================================================================
   CART DRAWER OPEN / CLOSE
   ================================================================ */
const cartDrawerEl   = document.getElementById('cartDrawer');
const cartOverlayEl  = document.getElementById('cartOverlay');
const cartCloseBtnEl = document.getElementById('cartCloseBtn');
const cartBtn        = document.getElementById('cartBtn');

function openCart() {
  cartDrawerEl.classList.add('open');
  cartOverlayEl.classList.add('active');
  document.body.style.overflow = 'hidden';
}
function closeCart() {
  cartDrawerEl.classList.remove('open');
  cartOverlayEl.classList.remove('active');
  document.body.style.overflow = '';
}

cartBtn.addEventListener('click', openCart);
cartCloseBtnEl.addEventListener('click', closeCart);
cartOverlayEl.addEventListener('click', closeCart);

/* ================================================================
   ADD-TO-CART BUTTONS
   ================================================================ */
document.querySelectorAll('[data-add]').forEach(btn => {
  btn.addEventListener('click', () => {
    const card = btn.closest('[data-name]');
    if (!card) return;
    const name  = card.dataset.name;
    const price = card.dataset.price || '0';
    const emoji = getEmoji(card);

    const orig = btn.textContent;
    btn.textContent = '✓';
    btn.style.background = 'var(--gold)';
    btn.style.color = 'var(--forest)';
    setTimeout(() => {
      btn.textContent = orig;
      btn.style.background = '';
      btn.style.color = '';
    }, 900);

    addToCart(name, price, emoji);
  });
});

/* ================================================================
   TOAST
   ================================================================ */
function showToast(msg) {
  toastMsgEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
}

/* ================================================================
   DEAL BUTTONS
   ================================================================ */
document.querySelectorAll('.deal-card .btn-primary').forEach(btn => {
  btn.addEventListener('click', () => {
    const card = btn.closest('.deal-card');
    const name = card.querySelector('h3').textContent;
    const priceText = card.querySelector('.new').textContent.replace('₹', '').replace(',', '');
    const emoji = getEmoji(card);
    addToCart(name, priceText, emoji);
    btn.textContent = '✓ Claimed!';
    btn.style.background = 'var(--sage)';
    btn.style.color = 'var(--forest)';
    btn.disabled = true;
  });
});

/* ================================================================
   DARK MODE TOGGLE
   ================================================================ */
const themeBtn = document.getElementById('themeBtn');
const html = document.documentElement;
const savedTheme = localStorage.getItem('em-theme') || 'light';
html.setAttribute('data-theme', savedTheme);

themeBtn.addEventListener('click', () => {
  const isDark = html.getAttribute('data-theme') === 'dark';
  const next = isDark ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  localStorage.setItem('em-theme', next);
});

/* ================================================================
   SEARCH
   ================================================================ */
const searchToggleBtn  = document.getElementById('searchToggleBtn');
const searchBarWrap    = document.getElementById('searchBarWrap');
const searchInput      = document.getElementById('searchInput');
const searchClearBtn   = document.getElementById('searchClearBtn');
const searchResultsEl  = document.getElementById('searchResults');

// Build search index
const allProducts = [];
document.querySelectorAll('[data-name][data-price]').forEach(card => {
  allProducts.push({
    name:  card.dataset.name,
    price: card.dataset.price,
    emoji: getEmoji(card),
  });
});

searchToggleBtn.addEventListener('click', () => {
  const isOpen = searchBarWrap.style.display !== 'none';
  searchBarWrap.style.display = isOpen ? 'none' : 'block';
  if (!isOpen) setTimeout(() => searchInput.focus(), 50);
});

searchInput.addEventListener('input', () => {
  const q = searchInput.value.trim().toLowerCase();
  if (!q) { searchResultsEl.style.display = 'none'; return; }

  const results = allProducts.filter(p => p.name.toLowerCase().includes(q));
  searchResultsEl.innerHTML = '';
  if (results.length === 0) {
    searchResultsEl.innerHTML = '<p style="padding:12px 18px;color:#6B7E74;font-size:.88rem">No results found.</p>';
  } else {
    results.forEach(p => {
      const el = document.createElement('div');
      el.className = 'search-result-item';
      el.innerHTML = `<div class="search-result-emoji">${p.emoji}</div><div class="search-result-info"><h4>${p.name}</h4><span>₹${p.price}</span></div>`;
      el.addEventListener('click', () => {
        addToCart(p.name, p.price, p.emoji);
        searchBarWrap.style.display = 'none';
        searchInput.value = '';
        openCart();
      });
      searchResultsEl.appendChild(el);
    });
  }
  searchResultsEl.style.display = 'block';
});

searchClearBtn.addEventListener('click', () => {
  searchInput.value = '';
  searchResultsEl.style.display = 'none';
  searchInput.focus();
});

document.addEventListener('click', e => {
  if (!searchBarWrap.contains(e.target) && !searchToggleBtn.contains(e.target)) {
    searchBarWrap.style.display = 'none';
    searchResultsEl.style.display = 'none';
  }
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    searchBarWrap.style.display = 'none';
    searchResultsEl.style.display = 'none';
  }
});

/* ================================================================
   MOBILE MENU
   ================================================================ */
const menuBtn    = document.getElementById('menuBtn');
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

/* ================================================================
   STICKY HEADER SHADOW
   ================================================================ */
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

/* ================================================================
   SCROLL REVEAL
   ================================================================ */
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

/* ================================================================
   COUNTDOWN TIMER
   ================================================================ */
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

/* ================================================================
   CATEGORY RIPPLE
   ================================================================ */
document.querySelectorAll('.cat-card').forEach(card => {
  card.addEventListener('click', e => {
    const ripple = document.createElement('span');
    const rect = card.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 1.8;
    ripple.style.cssText = `
      position:absolute;width:${size}px;height:${size}px;
      top:${e.clientY - rect.top - size/2}px;
      left:${e.clientX - rect.left - size/2}px;
      background:rgba(82,183,136,.18);border-radius:50%;
      transform:scale(0);animation:ripple .55s ease-out forwards;
      pointer-events:none;`;
    card.style.position = 'relative';
    card.style.overflow = 'hidden';
    card.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });
});

const rippleStyle = document.createElement('style');
rippleStyle.textContent = `@keyframes ripple { to { transform:scale(1); opacity:0; } }`;
document.head.appendChild(rippleStyle);

/* ================================================================
   PARALLAX BLOBS
   ================================================================ */
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  const b1 = document.querySelector('.blob-1');
  const b2 = document.querySelector('.blob-2');
  if (b1) b1.style.transform = `translateY(${y * 0.08}px)`;
  if (b2) b2.style.transform = `translateY(${-y * 0.06}px)`;
}, { passive: true });

/* ================================================================
   HERO TILT (desktop)
   ================================================================ */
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

/* ================================================================
   NEWSLETTER FORM
   ================================================================ */
const nlSubmitBtn = document.getElementById('nlSubmit');
if (nlSubmitBtn) {
  nlSubmitBtn.addEventListener('click', () => {
    const name  = document.getElementById('nlName').value.trim();
    const phone = document.getElementById('nlPhone').value.trim();
    if (!name || phone.length < 8) {
      const formWrap = document.getElementById('nlFormWrap');
      formWrap.style.animation = 'none';
      formWrap.offsetHeight;
      formWrap.style.animation = 'shake .4s ease';
      return;
    }
    document.getElementById('nlFormWrap').style.display = 'none';
    document.getElementById('nlSuccess').style.display = 'block';
  });
}

const shakeStyle = document.createElement('style');
shakeStyle.textContent = `@keyframes shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}`;
document.head.appendChild(shakeStyle);

/* ================================================================
   INITIAL CART RENDER
   ================================================================ */
renderCart();
