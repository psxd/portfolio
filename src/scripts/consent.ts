/* Cookie consent for Google Analytics. Analytics loads only after the visitor accepts. */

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
let gaLoaded = false;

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

function loadAnalytics(granted: boolean): void {
  if (!validGaId) return;
  window.gtag = window.gtag || gtag;
  window.gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: granted ? 'granted' : 'denied',
  });
  if (!gaLoaded) {
    gaLoaded = true;
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(script);
  }
  window.gtag('js', new Date());
  window.gtag('config', gaId, { anonymize_ip: true });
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
  if (stored === 'granted') {
    loadAnalytics(true);
  } else if (stored === '') {
    showBanner(true);
  }
}

export {};
