/* Shared UI behaviour for every public page: header, menu, reveal, copy, toast. */

let toastTimer: number | undefined;

export function showToast(message: string, ms = 2600): void {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), ms);
}

function initHeader(): void {
  const header = document.querySelector<HTMLElement>('[data-header]');
  const progress = document.querySelector<HTMLElement>('[data-scroll-progress]');
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  const heroName = document.querySelector<HTMLElement>('[data-hero] .hero-title');
  // Header height at the top of the page, before the name is visible.
  const headerBase = header ? header.offsetHeight : 0;
  if (!header && !progress) return;

  let ticking = false;
  const update = () => {
    ticking = false;
    const y = window.scrollY || window.pageYOffset;
    header?.classList.toggle('is-scrolled', y > 14);
    if (header && hero) {
      // Fade the name into the header as the big hero name scrolls past the header bar.
      // The header height is measured before the name is shown, so the trigger point stays stable.
      const over = heroName ? heroName.getBoundingClientRect().bottom : 0;
      const passed = heroName ? headerBase - over : 0;
      const p = heroName ? Math.min(1, Math.max(0, passed / 140)) : 0;
      header.classList.toggle('is-past-hero', p > 0);
      header.style.setProperty('--name-in', p.toFixed(3));
    }
    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progress.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
  };
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
}

function initMenu(): void {
  const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const menu = document.querySelector<HTMLElement>('[data-mobile-menu]');
  if (!toggle || !menu) return;

  const setOpen = (open: boolean) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('no-scroll', open);
    if (open) {
      menu.hidden = false;
      window.requestAnimationFrame(() => menu.classList.add('is-open'));
    } else {
      menu.classList.remove('is-open');
      menu.hidden = true;
    }
  };

  toggle.addEventListener('click', () => {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });

  menu.querySelectorAll<HTMLAnchorElement>('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });

  window.addEventListener(
    'resize',
    () => {
      if (window.innerWidth > 1000 && toggle.getAttribute('aria-expanded') === 'true') setOpen(false);
    },
    { passive: true },
  );
}

function initReveal(): void {
  const items = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  if (!items.length) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach((item) => item.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -7% 0px' },
  );
  items.forEach((item) => observer.observe(item));
}

function initCopy(): void {
  document.addEventListener('click', async (event) => {
    const target = event.target as Element | null;
    const button = target?.closest<HTMLElement>('[data-copy]');
    if (!button) return;
    const value = button.dataset.copy || '';
    if (!value) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        const helper = document.createElement('textarea');
        helper.value = value;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        const ok = document.execCommand('copy');
        helper.remove();
        if (!ok) throw new Error('copy failed');
      }
      showToast(button.dataset.copyMessage || 'Copied to clipboard');
    } catch {
      showToast('Could not copy automatically. Select the text and copy it.');
    }
  });
}

function initNavSpy(): void {
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]'));
  if (!links.length) return;

  const pairs = links
    .map((link) => {
      const href = link.getAttribute('href') || '';
      const index = href.indexOf('#');
      if (index < 0) return null;
      const section = document.getElementById(href.slice(index + 1));
      return section ? { link, section } : null;
    })
    .filter((pair): pair is { link: HTMLAnchorElement; section: HTMLElement } => pair !== null);
  if (!pairs.length) return;

  let ticking = false;
  const update = () => {
    ticking = false;
    const marker = window.innerHeight * 0.36;
    let activeId = '';
    pairs.forEach(({ section }) => {
      if (section.getBoundingClientRect().top <= marker) activeId = section.id;
    });
    // At the very bottom, keep the last item that has a nav link active.
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      activeId = pairs[pairs.length - 1].section.id;
    }
    pairs.forEach(({ link, section }) => {
      const active = section.id === activeId;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
}

initHeader();
initMenu();
initReveal();
initCopy();
initNavSpy();
