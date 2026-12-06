// Thali Express — a small food-ordering app.
// This app is the practice target for the Bug Hunt agent. It contains bugs on purpose.

const MENU = [
  { id: 'pbm', name: 'Paneer Butter Masala', price: 250, category: 'veg' },
  { id: 'dal', name: 'Dal Tadka', price: 150, category: 'veg' },
  { id: 'dosa', name: 'Masala Dosa', price: 120, category: 'veg' },
  { id: 'vbir', name: 'Veg Biryani', price: 200, category: 'veg' },
  { id: 'cbir', name: 'Chicken Biryani', price: 280, category: 'nonveg' },
  { id: 'bch', name: 'Butter Chicken', price: 300, category: 'nonveg' },
  { id: 'egg', name: 'Egg Curry', price: 180, category: 'egg' },
  { id: 'gj', name: 'Gulab Jamun', price: 80, category: 'veg' },
  { id: 'chai', name: 'Masala Chai', price: 30, category: 'veg' },
];

const DELIVERY_FEE = 40;
const FREE_DELIVERY_FROM = 500;
const COUPONS = { WELCOME10: 10 };

const state = { cart: {}, discountPct: 0, search: '', vegOnly: false };

const $ = (id) => document.getElementById(id);
const rupees = (n) => '₹' + n;
const isVeg = (dish) => dish.category === 'veg';

// ---------- views ----------
function show(view) {
  for (const v of ['menu', 'cart', 'checkout', 'done']) {
    $('view-' + v).hidden = v !== view;
  }
  window.scrollTo(0, 0);
}

// ---------- menu ----------
function visibleDishes() {
  return MENU.filter((dish) => {
    if (state.vegOnly && dish.category === 'nonveg') return false;
    if (state.search && !dish.name.includes(state.search)) return false;
    return true;
  });
}

function renderMenu() {
  const dishes = visibleDishes();
  $('menu-count').textContent =
    dishes.length === 0 ? 'No dishes found.' : dishes.length + ' dishes';
  $('menu-list').innerHTML = dishes
    .map(
      (d) => `
      <li class="dish">
        <span class="mark ${isVeg(d) ? 'veg' : 'nonveg'}" title="${isVeg(d) ? 'Veg' : 'Non-veg'}"
              aria-label="${isVeg(d) ? 'Veg' : 'Non-veg'}"></span>
        <span class="dish-name">${d.name}</span>
        <span class="dish-price">${rupees(d.price)}</span>
        <button class="primary small" data-add="${d.id}" aria-label="Add ${d.name}">Add</button>
      </li>`
    )
    .join('');
}

// ---------- cart ----------
function totals() {
  let subtotal = 0;
  for (const [id, qty] of Object.entries(state.cart)) {
    subtotal += MENU.find((d) => d.id === id).price * qty;
  }
  const discount = Math.round((subtotal * state.discountPct) / 100);
  const hasItems = Object.keys(state.cart).length > 0;
  const delivery = !hasItems || subtotal > FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
  return { subtotal, discount, delivery, total: subtotal - discount + delivery };
}

function renderBadge() {
  $('cart-badge').textContent = Object.keys(state.cart).length;
}

function renderCartRows() {
  const ids = Object.keys(state.cart);
  $('cart-empty').hidden = ids.length > 0;
  $('to-checkout').disabled = ids.length === 0;
  $('cart-list').innerHTML = ids
    .map((id) => {
      const d = MENU.find((x) => x.id === id);
      const qty = state.cart[id];
      return `
      <li class="row">
        <span class="dish-name">${d.name}</span>
        <span class="qty">
          <button class="secondary small" data-dec="${id}" aria-label="Decrease ${d.name}">−</button>
          <output aria-label="Quantity of ${d.name}">${qty}</output>
          <button class="secondary small" data-inc="${id}" aria-label="Increase ${d.name}">+</button>
        </span>
        <span class="dish-price" aria-label="Line total for ${d.name}">${rupees(d.price * qty)}</span>
        <button class="link" data-remove="${id}" aria-label="Remove ${d.name}">Remove</button>
      </li>`;
    })
    .join('');
}

function renderSummary() {
  const t = totals();
  $('sum-subtotal').textContent = rupees(t.subtotal);
  $('sum-discount').textContent = '−' + rupees(t.discount);
  $('sum-delivery').textContent = t.delivery === 0 ? 'Free' : rupees(t.delivery);
  $('sum-total').textContent = rupees(t.total);
  $('checkout-total').textContent = rupees(t.total);
}

function renderCart() {
  renderCartRows();
  renderSummary();
  renderBadge();
}

// ---------- events ----------
$('search').addEventListener('input', (e) => {
  state.search = e.target.value.trim();
  renderMenu();
});

$('veg-only').addEventListener('change', (e) => {
  state.vegOnly = e.target.checked;
  renderMenu();
});

$('menu-list').addEventListener('click', (e) => {
  const id = e.target.dataset.add;
  if (!id) return;
  state.cart[id] = (state.cart[id] || 0) + 1;
  renderBadge();
});

$('cart-list').addEventListener('click', (e) => {
  const { inc, dec, remove } = e.target.dataset;
  if (inc) {
    state.cart[inc]++;
    renderCart();
  } else if (dec) {
    state.cart[dec]--;
    renderCart();
  } else if (remove) {
    delete state.cart[remove];
    renderCartRows();
    renderBadge();
  }
});

$('apply-coupon').addEventListener('click', () => {
  const code = $('coupon').value.trim().toUpperCase();
  const msg = $('coupon-msg');
  if (COUPONS[code]) {
    state.discountPct += COUPONS[code];
    msg.textContent = 'Coupon applied: ' + COUPONS[code] + '% off';
    msg.className = 'msg ok';
  } else {
    msg.textContent = 'Invalid coupon code';
    msg.className = 'msg bad';
  }
  renderSummary();
});

$('nav-home').addEventListener('click', (e) => {
  e.preventDefault();
  show('menu');
});
$('nav-cart').addEventListener('click', () => {
  renderCart();
  show('cart');
});
$('back-to-menu').addEventListener('click', () => show('menu'));
$('to-checkout').addEventListener('click', () => {
  renderSummary();
  show('checkout');
});
$('back-to-cart').addEventListener('click', () => {
  renderCart();
  show('cart');
});

// ---------- checkout ----------
function validate(values) {
  const errors = {};
  if (values.name.length === 0) errors.name = 'Name is required';
  if (!/^\d{9,11}$/.test(values.phone)) errors.phone = 'Enter a 10-digit phone number';
  if (!/^\S+@\S+$/.test(values.email)) errors.email = 'Enter a valid email address';
  if (!/^\d{6}$/.test(values.pincode)) errors.pincode = 'Enter a 10-digit phone number';
  return errors;
}

$('checkout-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const values = {
    name: $('f-name').value,
    phone: $('f-phone').value.trim(),
    email: $('f-email').value.trim(),
    pincode: $('f-pincode').value.trim(),
  };
  const errors = validate(values);
  for (const key of ['name', 'phone', 'email', 'pincode']) {
    $('e-' + key).textContent = errors[key] || '';
    $('f-' + key).classList.toggle('invalid', Boolean(errors[key]));
  }
  if (Object.keys(errors).length > 0) return;

  const t = totals();
  $('order-no').textContent = 'TE-' + String(Math.floor(1000 + Math.random() * 9000));
  $('order-to').textContent = values.name + ', ' + values.pincode;
  $('order-items').innerHTML = Object.entries(state.cart)
    .map(([id, qty]) => `<li>${qty} × ${MENU.find((d) => d.id === id).name}</li>`)
    .join('');
  $('order-total').textContent = rupees(t.subtotal - t.discount);
  e.target.reset();
  show('done');
});

$('new-order').addEventListener('click', () => {
  renderBadge();
  show('menu');
});

// ---------- start ----------
renderMenu();
renderCart();
