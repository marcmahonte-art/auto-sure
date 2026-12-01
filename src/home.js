/**
 * AUTO SÛRE SARL — Page d'accueil : héro et rails horizontaux.
 * Autonome, sans dépendance : aucun carrousel tiers n'est chargé.
 */

function initHero() {
  const hero = document.querySelector('[data-hm-hero]');
  if (!hero) return;

  const slides = Array.from(hero.querySelectorAll('[data-hm-slide]'));
  const dots = Array.from(hero.querySelectorAll('[data-hm-dot]'));
  const nameEl = hero.querySelector('[data-hm-model-name]');
  const specEl = hero.querySelector('[data-hm-model-spec]');
  if (!slides.length) return;

  let current = 0;

  const show = (index) => {
    current = (index + slides.length) % slides.length;

    slides.forEach((slide, i) => {
      const on = i === current;
      slide.classList.toggle('is-on', on);
      slide.setAttribute('aria-hidden', String(!on));
    });

    dots.forEach((dot, i) => {
      dot.setAttribute('aria-current', String(i === current));
    });

    const active = slides[current];
    if (nameEl && active.dataset.name) nameEl.textContent = active.dataset.name;
    if (specEl && active.dataset.spec) specEl.textContent = active.dataset.spec;
  };

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => show(i));
  });

  hero.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') {
      show(current + 1);
      event.preventDefault();
    }
    if (event.key === 'ArrowLeft') {
      show(current - 1);
      event.preventDefault();
    }
  });

  show(0);
}

function initRails() {
  document.querySelectorAll('[data-hm-rail]').forEach((rail) => {
    const nav = rail.parentElement.querySelector('[data-hm-rail-nav]');
    if (!nav) return;

    const prev = nav.querySelector('[data-hm-rail-prev]');
    const next = nav.querySelector('[data-hm-rail-next]');
    const step = () => {
      const first = rail.firstElementChild;
      if (!first) return 320;
      const gap = parseFloat(getComputedStyle(rail).columnGap || '0') || 0;
      return first.getBoundingClientRect().width + gap;
    };

    const sync = () => {
      const max = rail.scrollWidth - rail.clientWidth - 2;
      if (prev) prev.disabled = rail.scrollLeft <= 2;
      if (next) next.disabled = rail.scrollLeft >= max;
      // Quand tout tient à l'écran, les flèches n'ont plus d'objet.
      nav.classList.toggle('is-idle', max <= 2);
    };

    if (prev) {
      prev.addEventListener('click', () => {
        rail.scrollBy({ left: -step(), behavior: 'smooth' });
      });
    }

    if (next) {
      next.addEventListener('click', () => {
        rail.scrollBy({ left: step(), behavior: 'smooth' });
      });
    }

    rail.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    sync();
  });
}

function init() {
  initHero();
  initRails();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
