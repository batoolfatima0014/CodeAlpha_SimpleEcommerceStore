let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentUser = null;
let allProducts = [];
let detailQty = 1;

document.addEventListener('DOMContentLoaded', () => {
  checkUser();
  loadProducts();
  loadCategories();
  updateCartBadge();
});

function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + name).classList.add('active');
  window.scrollTo(0, 0);
  if (name === 'cart') renderCart();
  if (name === 'orders') loadOrders();
  if (name === 'checkout') renderCheckoutSummary();
}

function showToast(msg, type = 'info') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = `toast ${type} show`;
  setTimeout(() => t.classList.remove('show'), 3000);
}

async function checkUser() {
  try {
    const res = await fetch('/api/user', { credentials: 'include' });
    const data = await res.json();
    if (data.success) { currentUser = data.user; updateNavUser(); }
  } catch (e) {}
}

function updateNavUser() {
  if (currentUser) {
    document.getElementById('authButtons').style.display = 'none';
    document.getElementById('userMenu').style.display = 'flex';
    document.getElementById('userName').textContent = '👋 ' + currentUser.name;
  } else {
    document.getElementById('authButtons').style.display = 'flex';
    document.getElementById('userMenu').style.display = 'none';
  }
}

async function register() {
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value;
  const errEl = document.getElementById('regError');
  const sucEl = document.getElementById('regSuccess');
  errEl.style.display = 'none'; sucEl.style.display = 'none';
  if (!name || !email || !password) { errEl.textContent = 'Please fill all fields!'; errEl.style.display = 'block'; return; }
  if (password.length < 6) { errEl.textContent = 'Password must be at least 6 characters!'; errEl.style.display = 'block'; return; }
  try {
    const res = await fetch('/api/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ name, email, password }) });
    const data = await res.json();
    if (data.success) {
      currentUser = { name };
      sucEl.textContent = '✅ Account created! Redirecting...';
      sucEl.style.display = 'block';
      setTimeout(() => { updateNavUser(); showPage('products'); }, 1200);
    } else { errEl.textContent = data.message; errEl.style.display = 'block'; }
  } catch (e) { errEl.textContent = 'Connection error.'; errEl.style.display = 'block'; }
}

async function login() {
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  const errEl = document.getElementById('loginError');
  errEl.style.display = 'none';
  if (!email || !password) { errEl.textContent = 'Please fill all fields!'; errEl.style.display = 'block'; return; }
  try {
    const res = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ email, password }) });
    const data = await res.json();
    if (data.success) { currentUser = data.user; updateNavUser(); showToast('Welcome back, ' + currentUser.name + '!', 'success'); showPage('products'); }
    else { errEl.textContent = data.message; errEl.style.display = 'block'; }
  } catch (e) { errEl.textContent = 'Connection error.'; errEl.style.display = 'block'; }
}

async function logout() {
  await fetch('/api/logout', { method: 'POST', credentials: 'include' });
  currentUser = null; updateNavUser();
  showToast('Logged out!', 'info'); showPage('products');
}

const ICONS = { 'Mobile':'📱','Laptop':'💻','Audio':'🎧','Wearable':'⌚','Gaming':'🎮','Tablet':'📟','default':'🛍️' };
function getIcon(cat) { return ICONS[cat] || ICONS['default']; }

async function loadProducts(category = '', search = '') {
  const grid = document.getElementById('productsGrid');
  grid.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Loading...</div>';
  let url = '/api/products?';
  if (category) url += `category=${encodeURIComponent(category)}&`;
  if (search) url += `search=${encodeURIComponent(search)}`;
  try {
    const res = await fetch(url);
    const data = await res.json();
    allProducts = data.products || [];
    renderProducts(allProducts);
  } catch (e) { grid.innerHTML = '<div class="loading">❌ Could not load products.</div>'; }
}

function renderProducts(products) {
  const grid = document.getElementById('productsGrid');
  if (!products.length) { grid.innerHTML = '<div class="loading">No products found.</div>'; return; }
  grid.innerHTML = products.map((p, i) => `
    <div class="product-card" style="animation-delay:${i * 0.08}s" onclick="showDetail(${p.id})">
      <div class="product-img">
        <span class="product-emoji-icon">${getIcon(p.category)}</span>
        ${i < 3 ? '<span class="hot-badge">HOT</span>' : ''}
      </div>
      <div class="product-info">
        <div class="product-category">${p.category}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-stars">★★★★★</div>
        <div class="product-price">$${parseFloat(p.price).toFixed(2)}</div>
        <div class="product-stock ${p.stock < 5 ? 'low' : ''}">${p.stock > 0 ? '✅ In Stock (' + p.stock + ')' : '❌ Out of Stock'}</div>
        <button class="add-cart-btn" onclick="event.stopPropagation(); addToCart(${p.id})">
          <i class="fas fa-cart-plus"></i> Add to Cart
        </button>
      </div>
    </div>
  `).join('');
}

async function loadCategories() {
  try {
    const res = await fetch('/api/categories');
    const data = await res.json();
    const container = document.getElementById('categoryFilters');
    data.categories.forEach(cat => {
      const btn = document.createElement('button');
      btn.className = 'cat-btn';
      btn.textContent = cat;
      btn.onclick = () => filterCategory(cat, btn);
      container.appendChild(btn);
    });
  } catch (e) {}
}

function filterCategory(cat, btn) {
  document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  loadProducts(cat);
}

function searchProducts() {
  const q = document.getElementById('searchInput').value;
  showPage('products');
  loadProducts('', q);
}

async function showDetail(id) {
  showPage('detail'); detailQty = 1;
  try {
    const res = await fetch(`/api/products/${id}`);
    const data = await res.json();
    const p = data.product;
    document.getElementById('productDetail').innerHTML = `
      <div class="detail-img"><span class="detail-emoji">${getIcon(p.category)}</span></div>
      <div class="detail-info">
        <div class="product-category">${p.category}</div>
        <h1>${p.name}</h1>
        <div class="detail-price">$${parseFloat(p.price).toFixed(2)}</div>
        <p class="detail-desc">${p.description || 'Premium quality product.'}</p>
        <div class="product-stock ${p.stock < 5 ? 'low' : ''}">${p.stock > 0 ? '✅ In Stock — ' + p.stock + ' available' : '❌ Out of Stock'}</div>
        <div class="qty-control">
          <span class="qty-label">Quantity:</span>
          <button class="qty-btn" onclick="changeQty(-1)">−</button>
          <span id="detailQty">1</span>
          <button class="qty-btn" onclick="changeQty(1, ${p.stock})">+</button>
        </div>
        <button class="btn-primary" ${p.stock === 0 ? 'disabled' : ''} onclick="addToCart(${p.id}, detailQty)" style="margin-right:12px">
          <i class="fas fa-cart-plus"></i> Add to Cart
        </button>
        <button class="btn-secondary" onclick="showPage('products')">← Back</button>
      </div>`;
  } catch (e) {}
}

function changeQty(delta, max = 99) {
  detailQty = Math.max(1, Math.min(max, detailQty + delta));
  document.getElementById('detailQty').textContent = detailQty;
}

function addToCart(productId, qty = 1) {
  const product = allProducts.find(p => p.id === productId);
  if (!product) {
    fetch(`/api/products/${productId}`).then(r => r.json()).then(d => { if (d.success) _addItem(d.product, qty); });
    return;
  }
  _addItem(product, qty);
}

function _addItem(product, qty) {
  const existing = cart.find(c => c.id === product.id);
  if (existing) existing.quantity += qty;
  else cart.push({ id: product.id, name: product.name, price: parseFloat(product.price), category: product.category, quantity: qty });
  saveCart();
  showToast(`"${product.name}" added! 🛒`, 'success');
}

function saveCart() { localStorage.setItem('cart', JSON.stringify(cart)); updateCartBadge(); }
function updateCartBadge() { document.getElementById('cartBadge').textContent = cart.reduce((s, i) => s + i.quantity, 0); }
function removeFromCart(index) { cart.splice(index, 1); saveCart(); renderCart(); }
function updateQty(index, delta) { cart[index].quantity = Math.max(1, cart[index].quantity + delta); saveCart(); renderCart(); }

function renderCart() {
  const el = document.getElementById('cartContent');
  if (!cart.length) { el.innerHTML = `<div class="cart-empty"><i class="fas fa-shopping-cart"></i><h3>Cart is empty</h3><p>Browse products and add something!</p><br><button class="btn-primary" onclick="showPage('products')">Shop Now</button></div>`; return; }
  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  el.innerHTML = `<div class="cart-table">${cart.map((item, i) => `
    <div class="cart-item">
      <div class="cart-item-icon">${getIcon(item.category)}</div>
      <div><div class="cart-item-name">${item.name}</div><div class="cart-item-price">$${item.price.toFixed(2)} each</div></div>
      <div style="display:flex;align-items:center;gap:10px">
        <button class="qty-btn" onclick="updateQty(${i},-1)">−</button>
        <strong>${item.quantity}</strong>
        <button class="qty-btn" onclick="updateQty(${i},1)">+</button>
      </div>
      <div class="cart-item-subtotal">$${(item.price * item.quantity).toFixed(2)}</div>
      <button class="remove-btn" onclick="removeFromCart(${i})"><i class="fas fa-trash"></i></button>
    </div>`).join('')}
    <div class="cart-footer">
      <div><div style="color:var(--text-dim);margin-bottom:4px">${cart.length} item(s)</div><div class="cart-total">Total: <span>$${total.toFixed(2)}</span></div></div>
      <div class="cart-actions">
        <button class="btn-secondary" onclick="cart=[];saveCart();renderCart()">Clear</button>
        <button class="btn-primary" onclick="goCheckout()"><i class="fas fa-credit-card"></i> Checkout</button>
      </div>
    </div>
  </div>`;
}

function goCheckout() {
  if (!currentUser) { showToast('Please login first!', 'error'); showPage('login'); return; }
  showPage('checkout');
}

function renderCheckoutSummary() {
  const el = document.getElementById('checkoutSummary');
  const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  el.innerHTML = `<h3>Order Summary</h3>${cart.map(i => `<div class="summary-item"><span>${i.name} × ${i.quantity}</span><span>$${(i.price * i.quantity).toFixed(2)}</span></div>`).join('')}<div class="summary-total"><span>Total</span><span>$${total.toFixed(2)}</span></div>`;
}

async function placeOrder() {
  const name = document.getElementById('chkName').value.trim();
  const street = document.getElementById('chkStreet').value.trim();
  const city = document.getElementById('chkCity').value.trim();
  const phone = document.getElementById('chkPhone').value.trim();
  const payment = document.getElementById('chkPayment').value;
  if (!name || !street || !city || !phone) { showToast('Fill all delivery details!', 'error'); return; }
  const address = `${name}, ${street}, ${city} | Phone: ${phone} | Payment: ${payment}`;
  try {
    const res = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ items: cart, address }) });
    const data = await res.json();
    if (data.success) { document.getElementById('successOrderId').textContent = `Order ID: #${data.orderId}`; cart = []; saveCart(); showPage('success'); }
    else showToast(data.message, 'error');
  } catch (e) { showToast('Order failed.', 'error'); }
}

async function loadOrders() {
  const el = document.getElementById('ordersContent');
  el.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Loading...</div>';
  if (!currentUser) { el.innerHTML = `<div class="cart-empty"><i class="fas fa-box"></i><h3>Please login</h3><button class="btn-primary" onclick="showPage('login')" style="margin-top:16px">Login</button></div>`; return; }
  try {
    const res = await fetch('/api/orders', { credentials: 'include' });
    const data = await res.json();
    if (!data.orders || !data.orders.length) { el.innerHTML = `<div class="cart-empty"><i class="fas fa-box-open"></i><h3>No orders yet</h3><button class="btn-primary" onclick="showPage('products')" style="margin-top:16px">Shop Now</button></div>`; return; }
    el.innerHTML = data.orders.map(o => `
      <div class="order-card">
        <div class="order-header"><div class="order-id">Order #${o.id}</div><span class="status-badge status-${o.status}">${o.status}</span></div>
        <div class="order-products">📦 ${o.products}</div>
        <div class="order-total">$${parseFloat(o.total_amount).toFixed(2)}</div>
        <div class="order-date">📅 ${new Date(o.created_at).toLocaleDateString()}</div>
      </div>`).join('');
  } catch (e) { el.innerHTML = '<div class="loading">❌ Could not load orders.</div>'; }
}