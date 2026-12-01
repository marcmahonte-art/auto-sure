/**
 * AUTO SÛRE SARL — interactions éditoriales (hors Showroom).
 * Le composant Showroom est piloté uniquement par src/main.ts, non modifié.
 */

const WHATSAPP_NUMBER = '22676585760';

function status(message) {
  const el = document.getElementById('sy-status');
  if (!el) return;
  el.textContent = message;
  window.setTimeout(() => {
    if (el.textContent === message) el.textContent = '';
  }, 5000);
}

/* ------------------------------------------------------- Filtres catalogue */

const FOLD = (value) =>
  String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

function initCatalogueFilters() {
  const filters = Array.from(document.querySelectorAll('.sy-filter[data-filter]'));
  const cards = Array.from(document.querySelectorAll('.sy-card'));
  if (!filters.length) return;

  const countEl = document.getElementById('catalogue-count');
  const reset = document.querySelector('[data-filter-reset]');
  const notice = document.querySelector('[data-catalogue-notice]');

  let current = 'all';

  // Le héro de l'accueil transmet ses critères dans l'URL du catalogue.
  const params = new URLSearchParams(window.location.search);
  const wants = {
    q: FOLD(params.get('q')),
    type: (params.get('type') || '').toLowerCase(),
    marque: (params.get('marque') || '').toLowerCase(),
    couleur: (params.get('couleur') || '').toLowerCase(),
  };
  const hasQuery = Boolean(wants.q || wants.marque || wants.couleur);

  if (wants.type && filters.some((btn) => btn.dataset.filter === wants.type)) {
    current = wants.type;
  }

  const COLORS = ['blanc', 'noir', 'gris', 'rouge'];

  const matchesColour = (card, wanted) => {
    if (!wanted) return true;
    const colour = FOLD(card.dataset.color);
    if (wanted === 'autre') return !COLORS.some((c) => colour.includes(c));
    return colour.includes(wanted);
  };

  const apply = (value, respectQuery = true) => {
    current = value;

    filters.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.filter === value));
    });

    let visible = 0;
    cards.forEach((card) => {
      const cats = (card.dataset.cat || '').split(/\s+/);
      const haystack = FOLD(
        [card.dataset.vehicle, card.dataset.body, card.dataset.color].join(' ')
      );

      const okFilter = value === 'all' || cats.includes(value);
      const okText = !respectQuery || !wants.q || haystack.includes(wants.q);
      const okBrand = !respectQuery || !wants.marque || haystack.includes(wants.marque);
      const okColour = !respectQuery || matchesColour(card, wants.couleur);

      const show = okFilter && okText && okBrand && okColour;
      card.hidden = !show;
      if (show) visible += 1;
    });

    if (countEl) {
      countEl.textContent = `${visible} véhicule${visible > 1 ? 's' : ''} publié${visible > 1 ? 's' : ''}`;
    }

    if (notice) {
      notice.hidden = visible > 0;
    }
  };

  filters.forEach((btn) => {
    btn.addEventListener('click', () => apply(btn.dataset.filter || 'all'));
  });

  if (reset) {
    reset.addEventListener('click', () => {
      apply('all', false);
      status('Filtres réinitialisés.');
    });
  }

  apply(current);

  // Une recherche depuis l'accueil mérite un mot d'explication.
  if (notice && hasQuery) {
    const parts = [];
    if (wants.q) parts.push(`« ${params.get('q')} »`);
    if (wants.marque) parts.push(params.get('marque'));
    if (wants.couleur) parts.push(`couleur ${params.get('couleur')}`);
    const label = parts.join(' · ');
    const found = cards.filter((card) => !card.hidden).length;
    notice.hidden = found > 0;
    notice.textContent =
      found > 0
        ? `${found} véhicule${found > 1 ? 's' : ''} correspond${found > 1 ? 'ent' : ''} à votre recherche ${label}.`
        : `Aucun véhicule ne correspond à ${label}. Élargissez les critères ou contactez-nous : nous importons sur commande.`;
    notice.dataset.variant = found > 0 ? 'info' : 'empty';
  }
}

/* -------------------------------------------------- Fiche véhicule (pop-up) */

function initVehicleDialog() {
  const dialog = document.getElementById('vehicle-dialog');
  const cards = Array.from(document.querySelectorAll('.sy-card[data-vehicle]'));
  if (!dialog || !cards.length) return;

  const title = dialog.querySelector('[data-vehicle-dialog-title], #vehicle-dialog-title');
  const image = dialog.querySelector('[data-vehicle-image]');
  const body = dialog.querySelector('[data-vehicle-body]');
  const color = dialog.querySelector('[data-vehicle-color]');
  const angle = dialog.querySelector('[data-vehicle-angle]');
  const desc = dialog.querySelector('[data-vehicle-desc]');
  const whatsapp = dialog.querySelector('[data-vehicle-whatsapp]');
  const closers = Array.from(dialog.querySelectorAll('[data-vehicle-close]'));
  let opener = null;

  const close = () => {
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
    if (opener && typeof opener.focus === 'function') opener.focus();
    opener = null;
  };

  cards.forEach((card) => {
    card.addEventListener('click', () => {
      const name = card.dataset.vehicle || 'Véhicule';
      const vehicleBody = card.dataset.body || '—';
      const vehicleColor = card.dataset.color || '—';
      const vehicleAngle = card.dataset.angle || '—';
      const vehicleDesc = card.dataset.desc || '';
      const cardImage = card.querySelector('.sy-card-img');
      const src = cardImage ? (cardImage.currentSrc || cardImage.src || '') : '';

      opener = card;
      if (title) title.textContent = name;
      if (image) {
        if (src) image.src = src;
        image.alt = `${name}, ${vehicleBody}, ${vehicleColor}`;
      }
      if (body) body.textContent = vehicleBody;
      if (color) color.textContent = vehicleColor;
      if (angle) angle.textContent = vehicleAngle;
      if (desc) desc.textContent = vehicleDesc;

      if (whatsapp) {
        const lines = [
          'Bonjour AUTO SÛRE SARL,',
          'Je souhaite connaître le prix de ce véhicule :',
          `Véhicule : ${name}`,
          `Carrosserie : ${vehicleBody}`,
          `Teinte : ${vehicleColor}`,
          `Angle du visuel : ${vehicleAngle}`,
          vehicleDesc ? `Informations : ${vehicleDesc}` : '',
          'Merci de me confirmer le prix et la disponibilité.',
        ].filter(Boolean);
        whatsapp.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
      }

      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    });
  });

  closers.forEach((btn) => btn.addEventListener('click', close));

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) close();
  });

  if (whatsapp) {
    whatsapp.addEventListener('click', () => {
      status('Votre demande de prix a été préparée dans WhatsApp.');
    });
  }
}

/* ---------------------------------------------------------- Boîte de devis */

function initQuoteDialog() {
  const dialog = document.getElementById('quote-dialog');
  const form = document.getElementById('quote-form');
  if (!dialog || !form) return;

  const subject = form.elements.namedItem('subject');
  const openers = Array.from(document.querySelectorAll('[data-quote-open]'));
  const closers = Array.from(document.querySelectorAll('[data-quote-close]'));

  const open = (opener) => {
    if (subject && opener && opener.dataset.subject) {
      subject.value = opener.dataset.subject;
    }
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    const first = form.querySelector('input');
    if (first) first.focus();
  };

  const close = () => {
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  };

  openers.forEach((btn) => btn.addEventListener('click', () => open(btn)));
  closers.forEach((btn) => btn.addEventListener('click', close));

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) close();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const name = form.elements.namedItem('name');
    const phone = form.elements.namedItem('phone');
    const message = form.elements.namedItem('message');
    let valid = true;

    [name, phone].forEach((field) => {
      const empty = !field.value.trim();
      field.setAttribute('aria-invalid', String(empty));
      const error = field.parentElement.querySelector('.sy-error');
      if (error) error.textContent = empty ? 'Ce champ est obligatoire.' : '';
      if (empty) valid = false;
    });

    if (!valid) {
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const lines = [
      'Bonjour AUTO SÛRE SARL,',
      `Je suis ${name.value.trim()}.`,
      `Objet : ${subject && subject.value ? subject.value : 'Demande d’information'}.`,
      message && message.value.trim() ? `Message : ${message.value.trim()}` : '',
      `Mon téléphone : ${phone.value.trim()}`,
    ].filter(Boolean);

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener');
    status('Votre demande a été préparée dans WhatsApp.');
    close();
    form.reset();
  });
}

/* ------------------------------------------------------------------- Init */

function init() {
  initCatalogueFilters();
  initVehicleDialog();
  initQuoteDialog();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
