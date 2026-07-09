/* ===== STORAGE ===== */
const STORE = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem('rc_' + key);
      return v ? JSON.parse(v) : fallback;
    } catch { return fallback; }
  },
  set(key, value) {
    localStorage.setItem('rc_' + key, JSON.stringify(value));
  }
};

/* ===== CONSTANTS ===== */
const FCFA = 'FCFA';

function formatFCFA(amount) {
  return Number(amount).toLocaleString('fr-FR') + ' ' + FCFA;
}

/* ===== STATE ===== */
let currentUser = STORE.get('user', null);
let collectes = STORE.get('collectes', []);
let products = STORE.get('products', [
  { id: 1, titre: 'Bouteilles plastique recyclées', description: 'Lot de bouteilles PET recyclées', categorie: 'plastique', prix: 16500, quantite: 12, date: new Date().toISOString() },
  { id: 2, titre: 'Cartons pliés pour recyclage', description: 'Cartons collectés et triés', categorie: 'papier', prix: 12000, quantite: 8, date: new Date().toISOString() },
  { id: 3, titre: 'Briques de verre nettoyées', description: 'Verre prêt à la transformation', categorie: 'verre', prix: 26000, quantite: 5, date: new Date().toISOString() }
]);
let messages = STORE.get('messages', []);
let users = STORE.get('users', []);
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
    afficherCollectes();
  }
  if (section === 'marketplace') {
    renderProducts();
  }
}

/* ===== MOBILE MENU ===== */
function toggleMobileMenu() {
  const burgerBtn = document.getElementById('burgerBtn');
  const navMenu = document.getElementById('navMenu');
  burgerBtn.classList.toggle('active');
  navMenu.classList.toggle('open');
  burgerBtn.setAttribute('aria-expanded', burgerBtn.classList.contains('active') ? 'true' : 'false');
}

function closeMobileMenu() {
  const burgerBtn = document.getElementById('burgerBtn');
  const navMenu = document.getElementById('navMenu');
  burgerBtn.classList.remove('active');
  navMenu.classList.remove('open');
  burgerBtn.setAttribute('aria-expanded', 'false');
}

// Fermer le menu si on clique en dehors
document.addEventListener('click', (e) => {
  const burgerBtn = document.getElementById('burgerBtn');
  const navMenu = document.getElementById('navMenu');
  if (burgerBtn && navMenu && !burgerBtn.contains(e.target) && !navMenu.contains(e.target)) {
    closeMobileMenu();
  }
});

// Fermer le menu au redimensionnement si on passe au desktop
window.addEventListener('resize', () => {
  if (window.innerWidth > 768) {
    closeMobileMenu();
  }
});

/* ===== AUTH ===== */
function openAuthModal() {
  if (currentUser) {
    logout();
    return;
  }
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
    const initial = currentUser.nom.charAt(0).toUpperCase();
    section.innerHTML = `
      <div class="user-menu">
        <div class="user-avatar">${esc(initial)}</div>
        <span style="font-size:.85rem;font-weight:600;color:var(--gray-700)">${esc(currentUser.nom)}</span>
        <button class="logout-btn" onclick="logout()">D&eacute;connexion</button>
      </div>`;
  } else {
    section.innerHTML = '<a href="#" class="auth-btn" onclick="openAuthModal()">Connexion</a>';
  }
}

function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value.trim();
  if (!email || !password) return showToast('Remplissez tous les champs', false);

  const user = users.find(u => u.email === email);
  if (!user || user.password !== password) return showToast('Email ou mot de passe incorrect', false);

  currentUser = { id: user.id, nom: user.nom, email: user.email, role: user.role };
  STORE.set('user', currentUser);
  updateAuthUI();
  closeAuthModal();
  showToast('Connecte en tant que ' + currentUser.nom, true);
  document.getElementById('loginEmail').value = '';
  document.getElementById('loginPassword').value = '';
}

function handleRegister(e) {
  e.preventDefault();
  const nom = document.getElementById('regNom').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value.trim();
  const telephone = document.getElementById('regTelephone').value.trim();
  const quartier = document.getElementById('regQuartier').value.trim();
  if (!nom || !email || !password) return showToast('Nom, email et mot de passe requis', false);

  if (users.find(u => u.email === email)) return showToast('Cet email est deja utilise', false);

  const newUser = {
    id: users.length + 1,
    nom, email, password, telephone, quartier,
    role: 'particulier',
    date: new Date().toISOString()
  };
  users.push(newUser);
  STORE.set('users', users);

  currentUser = { id: newUser.id, nom, email, role: 'particulier' };
  STORE.set('user', currentUser);
  updateAuthUI();
  closeAuthModal();
  showToast('Compte cree avec succes !', true);
  document.getElementById('regNom').value = '';
  document.getElementById('regEmail').value = '';
  document.getElementById('regPassword').value = '';
  document.getElementById('regTelephone').value = '';
  document.getElementById('regQuartier').value = '';
}

function logout() {
  currentUser = null;
  STORE.set('user', null);
  updateAuthUI();
  showToast('Deconnecte', true);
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

/* ===== HOME STATS ===== */
function animateStats() {
  const targets = [
    { id: 'stat-kg', end: 12500 },
    { id: 'stat-co2', end: 8200 },
    { id: 'stat-jobs', end: 35 },
    { id: 'stat-collectes', end: 142 }
  ];
  targets.forEach(({ id, end }) => {
    const el = document.getElementById(id);
    if (!el) return;
    let count = 0;
    const step = Math.max(1, Math.floor(end / 80));
    const interval = setInterval(() => {
      count += step;
      if (count >= end) { count = end; clearInterval(interval); }
      el.textContent = count.toLocaleString();
    }, 20);
  });
}

/* ===== WEATHER ===== */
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
    .catch(() => { el.textContent = 'Impossible de charger la meteologie'; });
}

/* ===== COLLECTES ===== */
function handleCollecteSubmit(e) {
  e.preventDefault();
  const nom = document.getElementById('nom').value.trim();
  const quartier = document.getElementById('quartier').value.trim();
  const type = document.getElementById('typeDechet').value;
  const quantite = parseFloat(document.getElementById('quantite').value);
  const adresse = document.getElementById('adresse').value.trim();
  const dateCollecte = document.getElementById('dateCollecte').value;
  const latitude = document.getElementById('latitude').value;
  const longitude = document.getElementById('longitude').value;
  const notes = document.getElementById('notes').value.trim();

  if (!nom || !quartier || !type || isNaN(quantite) || quantite <= 0) {
    return showToast('Veuillez remplir tous les champs obligatoires', false);
  }

  collectes.unshift({
    id: Date.now(),
    nom, quartier, type, quantite, adresse, dateCollecte,
    latitude: latitude || null,
    longitude: longitude || null,
    notes,
    date: new Date().toISOString()
  });
  STORE.set('collectes', collectes);
  e.target.reset();
  afficherCollectes();
  showToast('Collecte enregistree avec succes !', true);
}

function afficherCollectes() {
  const tbody = document.getElementById('collecteTable');
  if (!tbody) return;
  tbody.innerHTML = '';

  if (collectes.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:32px;color:var(--gray-500)">Aucune collecte enregistree.</td></tr>';
    mettreAJourGraphique();
    return;
  }

  collectes.forEach((c, i) => {
    const d = c.dateCollecte ? new Date(c.dateCollecte).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
    const safeType = esc(c.type);
    tbody.innerHTML += `
      <tr>
        <td>${esc(c.nom)}</td>
        <td>${esc(c.quartier)}</td>
        <td><span class="badge-type badge-${safeType}">${safeType}</span></td>
        <td>${c.quantite}</td>
        <td>${d}</td>
        <td>
          <button class="btn-icon" onclick="modifierCollecte(${i})" aria-label="Modifier">&#9998;</button>
          <button class="btn-icon btn-icon-danger" onclick="supprimerCollecte(${i})" aria-label="Supprimer">&#10005;</button>
        </td>
      </tr>`;
  });
  mettreAJourGraphique();
}

function supprimerCollecte(index) {
  if (!confirm('Supprimer cette collecte ?')) return;
  collectes.splice(index, 1);
  STORE.set('collectes', collectes);
  afficherCollectes();
  showToast('Collecte supprimee', true);
}

function modifierCollecte(index) {
  const c = collectes[index];
  if (!c) return;
  document.getElementById('nom').value = c.nom;
  document.getElementById('quartier').value = c.quartier;
  document.getElementById('typeDechet').value = c.type;
  document.getElementById('quantite').value = c.quantite;
  document.getElementById('adresse').value = c.adresse || '';
  document.getElementById('dateCollecte').value = c.dateCollecte || '';
  document.getElementById('latitude').value = c.latitude || '';
  document.getElementById('longitude').value = c.longitude || '';
  document.getElementById('notes').value = c.notes || '';
  collectes.splice(index, 1);
  STORE.set('collectes', collectes);
  afficherCollectes();
  window.scrollTo({ top: document.getElementById('collecteForm').offsetTop - 100, behavior: 'smooth' });
}

function clearAllCollectes() {
  if (!confirm('Effacer toutes les collectes ?')) return;
  collectes = [];
  STORE.set('collectes', collectes);
  afficherCollectes();
  showToast('Toutes les collectes ont ete effacees', true);
}

function mettreAJourGraphique() {
  const ctx = document.getElementById('collecteChart');
  if (!ctx || typeof Chart === 'undefined') return;

  const counts = {};
  collectes.forEach(c => { counts[c.type] = (counts[c.type] || 0) + 1; });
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
    head: [['Nom', 'Quartier', 'Type', 'Poids']],
    body: collectes.map(c => [c.nom, c.quartier, c.type, String(c.quantite) + ' kg'])
  });
  doc.save('recycongo-collectes.pdf');
  showToast('PDF exporte', true);
}

function exportExcel() {
  if (typeof XLSX === 'undefined') return showToast('Bibliotheque XLSX non chargee', false);
  if (collectes.length === 0) return showToast('Aucune collecte a exporter', false);

  const ws = XLSX.utils.json_to_sheet(collectes.map(c => ({ Nom: c.nom, Quartier: c.quartier, Type: c.type, 'Poids (kg)': c.quantite, Date: c.dateCollecte || '—' })));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Collectes');
  XLSX.writeFile(wb, 'recycongo-collectes.xlsx');
  showToast('Excel exporte', true);
}

/* ===== MARKETPLACE ===== */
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

function handleAddProduct(e) {
  e.preventDefault();
  const titre = document.getElementById('productTitre').value.trim();
  const description = document.getElementById('productDescription').value.trim();
  const categorie = document.getElementById('productCategorie').value;
  const prix = parseFloat(document.getElementById('productPrix').value);
  const quantite = parseInt(document.getElementById('productQuantite').value) || 1;

  if (!titre || !categorie || isNaN(prix) || prix <= 0) return showToast('Remplissez tous les champs', false);

  products.unshift({
    id: Date.now(),
    titre, description, categorie, prix, quantite,
    vendeur: currentUser.nom,
    date: new Date().toISOString()
  });
  STORE.set('products', products);
  closeAddProductModal();
  renderProducts();
  showToast('Produit ajoute avec succes', true);
}

function renderProducts() {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;

  const catFilter = document.getElementById('categorieFilter').value;
  const search = document.getElementById('searchInput').value.trim().toLowerCase();

  const filtered = products.filter(p => {
    const matchCat = catFilter ? p.categorie === catFilter : true;
    const matchSearch = search ? [p.titre, p.description, p.categorie].some(v => (v || '').toLowerCase().includes(search)) : true;
    return matchCat && matchSearch;
  });

  grid.innerHTML = '';
  if (filtered.length === 0) {
    grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><p>Aucun produit trouve</p></div>';
    return;
  }

  filtered.forEach(p => {
    const safeTitre = esc(p.titre);
    grid.innerHTML += `
      <article class="product-card fade-in">
        <div class="product-cat-badge" style="background:${getCatColor(p.categorie)}">${esc(p.categorie)}</div>
        <h3>${safeTitre}</h3>
        <p>${esc(p.description || 'Aucune description')}</p>
        <div class="product-meta">
          <span class="product-price">${formatFCFA(p.prix)}</span>
          <span class="product-qty">Qt&eacute;: ${p.quantite}</span>
        </div>
        <div class="product-vendeur">${p.vendeur ? 'Vendu par ' + esc(p.vendeur) : ''}</div>
        <button class="btn btn-sm btn-primary" style="width:100%;margin-top:12px" onclick="contacterVendeur('${p.titre.replace(/'/g, "\\'")}')" aria-label="Contacter le vendeur pour ${safeTitre}">Contacter le vendeur</button>
      </article>`;
  });
}

function getCatColor(cat) {
  const colors = { plastique:'#f59e0b', papier:'#d97706', metal:'#6b7280', verre:'#3b82f6', organique:'#059669', electronique:'#dc2626' };
  return colors[cat] || '#0d6b3e';
}

function contacterVendeur(produit) {
  showToast('Demande envoyee pour "' + produit + '"', true);
}

/* ===== CONTACT ===== */
function handleContactSubmit(e) {
  e.preventDefault();
  const nom = document.getElementById('contactNom').value.trim();
  const email = document.getElementById('contactEmail').value.trim();
  const sujet = document.getElementById('contactSujet').value;
  const message = document.getElementById('contactMessage').value.trim();

  if (!nom || !email || !message) return showToast('Remplissez tous les champs', false);

  messages.unshift({ nom, email, sujet, message, date: new Date().toISOString() });
  STORE.set('messages', messages);
  e.target.reset();
  showToast('Message envoye avec succes ! Nous vous repondrons bientot.', true);
}

/* ===== UTILS ===== */
function esc(str) {
  return String(str).replace(/[&<>"']/g, function(m) {
    return ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[m];
  });
}

/* ===== INIT ===== */
document.addEventListener('DOMContentLoaded', () => {
  updateAuthUI();

  const hash = window.location.hash.replace('#', '');
  if (hash && ['home', 'collecte', 'marketplace', 'contact'].includes(hash)) {
    navigate(hash);
  }

  if (document.getElementById('section-home')) {
    animateStats();
    chargerMeteo();
  }

  document.querySelectorAll('.category-card').forEach(el => {
    el.addEventListener('click', () => {
      document.querySelectorAll('.category-card').forEach(c => c.classList.remove('selected'));
      el.classList.add('selected');
    });
  });

  afficherCollectes();
  renderProducts();
});
