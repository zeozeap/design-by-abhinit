/**
 * Design With Abhinit — Admin Panel (localStorage-backed)
 */
(function () {
  'use strict';

  const STORAGE_KEYS = {
    cards: 'portfolioCards',
    carousel: 'carouselItems'
  };

  const DEFAULTS = {
    cards: [
      { id: '1', title: 'Meridian', category: 'Brand Identity', year: '2025', description: 'Complete rebrand for a luxury hospitality group — logotype, palette, and collateral suite.', images: ['assets/work-1.svg', 'assets/work-4.svg', 'assets/work-7.svg'] },
      { id: '2', title: 'Nocturne', category: 'Editorial', year: '2025', description: 'Art-directed fashion quarterly with custom typography and full layout system.', images: ['assets/work-2.svg', 'assets/work-5.svg', 'assets/work-8.svg'] },
      { id: '3', title: 'Aether', category: 'Packaging', year: '2024', description: 'Premium skincare packaging with foil detailing and sustainable material selection.', images: ['assets/work-3.svg', 'assets/work-6.svg', 'assets/work-1.svg'] },
      { id: '4', title: 'Vanguard', category: 'Campaign', year: '2024', description: 'Integrated digital campaign for an automotive launch — key visuals and motion assets.', images: ['assets/work-4.svg', 'assets/work-7.svg', 'assets/work-2.svg'] },
      { id: '5', title: 'Solstice', category: 'Digital', year: '2024', description: 'Design system and interface kit for a fintech platform — components and documentation.', images: ['assets/work-5.svg', 'assets/work-8.svg', 'assets/work-3.svg'] },
      { id: '6', title: 'Obsidian', category: 'Print', year: '2023', description: 'Limited-edition poster series exploring geometric abstraction and metallic inks.', images: ['assets/work-6.svg', 'assets/work-1.svg', 'assets/work-4.svg'] }
    ],
    carousel: [
      { id: '7', title: 'Lumina', category: 'Print', image: 'assets/work-7.svg' },
      { id: '8', title: 'Prism', category: 'Campaign', image: 'assets/work-8.svg' },
      { id: '1', title: 'Meridian', category: 'Brand Identity', image: 'assets/work-1.svg' },
      { id: '3', title: 'Aether', category: 'Packaging', image: 'assets/work-3.svg' },
      { id: '5', title: 'Solstice', category: 'Digital', image: 'assets/work-5.svg' },
      { id: '2', title: 'Nocturne', category: 'Editorial', image: 'assets/work-2.svg' },
      { id: '6', title: 'Obsidian', category: 'Print', image: 'assets/work-6.svg' },
      { id: '4', title: 'Vanguard', category: 'Campaign', image: 'assets/work-4.svg' }
    ]
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  /* ---- Storage helpers ---- */
  function load(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function save(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      alert('Storage full or unavailable. Please clear some data.');
    }
  }

  function getCards() {
    return load(STORAGE_KEYS.cards) || JSON.parse(JSON.stringify(DEFAULTS.cards));
  }

  function getCarousel() {
    return load(STORAGE_KEYS.carousel) || JSON.parse(JSON.stringify(DEFAULTS.carousel));
  }

  function setCards(data) { save(STORAGE_KEYS.cards, data); }
  function setCarousel(data) { save(STORAGE_KEYS.carousel, data); }

  /* ---- Renderers ---- */
  function renderCards() {
    const list = $('#cardsList');
    if (!list) return;
    const data = getCards();

    list.innerHTML = data.map((c, idx) => `
      <div class="admin-list-item" data-id="${c.id}">
        <img class="item-thumb" src="${(c.images && c.images[0]) || c.image || ''}" alt="" loading="lazy" onerror="this.style.background='#1A1A1A'">
        <div>
          <div class="item-title">${escapeHtml(c.title)}</div>
          <div class="item-meta">${escapeHtml(c.category)} · ${escapeHtml(c.year || '')}</div>
        </div>
        <div class="item-actions">
          <button class="edit" data-id="${c.id}" aria-label="Edit"><i class="fa-solid fa-pen"></i></button>
          <button class="danger delete" data-id="${c.id}" aria-label="Delete"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>
    `).join('') || '<div class="empty-msg">No cards yet. Add your first artwork.</div>';

    $$('#cardsList .edit').forEach((btn) => {
      btn.addEventListener('click', () => openCardForm(btn.dataset.id));
    });

    $$('#cardsList .delete').forEach((btn) => {
      btn.addEventListener('click', () => deleteCard(btn.dataset.id));
    });
  }

  function renderCarousel() {
    const list = $('#carouselList');
    if (!list) return;
    const data = getCarousel();

    list.innerHTML = data.map((c) => `
      <div class="admin-list-item" data-id="${c.id}">
        <img class="item-thumb" src="${c.image || ''}" alt="" loading="lazy" onerror="this.style.background='#1A1A1A'">
        <div>
          <div class="item-title">${escapeHtml(c.title)}</div>
          <div class="item-meta">${escapeHtml(c.category)}</div>
        </div>
        <div class="item-actions">
          <button class="edit" data-id="${c.id}" aria-label="Edit"><i class="fa-solid fa-pen"></i></button>
          <button class="danger delete" data-id="${c.id}" aria-label="Delete"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>
    `).join('') || '<div class="empty-msg">No carousel items yet.</div>';

    $$('#carouselList .edit').forEach((btn) => {
      btn.addEventListener('click', () => openCarouselForm(btn.dataset.id));
    });

    $$('#carouselList .delete').forEach((btn) => {
      btn.addEventListener('click', () => deleteCarousel(btn.dataset.id));
    });
  }

  function updatePreview() {
    const preview = $('#dataPreview');
    if (!preview) return;
    const data = {
      cards: getCards(),
      carousel: getCarousel(),
      lastUpdated: new Date().toISOString()
    };
    preview.textContent = JSON.stringify(data, null, 2);
  }

  function escapeHtml(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* ---- Card CRUD ---- */
  function openCardForm(id = null) {
    const form = $('#cardForm');
    const title = $('#cardFormTitle');
    const data = id ? getCards().find((c) => c.id === id) : null;

    $('#cardId').value = data ? data.id : '';
    $('#cardTitle').value = data ? data.title : '';
    $('#cardCategory').value = data ? data.category : '';
    $('#cardYear').value = data ? data.year : '';
    $('#cardDesc').value = data ? data.description : '';
    $('#cardImages').value = data && data.images ? data.images.join(', ') : '';

    title.textContent = data ? 'Edit Card' : 'New Card';
    form.style.display = 'block';
    $('#cardTitle').focus();
  }

  function closeCardForm() {
    $('#cardForm').style.display = 'none';
  }

  function saveCard() {
    const id = $('#cardId').value;
    const title = $('#cardTitle').value.trim();
    const category = $('#cardCategory').value.trim();
    const year = $('#cardYear').value.trim();
    const description = $('#cardDesc').value.trim();
    const imagesRaw = $('#cardImages').value.trim();
    const images = imagesRaw ? imagesRaw.split(',').map((s) => s.trim()).filter(Boolean) : [];

    if (!title || !category) {
      alert('Title and category are required.');
      return;
    }

    const cards = getCards();
    if (id) {
      const index = cards.findIndex((c) => c.id === id);
      if (index > -1) {
        cards[index] = { ...cards[index], title, category, year, description, images };
      }
    } else {
      cards.push({ id: String(Date.now()), title, category, year, description, images });
    }

    setCards(cards);
    closeCardForm();
    renderCards();
    updatePreview();
  }

  function deleteCard(id) {
    if (!confirm('Delete this card?')) return;
    const cards = getCards().filter((c) => c.id !== id);
    setCards(cards);
    renderCards();
    updatePreview();
  }

  /* ---- Carousel CRUD ---- */
  function openCarouselForm(id = null) {
    const form = $('#carouselForm');
    const title = $('#carouselFormTitle');
    const data = id ? getCarousel().find((c) => c.id === id) : null;

    $('#carouselId').value = data ? data.id : '';
    $('#carouselTitle').value = data ? data.title : '';
    $('#carouselCategory').value = data ? data.category : '';
    $('#carouselImage').value = data ? data.image : '';

    title.textContent = data ? 'Edit Carousel Item' : 'New Carousel Item';
    form.style.display = 'block';
    $('#carouselTitle').focus();
  }

  function closeCarouselForm() {
    $('#carouselForm').style.display = 'none';
  }

  function saveCarousel() {
    const id = $('#carouselId').value;
    const title = $('#carouselTitle').value.trim();
    const category = $('#carouselCategory').value.trim();
    const image = $('#carouselImage').value.trim();

    if (!title || !image) {
      alert('Title and image path are required.');
      return;
    }

    const items = getCarousel();
    if (id) {
      const index = items.findIndex((c) => c.id === id);
      if (index > -1) {
        items[index] = { ...items[index], title, category, image };
      }
    } else {
      items.push({ id: String(Date.now()), title, category, image });
    }

    setCarousel(items);
    closeCarouselForm();
    renderCarousel();
    updatePreview();
  }

  function deleteCarousel(id) {
    if (!confirm('Delete this carousel item?')) return;
    const items = getCarousel().filter((c) => c.id !== id);
    setCarousel(items);
    renderCarousel();
    updatePreview();
  }

  /* ---- Data tools ---- */
  function exportData() {
    const blob = new Blob([JSON.stringify({ cards: getCards(), carousel: getCarousel() }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `design-with-abhinit-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importData(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (data.cards) setCards(data.cards);
        if (data.carousel) setCarousel(data.carousel);
        renderCards();
        renderCarousel();
        updatePreview();
        alert('Import successful.');
      } catch (err) {
        alert('Invalid JSON file.');
      }
    };
    reader.readAsText(file);
  }

  function resetData() {
    if (!confirm('Reset all data to defaults? This cannot be undone.')) return;
    setCards(JSON.parse(JSON.stringify(DEFAULTS.cards)));
    setCarousel(JSON.parse(JSON.stringify(DEFAULTS.carousel)));
    renderCards();
    renderCarousel();
    updatePreview();
  }

   /* ---- Bind events ---- */
  document.addEventListener('DOMContentLoaded', () => {
    if (!checkAuth()) return;

    $('#addCardBtn')?.addEventListener('click', () => openCardForm());
    $('#saveCardBtn')?.addEventListener('click', saveCard);
    $('#cancelCardBtn')?.addEventListener('click', closeCardForm);

    $('#addCarouselBtn')?.addEventListener('click', () => openCarouselForm());
    $('#saveCarouselBtn')?.addEventListener('click', saveCarousel);
    $('#cancelCarouselBtn')?.addEventListener('click', closeCarouselForm);

    $('#exportBtn')?.addEventListener('click', exportData);
    $('#importBtn')?.addEventListener('click', () => $('#importFile')?.click());
    $('#importFile')?.addEventListener('change', (e) => {
      if (e.target.files[0]) importData(e.target.files[0]);
    });
    $('#resetBtn')?.addEventListener('click', resetData);

    renderCards();
    renderCarousel();
    updatePreview();
  });
})();

/* ============================================
   Password Gate
   ============================================ */
function checkAuth() {
  const gate = $('#passwordGate');
  const nav = $('#adminNav');
  const main = $('#adminMain');
  const form = $('#passwordForm');
  const input = $('#passwordInput');
  const error = $('#passwordError');
  const ADMIN_PASS = 'ASXABHINIT!';

  if (sessionStorage.getItem('adminAuth') === 'granted') {
    grantAccess();
    return true;
  }

  gate.style.display = 'flex';
  nav.style.display = 'none';
  main.style.display = 'none';

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (input.value === ADMIN_PASS) {
      sessionStorage.setItem('adminAuth', 'granted');
      grantAccess();
    } else {
      error.textContent = 'Incorrect password. Try again.';
      input.value = '';
      input.focus();
    }
  });

  input?.focus();
  return false;
}

function grantAccess() {
  const gate = $('#passwordGate');
  const nav = $('#adminNav');
  const main = $('#adminMain');
  if (gate) gate.style.display = 'none';
  if (nav) nav.style.display = '';
  if (main) main.style.display = '';
}
