/* Home page interactions: hero parallax, paper filter + peek, pinned research, journey line, stat counters. */
import './ui';

const clamp = (value: number, min = 0, max = 1): number => Math.min(max, Math.max(min, value));
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

/* ---------- Hero ---------- */

function initHero(): void {
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  if (!hero) return;

  let ticking = false;
  let inView = true;
  let pageVisible = !document.hidden;

  const syncDormant = () => {
    hero.classList.toggle('is-dormant', !(inView && pageVisible));
  };

  const update = () => {
    ticking = false;
    if (reducedMotion.matches) {
      hero.style.removeProperty('--hero-p');
      return;
    }
    const p = clamp(window.scrollY / Math.max(hero.offsetHeight, 1));
    hero.style.setProperty('--hero-p', p.toFixed(3));
  };

  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    },
    { passive: true },
  );
  window.addEventListener('resize', update, { passive: true });
  document.addEventListener('visibilitychange', () => {
    pageVisible = !document.hidden;
    syncDormant();
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        syncDormant();
      },
      { threshold: 0 },
    );
    observer.observe(hero);
  }
  update();

}

/* ---------- Papers: filter + cursor peek ---------- */

function initPapers(): void {
  const list = document.querySelector<HTMLElement>('[data-paper-list]');
  if (!list) return;
  const items = Array.from(list.querySelectorAll<HTMLElement>('[data-paper-item]'));
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('.filter-btn[data-filter]'));
  const countEl = document.querySelector<HTMLElement>('[data-paper-count]');
  const emptyEl = document.querySelector<HTMLElement>('[data-papers-empty]');
  const peek = document.querySelector<HTMLElement>('[data-peek-card]');
  const peekTitle = peek?.querySelector<HTMLElement>('[data-peek-title]');
  const peekMeta = peek?.querySelector<HTMLElement>('[data-peek-meta]');
  const peekText = peek?.querySelector<HTMLElement>('[data-peek-text]');

  const hidePeek = () => {
    if (!peek) return;
    peek.classList.remove('is-visible');
    peek.setAttribute('aria-hidden', 'true');
  };

  const placePeek = (event: PointerEvent) => {
    if (!peek) return;
    const width = peek.offsetWidth || 300;
    const height = peek.offsetHeight || 230;
    const gap = 26;
    const pad = 14;
    let x = event.clientX + gap;
    let y = event.clientY - height / 2;
    let flip = 1;
    if (x + width + pad > window.innerWidth) {
      x = event.clientX - width - gap;
      flip = -1;
    }
    x = clamp(x, pad, Math.max(pad, window.innerWidth - width - pad));
    y = clamp(y, pad, Math.max(pad, window.innerHeight - height - pad));
    peek.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0) rotate(${flip * 2}deg)`;
  };

  const applyFilter = (filter: string) => {
    hidePeek();
    let shown = 0;
    items.forEach((item) => {
      const hide = filter !== 'all' && item.dataset.status !== filter;
      item.classList.toggle('is-hidden', hide);
      if (hide) return;
      shown += 1;
      const reveal = item.hasAttribute('data-reveal');
      if (reveal && !item.classList.contains('is-visible')) {
        // Keep the row hidden for one frame so it fades in again after filtering.
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => item.classList.add('is-visible'));
        });
      }
    });
    buttons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
    });
    if (countEl) countEl.textContent = `${shown} ${shown === 1 ? 'paper' : 'papers'}`;
    if (emptyEl) emptyEl.hidden = shown !== 0;
  };

  buttons.forEach((button) => {
    button.addEventListener('click', () => applyFilter(button.dataset.filter || 'all'));
  });

  if (peek && finePointer.matches) {
    items.forEach((item) => {
      const link = item.querySelector<HTMLElement>('[data-peek-link]');
      if (!link) return;
      link.addEventListener('pointerenter', (event) => {
        if (peekTitle) peekTitle.textContent = link.dataset.peekTitle || '';
        if (peekMeta) peekMeta.textContent = link.dataset.peekMeta || '';
        if (peekText) peekText.textContent = link.dataset.peekText || '';
        placePeek(event);
        peek.classList.add('is-visible');
        peek.setAttribute('aria-hidden', 'false');
      });
      link.addEventListener('pointermove', placePeek);
      link.addEventListener('pointerleave', hidePeek);
      link.addEventListener('pointercancel', hidePeek);
    });
    window.addEventListener('scroll', hidePeek, { passive: true });
  }
}

/* ---------- Journey line + stat counters ---------- */

function initJourney(): void {
  const list = document.querySelector<HTMLElement>('[data-journey]');
  if (!list) return;
  const items = Array.from(list.querySelectorAll<HTMLElement>('.journey-item'));
  let ticking = false;
  const update = () => {
    ticking = false;
    const rect = list.getBoundingClientRect();
    const vh = window.innerHeight;
    const marker = vh * 0.74;
    const p = clamp((marker - rect.top) / Math.max(1, rect.height));
    list.style.setProperty('--journey-p', p.toFixed(3));

    /* Spot the one card nearest the reading line so cards light up one by one while scrolling. */
    const focus = vh * 0.45;
    let bestIndex = -1;
    let bestDistance = Infinity;
    let bestInRange = false;
    items.forEach((item, index) => {
      const box = item.getBoundingClientRect();
      const center = box.top + box.height / 2;
      const distance = Math.abs(center - focus);
      if (distance < bestDistance) {
        bestDistance = distance;
        bestIndex = index;
        bestInRange = box.bottom > vh * 0.1 && box.top < vh * 0.9;
      }
    });
    items.forEach((item, index) => item.classList.toggle('is-spotlight', index === bestIndex && bestInRange));
  };
  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    },
    { passive: true },
  );
  window.addEventListener('resize', update, { passive: true });
  update();
}

function initStats(): void {
  const counters = Array.from(document.querySelectorAll<HTMLElement>('[data-count]'));
  if (!counters.length || reducedMotion.matches || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target as HTMLElement;
        observer.unobserve(el);
        const raw = (el.dataset.count || '').trim();
        if (!/^\d+$/.test(raw)) return;
        const target = parseInt(raw, 10);
        const duration = 1100;
        const start = performance.now();
        el.textContent = '0';
        const tick = (now: number) => {
          const t = clamp((now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = String(Math.round(target * eased));
          if (t < 1) window.requestAnimationFrame(tick);
        };
        window.requestAnimationFrame(tick);
      });
    },
    { threshold: 0.45 },
  );
  counters.forEach((el) => observer.observe(el));
}

initHero();
initPapers();
initJourney();
initStats();
