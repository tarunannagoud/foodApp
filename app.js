const icons = {
  pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
  user: '<circle cx="12" cy="8" r="3.5"/><path d="M4 21c0-8 16-8 16 0"/>',
  bag: '<path d="M5 7h14l1 14H4L5 7Zm4 1V6a3 3 0 1 1 6 0v2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  menu: '<path d="M5 3v6m3-6v6M2 3v6q3 4 6 0M5 12v9m13 0V3q-5 4-5 11h5"/>',
  check: '<path d="m5 12 4 4L19 6"/>'
};
const icon = name => '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';
document.querySelectorAll('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon));
const main = document.querySelector('main');
const modal = document.querySelector('dialog');
const money = value => '₹' + value.toLocaleString('en-IN');
const findRestaurant = id => restaurants.find(r => r.id === id);
const byId = id => document.getElementById(id);
const storageKey = 'tiffin-club-v1';
const fresh = () => ({ signedIn: false, cart: null, receipt: null });
function readSession() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved?.signedIn !== true) return fresh();
    const r = findRestaurant(saved.cart?.restaurant);
    const lines = Object.entries(saved.cart?.items || {}).filter(([i, q]) => r?.dishes[i] && Number.isSafeInteger(q) && q > 0 && q <= 99);
    const receipt = saved.receipt;
    return { signedIn: true, cart: lines.length ? { restaurant: r.id, items: Object.fromEntries(lines) } : null,
      receipt: receipt && findRestaurant(receipt.restaurant) && Number.isSafeInteger(receipt.total) && /^[A-Z0-9]{6}$/.test(receipt.number) ? receipt : null };
  } catch { return fresh(); }
}
let state = readSession();
let cuisine = 'All';
let query = '';
let pending = null;
let noticeTimer;
function count() { return Object.values(state.cart?.items || {}).reduce((a,b) => a + b, 0); }
function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { /* The current tab still keeps the session. */ }
  header();
}
function header() {
  byId('cart-count').textContent = count();
  byId('account').querySelector('span').textContent = state.signedIn ? 'Log out' : 'Log in';
}
function announce(message) {
  const el = byId('notice');
  el.textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => el.textContent = '', 2500);
}
function photo(r, cls = '') {
  return '<img class="food-photo ' + cls + '" src="assets/' + r.id + '.jpg" alt="' + r.dishes[0][0] + '">';
}
function showDialog(title, body, action, label, cancel = 'Cancel') {
  modal.innerHTML = '<h2 id="dialog-title">' + title + '</h2><p>' + body + '</p><div class="dialog-actions"><button class="secondary" data-act="close">' + cancel + '</button><button class="primary" data-act="' + action + '">' + label + '</button></div>';
  modal.showModal();
}
function login() {
  showDialog('Log in to Tiffin Club', pending ? 'Use the demo customer account to add this dish to your cart.' : 'Explore the ordering flow with the demo customer account.', 'signin', 'Use demo account');
}
function add(id, i) {
  const r = findRestaurant(id);
  if (!r?.dishes[i]) return;
  pending = { id, i };
  if (!state.signedIn) return login();
  if (state.cart && state.cart.restaurant !== id) {
    const old = findRestaurant(state.cart.restaurant);
    return showDialog('Start a new cart?', 'Your cart has items from ' + old.name + '. To order from ' + r.name + ', replace those items with ' + r.dishes[i][0] + '.', 'replace', 'Replace cart', 'Keep my cart');
  }
  state.cart ??= { restaurant: id, items: {} };
  const qty = state.cart.items[i] || 0;
  pending = null;
  if (qty >= 99) return announce('Maximum 99 portions per dish.');
  state.cart.items[i] = qty + 1;
  save();
  render();
  announce(r.dishes[i][0] + ' added to cart');
}
function quantity(r, i, qty) {
  return '<div class="stepper"><button data-act="minus" data-id="' + r.id + '" data-item="' + i + '" aria-label="Remove one ' + r.dishes[i][0] + '">−</button><b>' + qty + '</b><button data-act="add" data-id="' + r.id + '" data-item="' + i + '" aria-label="Add one ' + r.dishes[i][0] + '">+</button></div>';
}
function card(r) {
  return '<a class="card" href="#/menu/' + r.id + '"><div class="card-image">' + photo(r) + '<span class="time">' + icon('clock') + r.time + ' min</span></div><div class="card-info"><div class="card-title"><h3>' + r.name + '</h3><span class="rating">★ ' + r.rating + '</span></div><p>' + r.detail + '</p></div></a>';
}
function results() {
  const needle = query.trim().toLowerCase();
  const matches = restaurants.filter(r => (cuisine === 'All' || r.cuisine === cuisine) && [r.name,r.detail,r.cuisine,...r.dishes.map(d => d[0])].join(' ').toLowerCase().includes(needle));
  byId('results').innerHTML = matches.length ? matches.map(card).join('') : '<div class="empty"><h3>No restaurants found</h3><button class="secondary" data-act="reset">Clear filters</button></div>';
  byId('result-count').textContent = matches.length + (matches.length === 1 ? ' restaurant' : ' restaurants');
}
function home() {
  const r = restaurants[0];
  main.innerHTML = '<section class="hero"><div class="hero-copy"><span class="eyebrow"><span class="sun">✺</span> TODAY’S SPECIAL</span><h1>Chicken Dum<br><em>Biryani</em></h1><p>From Dum &amp; Dastarkhwan</p><a class="hero-btn" href="#/menu/dum">' + icon('menu') + ' Explore menu</a></div><div class="hero-photo">' + photo(r) + '<div class="seal"><b>₹289</b><span>/ SERVING</span></div></div></section><section class="discovery"><div class="section-top"><div><div class="eyebrow brick">BENGALURU</div><h2>Explore restaurants</h2></div><label class="search">' + icon('search') + '<input id="search" type="search" placeholder="Search restaurants or dishes" aria-label="Search restaurants or dishes"></label></div><div class="filterbar"><div class="chips">' + ['All',...restaurants.map(r => r.cuisine)].map(c => '<button data-act="filter" data-cuisine="' + c + '" aria-pressed="' + (c === cuisine) + '">' + c + '</button>').join('') + '</div><span id="result-count" aria-live="polite"></span></div><div class="grid" id="results"></div></section>';
  byId('search').value = query;
  results();
}
const back = '<a class="back" href="#/">‹ &nbsp; All restaurants</a>';
function menu(r) {
  main.innerHTML = back + '<section class="menu-hero"><div><span class="eyebrow">RESTAURANT MENU</span><h1>' + r.name + '</h1><p>' + r.detail + '</p><div class="meta">★ ' + r.rating + ' &nbsp; · &nbsp; ' + r.time + ' min</div></div>' + photo(r) + '</section><div class="menu-heading"><h2>On the menu</h2><a class="secondary" href="#/cart">View cart (' + count() + ')</a></div><div class="dish-list">' + r.dishes.map(([name,desc,price],i) => {
    const qty = state.cart?.restaurant === r.id && state.cart.items[i];
    return '<article class="dish"><div><h3>' + name + '</h3><p>' + desc + '</p><strong>' + money(price) + '</strong></div>' + (qty ? quantity(r,i,qty) : '<button class="add" data-act="add" data-id="' + r.id + '" data-item="' + i + '" aria-label="Add ' + name + '">+ Add</button>') + '</article>';
  }).join('') + '</div>';
}
function subtotal(r) {
  return Object.entries(state.cart.items).reduce((sum,[i,n]) => sum + r.dishes[i][2] * n, 0);
}
const delivery = 30;
function cart() {
  if (!state.cart) { main.innerHTML = back + '<section class="panel empty">' + icon('bag') + '<h1>Your cart is empty</h1><p>Pick a restaurant to find your first dish.</p><a class="primary" href="#/">Browse restaurants</a></section>'; return; }
  const r = findRestaurant(state.cart.restaurant);
  const sub = subtotal(r);
  main.innerHTML = back + '<h1>Your cart</h1><div class="checkout"><div class="panel"><h2>' + r.name + '</h2>' + Object.entries(state.cart.items).map(([i,n]) => '<div class="dish"><div><h3>' + r.dishes[i][0] + '</h3><p>' + money(r.dishes[i][2]) + ' each · ' + money(r.dishes[i][2] * n) + '</p></div>' + quantity(r,i,n) + '</div>').join('') + '<a class="text-link" href="#/menu/' + r.id + '">Add more dishes</a></div><section class="panel bill"><h2>Bill summary</h2><p>Item subtotal <b>' + money(sub) + '</b></p><p>Demo delivery fee <b>' + money(delivery) + '</b></p><p class="total">Total <b>' + money(sub + delivery) + '</b></p><small>Demo checkout. No payment is collected.</small><button class="primary" data-act="order">Place demo order</button></section></div>';
}
function confirmOrder() {
  const receipt = state.receipt;
  if (!receipt) return cart();
  main.innerHTML = '<section class="panel confirmation"><div class="success">' + icon('check') + '</div><span class="eyebrow brick">DEMO ORDER · ' + receipt.number + '</span><h1>Order confirmed!</h1><p>Your order from <b>' + findRestaurant(receipt.restaurant).name + '</b> is confirmed.</p><p>Demo total <strong>' + money(receipt.total) + '</strong></p><a href="#/" class="primary">Back to restaurants</a></section>';
}
function render() {
  const route = location.hash.slice(1);
  const r = route.startsWith('/menu/') && findRestaurant(route.slice(6));
  if (r) menu(r);
  else if (route === '/cart') cart();
  else if (route === '/confirmed') confirmOrder();
  else home();
  document.title = (main.querySelector('h1')?.textContent.replace('DumBiryani','Dum Biryani') || 'Restaurants') + ' · Tiffin Club';
}
document.addEventListener('input', e => {
  if (e.target.id === 'search') { query = e.target.value; results(); }
});
document.addEventListener('click', e => {
  if (e.target.closest('.skip')) {
    e.preventDefault();
    main.focus();
    return;
  }
  const button = e.target.closest('button');
  if (!button) return;
  const {act, id, item} = button.dataset;
  if (button.id === 'account') {
    pending = null;
    if (state.signedIn) showDialog('Log out?', 'This ends the demo session and clears your cart on this browser.', 'signout', 'Log out');
    else login();
  } else if (act === 'close') {
    pending = null; modal.close();
  } else if (act === 'signin' || act === 'replace') {
    modal.close();
    if (act === 'signin') state.signedIn = true;
    else state.cart = null;
    if (pending) add(pending.id, pending.i);
    else { save(); render(); announce('Logged in as demo customer'); }
  } else if (act === 'signout') {
    modal.close(); state = fresh(); save(); location.hash = '/'; render(); announce('Logged out');
  } else if (act === 'filter') {
    cuisine = button.dataset.cuisine;
    document.querySelectorAll('[data-cuisine]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    results();
  } else if (act === 'reset') {
    cuisine = 'All'; query = ''; home(); byId('search').focus();
  } else if (act === 'add') add(id, Number(item));
  else if (act === 'minus' && state.cart?.restaurant === id && state.cart.items[item]) {
    if (--state.cart.items[item] === 0) delete state.cart.items[item];
    if (!count()) state.cart = null;
    save(); render();
  } else if (act === 'order' && state.signedIn && state.cart) {
    const r = findRestaurant(state.cart.restaurant);
    state.receipt = { number: Math.random().toString(36).slice(2,8).toUpperCase().padEnd(6,'0'), restaurant: r.id, total: subtotal(r) + delivery };
    state.cart = null; save(); location.hash = '/confirmed';
  }
});
modal.addEventListener('cancel', () => pending = null);
window.addEventListener('hashchange', () => { if (modal.open) modal.close(); pending = null; render(); main.focus(); window.scrollTo(0,0); });
window.addEventListener('storage', e => {
  if (e.key === storageKey || e.key === null) { state = readSession(); pending = null; if (modal.open) modal.close(); header(); render(); }
});
header();
render();
