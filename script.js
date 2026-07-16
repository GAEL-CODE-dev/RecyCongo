/* ===== API ===== */
const API = 'http://localhost:5000/api';

let token = localStorage.getItem('rc_token') || null;

async function api(endpoint, options = {}) {
  const config = {
    headers: { 'Content-Type': 'application/json' },
    ...options
  };
  if (token) config.headers['Authorization'] = 'Bearer ' + token;
  if (options.body && typeof options.body === 'object') {
    config.body = JSON.stringify(options.body);
  }
  const res = await fetch(API + endpoint, config);
  const data = await res.json();
  if (!data.success) throw new Error(data.message || 'Erreur serveur');
  return data;
}

/* ===== CONSTANTS ===== */
const FCFA = 'FCFA';

function formatFCFA(amount) {
  return Number(amount).toLocaleString('fr-FR') + ' ' + FCFA;
}

/* ===== STATE ===== */
let currentUser = null;
let collectes = [];
let products = [];
let collecteChart = null;

/* ===== NAVIGATION ===== */
function navigate(section) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.getElementById('section-' + section).classList.add('active');
  document.querySelectorAll('[data-nav]').forEach(a => {
    a.classList.remove('active');
    a.removeAttribute('aria-current');
  });
  const link = document.querySelector(`[data-nav="${section}"]`);
  if (link) {
    link.classList.add('active');
    link.setAttribute('aria-current', 'page');
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (section === 'collecte') {
    chargerCollectes();
  }
  if (section === 'marketplace') {
    chargerProduits();
  }
  if (section === 'home') {
    chargerStats();
    chargerMeteo();
  }
}

/* ===== AUTH ===== */
async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value.trim();
  if (!email || !password) return showToast('Remplissez tous les champs', false);

  try {
    const res = await api('/auth/login', {
      method: 'POST',
      body: { email, password }
    });
    token = res.data.token;
    localStorage.setItem('rc_token', token);
    currentUser = res.data.user;
    updateAuthUI();
    closeAuthModal();
    showToast('Connecte en tant que ' + currentUser.fullname, true);
  } catch (err) {
    showToast(err.message, false);
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const fullname = document.getElementById('regNom').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value.trim();
  const phone = document.getElementById('regTelephone').value.trim();
  if (!fullname || !email || !password) return showToast('Nom, email et mot de passe requis', false);

  try {
    const res = await api('/auth/register', {
      method: 'POST',
      body: { fullname, email, phone, password }
    });
    token = res.data.token;
    localStorage.setItem('rc_token', token);
    currentUser = res.data.user;
    updateAuthUI();
    closeAuthModal();
    showToast('Compte cree avec succes !', true);
  } catch (err) {
    showToast(err.message, false);
  }
}

function logout() {
  token = null;
  currentUser = null;
  localStorage.removeItem('rc_token');
  updateAuthUI();
  showToast('Deconnecte', true);
}

function openAuthModal() {
  if (currentUser) { logout(); return; }
  document.getElementById('authModal').classList.add('open');
  document.getElementById('loginEmail').focus();
}

function closeAuthModal() {
  document.getElementById('authModal').classList.remove('open');
}

function showRegister() {
  document.getElementById('authLogin').style.display = 'none';
  document.getElementById('authRegister').style.display = 'block';
}

function showLogin() {
  document.getElementById('authLogin').style.display = 'block';
  document.getElementById('authRegister').style.display = 'none';
}

function updateAuthUI() {
  const section = document.getElementById('authSection');
  if (currentUser) {
    const initial = currentUser.fullname.charAt(0).toUpperCase();
    section.innerHTML =
      '<div class="user-menu">' +
        '<div class="user-avatar">' + esc(initial) + '</div>' +
        '<span style="font-size:.85rem;font-weight:600;color:var(--gray-700)">' + esc(currentUser.fullname) + '</span>' +
        '<button class="logout-btn" onclick="logout()">Deconnexion</button>' +
      '</div>';
  } else {
    section.innerHTML = '<a href="#" class="auth-btn" onclick="openAuthModal()">Connexion</a>';
  }
}

/* ===== TOAST ===== */
function showToast(message, success = true) {
  const toast = document.getElementById('toast');
  toast.className = 'toast ' + (success ? 'success' : 'error');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 3000);
}

/* ===== HOME ===== */
async function chargerStats() {
  try {
    const res = await api('/dashboard/stats');
    const s = res.data;
    document.getElementById('stat-kg').textContent = Number(s.total_kg_recycled).toLocaleString('fr-FR');
    document.getElementById('stat-co2').textContent = Number(s.co2_saved).toLocaleString('fr-FR');
    document.getElementById('stat-jobs').textContent = s.jobs_created;
    document.getElementById('stat-collectes').textContent = s.total_collections;
  } catch {
    document.getElementById('stat-kg').textContent = '—';
    document.getElementById('stat-co2').textContent = '—';
    document.getElementById('stat-jobs').textContent = '—';
    document.getElementById('stat-collectes').textContent = '—';
  }
}

function animateStats() {
  chargerStats();
}

function chargerMeteo() {
  const el = document.getElementById('meteo');
  const timeEl = document.getElementById('meteo-time');
  if (!el) return;

  fetch('https://api.open-meteo.com/v1/forecast?latitude=-4.27&longitude=15.28&current_weather=true')
    .then(r => r.json())
    .then(data => {
      const w = data.current_weather;
      if (!w) { el.textContent = 'Meteo indisponible.'; return; }
      el.innerHTML = '<strong>' + w.temperature + ' &deg;C</strong> &nbsp;|&nbsp; Vent ' + w.windspeed + ' km/h';
      timeEl.textContent = 'Mise a jour : ' + new Date(w.time).toLocaleTimeString('fr-FR');
    })
    .catch(() => { el.textContent = 'Impossible de charger la meteo'; });
}

/* ===== COLLECTES ===== */
async function chargerCollectes() {
  try {
    const res = await api('/collections');
    collectes = res.data;
    afficherCollectes();
  } catch {
    collectes = [];
    afficherCollectes();
    showToast('Erreur chargement collectes', false);
  }
}

async function handleCollecteSubmit(e) {
  e.preventDefault();
  if (!currentUser) return showToast('Connectez-vous pour creer une collecte', false);

  const nom = document.getElementById('nom').value.trim();
  const quartier = document.getElementById('quartier').value.trim();
  const waste_type = document.getElementById('typeDechet').value;
  const quantity = parseFloat(document.getElementById('quantite').value);
  const address = document.getElementById('adresse').value.trim();
  const pickup_date = document.getElementById('dateCollecte').value;
  const latitude = document.getElementById('latitude').value;
  const longitude = document.getElementById('longitude').value;
  const notes = document.getElementById('notes').value.trim();

  if (!nom || !quartier || !waste_type || isNaN(quantity) || quantity <= 0) {
    return showToast('Remplissez tous les champs obligatoires', false);
  }

  try {
    await api('/collections', {
      method: 'POST',
      body: { waste_type, quantity, address: address || quartier, latitude: latitude || null, longitude: longitude || null, pickup_date: pickup_date || null }
    });
    e.target.reset();
    await chargerCollectes();
    showToast('Collecte enregistree !', true);
  } catch (err) {
    showToast(err.message, false);
  }
}

function afficherCollectes() {
  const tbody = document.getElementById('collecteTable');
  if (!tbody) return;
  tbody.innerHTML = '';

  if (collectes.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:32px;color:var(--gray-500)">Aucune collecte.</td></tr>';
    mettreAJourGraphique();
    return;
  }

  collectes.forEach((c) => {
    const d = c.pickup_date ? new Date(c.pickup_date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
    tbody.innerHTML +=
      '<tr>' +
        '<td>' + esc(c.user_name || '—') + '</td>' +
        '<td>' + esc(c.address || '—') + '</td>' +
        '<td><span class="badge-type badge-' + esc(c.waste_type) + '">' + esc(c.waste_type) + '</span></td>' +
        '<td>' + c.quantity + '</td>' +
        '<td>' + d + '</td>' +
        '<td>' +
          '<button class="btn-icon btn-icon-danger" onclick="supprimerCollecte(' + c.id + ')" aria-label="Supprimer">&times;</button>' +
        '</td>' +
      '</tr>';
  });
  mettreAJourGraphique();
}

async function supprimerCollecte(id) {
  if (!confirm('Supprimer cette collecte ?')) return;
  try {
    await api('/collections/' + id, { method: 'DELETE' });
    await chargerCollectes();
    showToast('Collecte supprimee', true);
  } catch (err) {
    showToast(err.message, false);
  }
}

function mettreAJourGraphique() {
  const ctx = document.getElementById('collecteChart');
  if (!ctx || typeof Chart === 'undefined') return;

  const counts = {};
  collectes.forEach(c => { counts[c.waste_type] = (counts[c.waste_type] || 0) + 1; });
  const labels = Object.keys(counts);
  const data = Object.values(counts);

  if (collecteChart) collecteChart.destroy();

  if (labels.length === 0) {
    collecteChart = new Chart(ctx, {
      type: 'bar',
      data: { labels: ['Aucune donnee'], datasets: [{ label: 'Collectes', data: [0], backgroundColor: '#e5e7eb' }] },
      options: { responsive: true, plugins: { legend: { display: false } } }
    });
    return;
  }

  collecteChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Nombre de collectes',
        data,
        backgroundColor: ['#0d6b3e', '#059669', '#10b981', '#34d399', '#6ee7b7', '#a7f3d0']
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
    }
  });
}

/* ===== EXPORTS ===== */
function exportPDF() {
  if (typeof window.jspdf === 'undefined' || !window.jspdf.jsPDF) return showToast('Bibliotheque PDF non chargee', false);
  if (collectes.length === 0) return showToast('Aucune collecte a exporter', false);

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.setFontSize(18);
  doc.text('RecyCongo - Collectes', 14, 20);
  doc.setFontSize(10);
  doc.text('Genere le ' + new Date().toLocaleDateString('fr-FR'), 14, 28);
  doc.autoTable({
    startY: 35,
    head: [['Nom', 'Adresse', 'Type', 'Poids']],
    body: collectes.map(c => [c.user_name || '—', c.address || '—', c.waste_type, String(c.quantity) + ' kg'])
  });
  doc.save('recycongo-collectes.pdf');
  showToast('PDF exporte', true);
}

function exportExcel() {
  if (typeof XLSX === 'undefined') return showToast('Bibliotheque XLSX non chargee', false);
  if (collectes.length === 0) return showToast('Aucune collecte a exporter', false);

  const ws = XLSX.utils.json_to_sheet(collectes.map(c => ({
    Nom: c.user_name || '—',
    Adresse: c.address || '—',
    Type: c.waste_type,
    'Poids (kg)': c.quantity
  })));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Collectes');
  XLSX.writeFile(wb, 'recycongo-collectes.xlsx');
  showToast('Excel exporte', true);
}

/* ===== MARKETPLACE ===== */
async function chargerProduits() {
  try {
    const res = await api('/products');
    products = res.data;
    renderProducts();
  } catch {
    products = [];
    renderProducts();
  }
}

function openAddProductModal() {
  if (!currentUser) return showToast('Connectez-vous pour ajouter un produit', false);
  document.getElementById('productModal').classList.add('open');
}

function closeAddProductModal() {
  document.getElementById('productModal').classList.remove('open');
  document.getElementById('productTitre').value = '';
  document.getElementById('productDescription').value = '';
  document.getElementById('productPrix').value = '';
  document.getElementById('productQuantite').value = '1';
}

async function handleAddProduct(e) {
  e.preventDefault();
  const name = document.getElementById('productTitre').value.trim();
  const description = document.getElementById('productDescription').value.trim();
  const category = document.getElementById('productCategorie').value;
  const price = parseFloat(document.getElementById('productPrix').value);
  const quantity = parseInt(document.getElementById('productQuantite').value) || 1;

  if (!name || !category || isNaN(price) || price <= 0) return showToast('Remplissez tous les champs', false);

  try {
    await api('/products', {
      method: 'POST',
      body: { name, description, category, price, quantity }
    });
    closeAddProductModal();
    await chargerProduits();
    showToast('Produit ajoute !', true);
  } catch (err) {
    showToast(err.message, false);
  }
}

function renderProducts() {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;

  const catFilter = document.getElementById('categorieFilter').value;
  const search = document.getElementById('searchInput').value.trim().toLowerCase();

  const filtered = products.filter(p => {
    const matchCat = catFilter ? p.category === catFilter : true;
    const matchSearch = search ? [p.name, p.description, p.category].some(v => (v || '').toLowerCase().includes(search)) : true;
    return matchCat && matchSearch;
  });

  grid.innerHTML = '';
  if (filtered.length === 0) {
    grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><p>Aucun produit trouve</p></div>';
    return;
  }

  filtered.forEach(p => {
    grid.innerHTML +=
      '<article class="product-card fade-in">' +
        '<div class="product-cat-badge" style="background:' + getCatColor(p.category) + '">' + esc(p.category) + '</div>' +
        '<h3>' + esc(p.name) + '</h3>' +
        '<p>' + esc(p.description || 'Aucune description') + '</p>' +
        '<div class="product-meta">' +
          '<span class="product-price">' + formatFCFA(p.price) + '</span>' +
          '<span class="product-qty">Qte: ' + p.quantity + '</span>' +
        '</div>' +
        '<div class="product-vendeur">' + (p.user_name ? 'Vendu par ' + esc(p.user_name) : '') + '</div>' +
        '<button class="btn btn-sm btn-primary" style="width:100%;margin-top:12px" onclick="contacterVendeur(\'' + p.name.replace(/'/g, "\\'") + '\')">Contacter le vendeur</button>' +
      '</article>';
  });
}

function getCatColor(cat) {
  const colors = { plastique:'#f59e0b', papier:'#d97706', metal:'#6b7280', verre:'#3b82f6', organique:'#059669', electronique:'#dc2626' };
  return colors[cat] || '#0d6b3e';
}

function contacterVendeur(produit) {
  navigate('contact');
  document.getElementById('contactSujet').value = 'marketplace';
  document.getElementById('contactMessage').value = 'Bonjour, je suis interesse par "' + produit + '".';
  showToast('Message pre-rempli pour "' + produit + '"', true);
}

/* ===== CONTACT ===== */
async function handleContactSubmit(e) {
  e.preventDefault();
  const nom = document.getElementById('contactNom').value.trim();
  const email = document.getElementById('contactEmail').value.trim();
  const sujet = document.getElementById('contactSujet').value;
  const message = document.getElementById('contactMessage').value.trim();

  if (!nom || !email || !message) return showToast('Remplissez tous les champs', false);

  try {
    await api('/contact', {
      method: 'POST',
      body: { nom, email, sujet, message }
    });
    e.target.reset();
    showToast('Message envoye ! Nous vous repondrons bientot.', true);
  } catch (err) {
    showToast(err.message, false);
  }
}

/* ===== UTILS ===== */
function esc(str) {
  return String(str).replace(/[&<>"']/g, function(m) {
    return ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[m];
  });
}

/* ===== MOBILE MENU ===== */
function toggleMobileMenu() {
  const btn = document.getElementById('burgerBtn');
  const nav = document.getElementById('navMenu');
  const expanded = btn.getAttribute('aria-expanded') === 'true';
  btn.classList.toggle('active');
  nav.classList.toggle('open');
  btn.setAttribute('aria-expanded', !expanded);
  document.body.classList.toggle('no-scroll');
}

function closeMobileMenu() {
  const btn = document.getElementById('burgerBtn');
  const nav = document.getElementById('navMenu');
  btn.classList.remove('active');
  nav.classList.remove('open');
  btn.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('no-scroll');
}

/* ===== INIT ===== */
document.addEventListener('DOMContentLoaded', async () => {
  if (token) {
    try {
      const res = await api('/auth/profile');
      currentUser = res.data.user;
    } catch {
      token = null;
      localStorage.removeItem('rc_token');
    }
  }
  updateAuthUI();

  const hash = window.location.hash.replace('#', '');
  if (hash && ['home', 'collecte', 'marketplace', 'contact'].includes(hash)) {
    navigate(hash);
  }

  chargerMeteo();
  chargerStats();
  chargerCollectes();
  chargerProduits();

  document.querySelectorAll('.category-card').forEach(el => {
    el.addEventListener('click', () => {
      document.querySelectorAll('.category-card').forEach(c => c.classList.remove('selected'));
      el.classList.add('selected');
    });
  });

  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal-overlay')) {
      closeAuthModal();
      closeAddProductModal();
    }
  });
});
