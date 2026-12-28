/* Paper detail page: shared UI plus table-of-contents highlight. */
import './ui';

function initToc(): void {
  const toc = document.querySelector<HTMLElement>('[data-paper-toc]');
  if (!toc) return;
  const links = Array.from(toc.querySelectorAll<HTMLAnchorElement>('[data-toc-link]'));
  const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-toc-section]'));
  if (!links.length || !sections.length) return;

  let ticking = false;
  const update = () => {
    ticking = false;
    const marker = window.innerHeight * 0.34;
    let activeId = sections[0].id;
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= marker) activeId = section.id;
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      activeId = sections[sections.length - 1].id;
    }
    links.forEach((link) => {
      const active = link.getAttribute('href') === `#${activeId}`;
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

initToc();
