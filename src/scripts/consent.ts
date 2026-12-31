/*
 * Cookie consent for Google Analytics.
 * The Google tag loads in consent mode with analytics storage denied by default,
 * so Google can detect the tag while no analytics cookie is set.
 * Analytics storage is granted only after the visitor clicks Accept.
 */

const STORAGE_KEY = 'orbit-consent-v1';

type Choice = 'granted' | 'denied';

function readChoice(): Choice | '' {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === 'granted' || value === 'denied' ? value : '';
  } catch {
    return '';
  }
}

function saveChoice(value: Choice): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    /* Storage may be blocked; the choice then lasts for this page view. */
  }
}

const banner = document.querySelector<HTMLElement>('[data-consent]');
const gaId = (banner?.dataset.gaId || '').trim();
const validGaId = /^G-[A-Z0-9]{4,}$/i.test(gaId);
let tagLoaded = false;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function gtag(..._args: unknown[]): void {
  window.dataLayer = window.dataLayer || [];
  /* gtag.js only reads the Arguments object, not a plain array. Keep `arguments` here. */
  window.dataLayer.push(arguments as unknown);
}

function clearAnalyticsCookies(): void {
  const host = window.location.hostname;
  document.cookie.split(';').forEach((entry) => {
    const name = entry.split('=')[0].trim();
    if (name !== '_ga' && !name.startsWith('_ga_')) return;
    const expired = `${name}=; Max-Age=0; path=/`;
    document.cookie = expired;
    document.cookie = `${expired}; domain=${host}`;
    document.cookie = `${expired}; domain=.${host}`;
  });
}

function loadAnalytics(granted: boolean): void {
  if (!validGaId) return;
  window.gtag = window.gtag || gtag;

  if (!tagLoaded) {
    tagLoaded = true;
    window.gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: granted ? 'granted' : 'denied',
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(script);
    window.gtag('js', new Date());
    window.gtag('config', gaId, { anonymize_ip: true });
    return;
  }

  if (granted) {
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
    // The first page view was sent without consent. Send it now with consent.
    window.gtag('event', 'page_view');
  } else {
    window.gtag('consent', 'update', { analytics_storage: 'denied' });
    clearAnalyticsCookies();
  }
}

function showBanner(show: boolean): void {
  if (!banner) return;
  banner.hidden = !show;
  document.body.classList.toggle('has-consent', show);
}

function apply(choice: Choice): void {
  saveChoice(choice);
  showBanner(false);
  loadAnalytics(choice === 'granted');
}

if (banner) {
  banner.querySelector('[data-consent-accept]')?.addEventListener('click', () => apply('granted'));
  banner.querySelector('[data-consent-decline]')?.addEventListener('click', () => apply('denied'));

  document.querySelectorAll<HTMLElement>('[data-consent-open]').forEach((button) => {
    button.addEventListener('click', () => showBanner(true));
  });

  const stored = readChoice();
  loadAnalytics(stored === 'granted');
  if (stored === '') {
    showBanner(true);
  }
}

export {};

