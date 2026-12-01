/**
 * AUTO SÛRE SARL — recherche du héro.
 * La page d'accueil n'affiche pas de résultats : le formulaire transmet ses
 * critères au catalogue (q, type, marque, couleur) qui applique le filtre.
 */

function normalise(value) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

const BODY_LABELS = {
  berline: 'berline',
  suv: 'suv',
  '4x4': '4x4',
  citadine: 'citadine',
};

function initHeroSearch() {
  const form = document.querySelector('[data-hm-search]');
  if (!form) return;

  const note = document.querySelector('[data-hm-search-note]');
  const modes = Array.from(document.querySelectorAll('[data-hm-mode]'));

  // Onglet « Acheter » : l'état par défaut, la recherche catalogue.
  if (modes.length) {
    form.addEventListener('input', () => {
      modes.forEach((mode) => {
        mode.classList.toggle('is-active', mode.dataset.hmMode === 'acheter');
        mode.setAttribute('aria-pressed', String(mode.dataset.hmMode === 'acheter'));
      });
    });
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const data = new FormData(form);
    const params = new URLSearchParams();

    const q = String(data.get('q') || '').trim();
    const type = String(data.get('type') || '');
    const marque = String(data.get('marque') || '');
    const couleur = String(data.get('couleur') || '');

    if (q) params.set('q', q);
    if (type) params.set('type', type);
    if (marque) params.set('marque', marque);
    if (couleur) params.set('couleur', couleur);

    const target = params.toString()
      ? `catalogue.html?${params.toString()}`
      : 'catalogue.html';

    // Filet de sécurité : si rien n'est sélectionné, on explique plutôt que
    // d'envoyer sur un catalogue non filtré.
    if (!params.toString()) {
      if (note) {
        note.hidden = false;
        note.textContent =
          'Choisissez au moins un critère (modèle, carrosserie, marque ou couleur), ou parcourez simplement le catalogue.';
      }
      return;
    }

    if (note) {
      note.hidden = false;
      note.textContent = 'Recherche en cours…';
    }

    window.location.assign(target);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHeroSearch);
} else {
  initHeroSearch();
}
