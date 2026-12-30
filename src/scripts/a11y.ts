/* Accessibility panel: text size, high contrast, reduced motion. The choice is saved in localStorage. */

const KEY = 'orbit-a11y-v1';
const SCALES = [0.9, 1, 1.15, 1.3, 1.45];

interface A11yState {
  scale: number;
  contrast: boolean;
  motion: boolean;
}

function load(): A11yState {
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) || '{}') as Partial<A11yState>;
    return {
      scale: typeof raw.scale === 'number' && SCALES.includes(raw.scale) ? raw.scale : 1,
      contrast: raw.contrast === true,
      motion: raw.motion === true,
    };
  } catch {
    return { scale: 1, contrast: false, motion: false };
  }
}

function save(state: A11yState): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* Ignore blocked storage. */
  }
}

const state = load();
const root = document.documentElement;
const toggle = document.querySelector<HTMLButtonElement>('[data-a11y-toggle]');
const panel = document.querySelector<HTMLElement>('[data-a11y-panel]');
const status = document.querySelector<HTMLElement>('[data-a11y-status]');

function apply(): void {
  root.style.fontSize = state.scale === 1 ? '' : `${Math.round(state.scale * 100)}%`;
  root.classList.toggle('a11y-contrast', state.contrast);
  root.classList.toggle('a11y-reduce-motion', state.motion);
  panel?.querySelectorAll<HTMLButtonElement>('[data-a11y]').forEach((button) => {
    const action = button.dataset.a11y;
    if (action === 'contrast') button.setAttribute('aria-pressed', String(state.contrast));
    if (action === 'motion') button.setAttribute('aria-pressed', String(state.motion));
  });
  save(state);
}

function announce(message: string): void {
  if (!status) return;
  status.textContent = '';
  window.setTimeout(() => {
    status.textContent = message;
  }, 30);
}

function step(dir: number): void {
  const index = SCALES.indexOf(state.scale);
  const next = Math.min(SCALES.length - 1, Math.max(0, index + dir));
  state.scale = SCALES[next];
  apply();
  announce(`Text size ${Math.round(state.scale * 100)} percent`);
}

apply();

if (toggle && panel) {
  const setOpen = (open: boolean) => {
    toggle.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    if (open) panel.querySelector<HTMLButtonElement>('[data-a11y]')?.focus();
  };

  toggle.addEventListener('click', () => {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });

  panel.addEventListener('click', (event) => {
    const button = (event.target as Element | null)?.closest<HTMLButtonElement>('[data-a11y]');
    if (!button) return;
    switch (button.dataset.a11y) {
      case 'smaller':
        step(-1);
        break;
      case 'larger':
        step(1);
        break;
      case 'contrast':
        state.contrast = !state.contrast;
        apply();
        announce(state.contrast ? 'High contrast on' : 'High contrast off');
        break;
      case 'motion':
        state.motion = !state.motion;
        apply();
        announce(state.motion ? 'Reduced motion on' : 'Reduced motion off');
        break;
      case 'reset':
        state.scale = 1;
        state.contrast = false;
        state.motion = false;
        apply();
        announce('Accessibility settings reset');
        break;
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) {
      setOpen(false);
      toggle.focus();
    }
  });

  document.addEventListener('click', (event) => {
    if (panel.hidden) return;
    const target = event.target as Node | null;
    if (target && !panel.contains(target) && !toggle.contains(target)) setOpen(false);
  });
}

export {};
