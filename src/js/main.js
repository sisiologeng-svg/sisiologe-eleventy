// ===== SISÍOLÓGE SCRIPTS =====

// ===== SNAP PIXEL HELPER: do not delete =====
// Sends an event to Snapchat. If the pixel fails to load, it does nothing,
// so the rest of the site (cart, Paystack) keeps working.
function snapTrack(eventName, data) {
  try {
    if (window.snaptr) snaptr('track', eventName, data);
  } catch (e) {}
}

// ===== THEME TOGGLE =====
function toggleTheme() {
  const html = document.documentElement;
  const icon = document.getElementById('themeIcon');
  const current = html.getAttribute('data-theme');
  if (current === 'dark') {
    html.setAttribute('data-theme', 'light');
    if (icon) icon.className = 'fas fa-moon';
    localStorage.setItem('sisiologe-theme', 'light');
  } else {
    html.setAttribute('data-theme', 'dark');
    if (icon) icon.className = 'fas fa-sun';
    localStorage.setItem('sisiologe-theme', 'dark');
  }
}

function initTheme() {
  const saved = localStorage.getItem('sisiologe-theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
  const icon = document.getElementById('themeIcon');
  if (icon) icon.className = saved === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
}

// ===== PROMO CODES =====
const promoCodes = {
  'DEARESTSISI': { discount: 10, type: 'percent', description: '10% off for new Sisí!' },
  'WEHIT1K': { discount: 30, type: 'percent', description: '30% off to celebrate 1K followers!', startsAt: '2026-08-25T00:00:00', expiresAt: '2026-08-27T00:00:00' },
  'SALE20': { discount: 20, type: 'percent', description: '20% off sale!' },
  'SALE15': { discount: 15, type: 'percent', description: '15% off sale!' },
};

let appliedPromo = null;

function getPromoUseCount(code) {
  const counts = JSON.parse(localStorage.getItem('sisiologe-promo-counts') || '{}');
  return counts[code] || 0;
}

function incrementPromoUse(code) {
  const counts = JSON.parse(localStorage.getItem('sisiologe-promo-counts') || '{}');
  counts[code] = (counts[code] || 0) + 1;
  localStorage.setItem('sisiologe-promo-counts', JSON.stringify(counts));
}

function applyPromoCode() {
  const input = document.getElementById('promoInput');
  const message = document.getElementById('promoMessage');
  const discountRow = document.getElementById('discountRow');
  if (!input || !message) return;
  const code = input.value.trim().toUpperCase();
  if (!code) { message.textContent = 'Please enter a promo code.'; message.className = 'promo-message promo-error'; return; }

  const maxUses = { 'DEARESTSISI': 1, 'WEHIT1K': 2 };
  if (maxUses[code] && getPromoUseCount(code) >= maxUses[code]) {
    message.textContent = 'This code has already been used on this device.';
    message.className = 'promo-message promo-error';
    return;
  }

  const promo = promoCodes[code];
  if (!promo) { message.textContent = 'Invalid promo code. Please try again.'; message.className = 'promo-message promo-error'; appliedPromo = null; updateTotal(); return; }
  if (promo.startsAt && new Date() < new Date(promo.startsAt)) { message.textContent = 'This promo code is not active yet.'; message.className = 'promo-message promo-error'; appliedPromo = null; updateTotal(); return; }
  if (promo.expiresAt && new Date() > new Date(promo.expiresAt)) { message.textContent = 'This promo code has expired.'; message.className = 'promo-message promo-error'; appliedPromo = null; updateTotal(); return; }

  appliedPromo = { code, ...promo };
  message.textContent = `✓ ${promo.description} applied!`;
  message.className = 'promo-message promo-success';
  if (discountRow) discountRow.style.display = 'flex';
  updateTotal();
  showToast(`Promo applied! ${promo.description}`);
}

// ===== CART =====
let cart = JSON.parse(localStorage.getItem('sisiologe-cart')) || [];

function saveCart() { localStorage.setItem('sisiologe-cart', JSON.stringify(cart)); updateCartCount(); }

function updateCartCount() {
  document.querySelectorAll('#cartCount').forEach(el => {
    el.textContent = cart.reduce((sum, item) => sum + item.qty, 0);
  });
}

function addToCart(productId, productName, productPrice, productImage) {
  const existing = cart.find(item => item.id === productId);
  if (existing) { existing.qty += 1; } else {
    cart.push({ id: productId, name: productName, price: productPrice, image: productImage, qty: 1 });
  }
  saveCart();
  showToast(`${productName} added to cart! 👜`);
  // Snap Pixel: Add to Cart
  snapTrack('ADD_CART', {
    'price': Number(productPrice) || 0,
    'currency': 'NGN',
    'item_ids': [String(productId)],
    'number_items': 1
  });
}

function removeFromCart(productId) { cart = cart.filter(item => item.id !== productId); saveCart(); renderCartItems(); }

// ===== TOAST =====
function showToast(message) {
  const toast = document.getElementById('toast');
  const msg = document.getElementById('toastMessage');
  if (!toast) return;
  msg.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// ===== NAVBAR =====
window.addEventListener('scroll', () => {
  const navbar = document.getElementById('navbar');
  if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 80);
});

// ===== MOBILE MENU =====
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
const mobileClose = document.getElementById('mobileClose');
if (hamburger) hamburger.addEventListener('click', () => mobileMenu.classList.add('open'));
if (mobileClose) mobileClose.addEventListener('click', () => mobileMenu.classList.remove('open'));

// ===== WELCOME POPUP =====
function initWelcomePopup() {
  const popup = document.getElementById('welcomePopup');
  if (!popup) return;
  if (!localStorage.getItem('sisiologe-welcome-seen')) { setTimeout(() => popup.classList.remove('hidden'), 2500); }
}

function closeWelcomePopup() {
  const popup = document.getElementById('welcomePopup');
  if (popup) popup.classList.add('hidden');
  localStorage.setItem('sisiologe-welcome-seen', 'true');
}

function copyPromoCode() {
  navigator.clipboard.writeText('DEARESTSISI').then(() => { showToast('Code copied! Use DEARESTSISI at checkout 🩵'); });
}

// ===== DELIVERY DATA =====
const lagosDelivery = {
  "Ikeja": 5000, "Egbeda": 5000, "Ikotun": 5000, "Igando": 6000,
  "Abule Egba": 5000, "Agege": 5000, "Fagba": 5000, "Ojodu": 5500,
  "Omole 1/2": 5000, "Ogba": 5000, "Magodo 1/2": 5000, "Maryland": 5000,
  "Mile 12": 5000, "Ketu": 5000, "Ojota": 5000, "Ogudu": 5000,
  "Oworo": 5500, "Surulere": 5000, "Mushin": 5000, "Isolo": 5000,
  "Ajao Estate": 5000, "Oshodi": 5000, "Ijegun": 5500, "Ago Palace": 5500,
  "Amuwo": 5500, "Festac": 6500, "Satellite": 7000, "Apapa": 6000,
  "Onipanu": 5500, "Shomolu": 5500, "Bariga": 5500, "Yaba": 5000,
  "Akoka": 5000, "Ebute Meta": 5500, "Gbagada": 5500,
  "Orile Iganmu": 5500, "Ejigbo": 5000, "Ipaja": 3500, "Ayobo": 4000,
  "Ikoyi": 5500, "Victoria Island": 5500, "Lagos Island": 5500,
  "Oniru": 5500, "Lekki Phase 1": 6000, "Ikate": 6000, "Ilasan": 6000,
  "Jakande": 6000, "Osapa": 7000, "Orchid": 7000, "Ikota": 7000,
  "Agungi": 7000, "Idado Lekki": 7000, "VGC": 7000, "Ajah": 7000,
  "Shongotedo": 7500, "Abraham Adesanya": 7000
};

const outsideLagosDelivery = {
  "Abeokuta": 6500, "Ijebu Ode": 6500, "Shagamu": 6500, "Ibadan": 6500,
  "Ilorin": 8000, "Ekiti": 8000, "Ondo": 8000, "Osun": 8000,
  "Pan Atlantic University": 8500,
  "Aba": 9500, "Abuja": 9500, "Asaba": 9500, "Awka": 9500,
  "Benin": 9500, "Enugu": 9500, "Calabar": 9500, "Kaduna": 9500,
  "Kano": 9500, "Nnewi": 9500, "Onitsha": 9500, "Owerri": 9500,
  "Port Harcourt": 9500, "Sapele": 9500, "Umuahia": 9500,
  "Uyo": 9500, "Warri": 9500,
  "Abakaliki": 10000, "Bauchi": 10000, "Birnin Kebbi": 10000,
  "Bonny": 10000, "Damaturu": 10000, "Dutse": 10000, "Eket": 10000,
  "Gombe": 10000, "Gusau": 10000, "Jalingo": 10000, "Jos": 10000,
  "Katsina": 10000, "Lafia": 10000, "Lokoja": 10000, "Makurdi": 10000,
  "Maiduguri": 10000, "Minna": 10000, "Nsukka": 10000, "Sokoto": 10000,
  "Suleja": 10000, "Yenegoa": 10000, "Yola": 10000, "Zaria": 10000,
  "Ikot Ekpene": 10000
};

// ===== DELIVERY SCHEDULE =====
function getNextDeliveryDay() {
  const now = new Date();
  const day = now.getDay();
  const hour = now.getHours();
  const deliveryDays = [1, 6];
  const dayNames = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  if (deliveryDays.includes(day) && hour < 9) return `⚡ Same day delivery available! Order before 9AM. Today is ${dayNames[day]}.`;
  for (let i = 1; i <= 7; i++) {
    const nextDay = (day + i) % 7;
    if (deliveryDays.includes(nextDay)) return `📅 Next delivery: ${dayNames[nextDay]}. Order now to secure your slot!`;
  }
}

// ===== CHECKOUT =====
let deliveryFee = 0;

function renderCartItems() {
  const cartItems = document.getElementById('cartItems');
  const subtotalEl = document.getElementById('subtotal');
  if (!cartItems) return;
  if (cart.length === 0) {
    cartItems.innerHTML = `<div style="text-align:center; padding:2rem;"><p>Your cart is empty 👜</p><a href="/shop/" class="btn btn-primary" style="margin-top:1rem; display:inline-block;">Shop Now</a></div>`;
    return;
  }
  cartItems.innerHTML = cart.map(item => `
    <div class="summary-item">
      <img src="${item.image}" alt="${item.name}" onerror="this.src='https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=100&q=80'">
      <div class="summary-item-info"><h5>${item.name}</h5><p>Qty: ${item.qty}</p></div>
      <div>
        <span class="summary-item-price">₦${(item.price * item.qty).toLocaleString()}</span>
        <button onclick="removeFromCart('${item.id}')" style="display:block; background:none; border:none; color:var(--text-muted); cursor:pointer; font-size:0.75rem; margin-top:0.3rem;">Remove</button>
      </div>
    </div>`).join('');
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  if (subtotalEl) subtotalEl.textContent = `₦${subtotal.toLocaleString()}`;
  updateTotal();
}

function updateTotal() {
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const deliveryEl = document.getElementById('deliveryAmount');
  const discountEl = document.getElementById('discountAmount');
  const totalEl = document.getElementById('totalAmount');
  let discount = 0;
  if (appliedPromo && appliedPromo.type === 'percent') discount = Math.round(subtotal * (appliedPromo.discount / 100));
  const total = subtotal + deliveryFee - discount;
  if (deliveryEl) deliveryEl.textContent = deliveryFee > 0 ? `₦${deliveryFee.toLocaleString()}` : 'Select delivery method';
  if (discountEl) discountEl.textContent = discount > 0 ? `-₦${discount.toLocaleString()}` : '₦0';
  if (totalEl) totalEl.textContent = `₦${total.toLocaleString()}`;
}

function setupDelivery() {
  const deliveryNote = document.getElementById('deliveryNote');
  if (deliveryNote) deliveryNote.textContent = getNextDeliveryDay();
  document.querySelectorAll('input[name="delivery"]').forEach(option => {
    option.addEventListener('change', () => {
      const val = option.value;
      const lagosArea = document.getElementById('lagosAreaSection');
      const outsideArea = document.getElementById('outsideLagosSection');
      const addressSection = document.getElementById('addressSection');
      const stockpileNote = document.getElementById('stockpileNote');
      if (lagosArea) lagosArea.style.display = 'none';
      if (outsideArea) outsideArea.style.display = 'none';
      if (addressSection) addressSection.style.display = 'none';
      if (stockpileNote) stockpileNote.style.display = 'none';
      document.querySelectorAll('.delivery-option').forEach(el => el.classList.remove('selected'));
      option.closest('.delivery-option').classList.add('selected');
      if (val === 'lagos') { if (lagosArea) lagosArea.style.display = 'block'; if (addressSection) addressSection.style.display = 'block'; deliveryFee = 0; }
      else if (val === 'outside-doorstep') { if (outsideArea) outsideArea.style.display = 'block'; if (addressSection) addressSection.style.display = 'block'; deliveryFee = 0; }
      else if (val === 'stockpile') { if (stockpileNote) stockpileNote.style.display = 'block'; deliveryFee = 0; }
      updateTotal();
    });
  });
  const lagosSelect = document.getElementById('lagosArea');
  if (lagosSelect) {
    Object.keys(lagosDelivery).sort().forEach(area => {
      const opt = document.createElement('option');
      opt.value = area;
      opt.textContent = `${area} — ₦${lagosDelivery[area].toLocaleString()}`;
      lagosSelect.appendChild(opt);
    });
    lagosSelect.addEventListener('change', () => { deliveryFee = lagosDelivery[lagosSelect.value] || 0; updateTotal(); });
  }
  const outsideSelect = document.getElementById('outsideCity');
  if (outsideSelect) {
    Object.keys(outsideLagosDelivery).sort().forEach(city => {
      const opt = document.createElement('option');
      opt.value = city;
      opt.textContent = `${city} — ₦${outsideLagosDelivery[city].toLocaleString()}`;
      outsideSelect.appendChild(opt);
    });
    outsideSelect.addEventListener('change', () => { deliveryFee = outsideLagosDelivery[outsideSelect.value] || 0; updateTotal(); });
  }
}

// ===== PAYSTACK =====
function payWithPaystack() {
  const name = document.getElementById('customerName')?.value?.trim();
  const email = document.getElementById('customerEmail')?.value?.trim();
  const phone = document.getElementById('customerPhone')?.value?.trim();
  const delivery = document.querySelector('input[name="delivery"]:checked')?.value;
  if (!name || !email || !phone) { showToast('Please fill in all your details!'); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showToast('Please enter a valid email address!'); return; }
  if (!delivery) { showToast('Please select a delivery method!'); return; }
  if (delivery !== 'stockpile' && deliveryFee === 0) { showToast('Please select your delivery area!'); return; }
  if (cart.length === 0) { showToast('Your cart is empty!'); return; }
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  let discount = 0;
  if (appliedPromo && appliedPromo.type === 'percent') discount = Math.round(subtotal * (appliedPromo.discount / 100));
  const total = (subtotal + deliveryFee - discount) * 100;
  // Snap Pixel: Start Checkout
  const snapItemIds = cart.map(i => String(i.id));
  const snapItemCount = cart.reduce((sum, i) => sum + i.qty, 0);
  snapTrack('START_CHECKOUT', {
    'price': total / 100,
    'currency': 'NGN',
    'item_ids': snapItemIds,
    'number_items': snapItemCount
  });
  const handler = PaystackPop.setup({
    key: 'pk_live_871cdf2e58f5d467a3abc5d579e801e9783a52ee',
    email: email,
    amount: total,
    currency: 'NGN',
    ref: 'SIS-' + Date.now(),
    metadata: {
      custom_fields: [
        { display_name: "Customer Name", variable_name: "name", value: name },
        { display_name: "Phone", variable_name: "phone", value: phone },
        { display_name: "Delivery Method", variable_name: "delivery", value: delivery },
        { display_name: "Delivery Day", variable_name: "delivery_day", value: document.querySelector('input[name="delivery_day"]:checked')?.value || '' },
        { display_name: "Address", variable_name: "address", value: document.getElementById('deliveryAddress')?.value || '' },
        { display_name: "Landmark", variable_name: "landmark", value: document.querySelector('input[name="Landmark"]')?.value || '' },
        { display_name: "Order Notes", variable_name: "notes", value: document.getElementById('orderNotes')?.value || '' },
        { display_name: "Promo", variable_name: "promo", value: appliedPromo?.code || 'None' },
        { display_name: "Product Slugs", variable_name: "product_slugs", value: cart.map(i => i.id).join(',') },
        { display_name: "Items", variable_name: "items", value: cart.map(i => `${i.name} (x${i.qty})`).join(', ') },
        { display_name: "Total", variable_name: "order_total", value: (total / 100).toString() }
      ]
    },
    callback: function(response) {
      // Snap Pixel: Purchase
      snapTrack('PURCHASE', {
        'price': total / 100,
        'currency': 'NGN',
        'transaction_id': response.reference,
        'item_ids': snapItemIds,
        'number_items': snapItemCount
      });
      if (appliedPromo?.code === 'DEARESTSISI' || appliedPromo?.code === 'WEHIT1K') incrementPromoUse(appliedPromo.code);
      cart = [];
      saveCart();
      showToast('Payment successful! 🎉 We will be in touch shortly!');
      setTimeout(() => window.location.href = '/', 3000);
    },
    onClose: function() { showToast('Payment cancelled.'); }
  });
  handler.openIframe();
}

// ===== NEWSLETTER =====
function handleNewsletter(e) {
  e.preventDefault();
  showToast('Welcome to the sisí family! 🩵');
  e.target.reset();
}

// ===== INIT =====
function checkPromoBanner() {
  const banner = document.getElementById('promoBanner');
  if (!banner) return;
  const promo = promoCodes['WEHIT1K'];
  const now = new Date();
  if (promo.startsAt && promo.expiresAt && now >= new Date(promo.startsAt) && now <= new Date(promo.expiresAt)) {
    banner.style.display = 'block';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  updateCartCount();
  initWelcomePopup();
  if (document.getElementById('checkoutSection')) {
    renderCartItems();
    setupDelivery();
    checkPromoBanner();
  }
});