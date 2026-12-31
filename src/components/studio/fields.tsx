import { h } from 'preact';
import type { ComponentChildren } from 'preact';
import type { Content } from '../../lib/types';

export interface TabProps {
  draft: Content;
  setDraft: (updater: (current: Content) => Content) => void;
}

export function cloneContent(value: Content): Content {
  return JSON.parse(JSON.stringify(value)) as Content;
}

export function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length || from === to) return list;
  const next = list.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function PanelHead(props: { kicker: string; title: ComponentChildren; text?: string }) {
  return (
    <header class="panel-head">
      <p class="panel-kicker">{props.kicker}</p>
      <h1 class="panel-title">{props.title}</h1>
      {props.text && <p class="panel-text">{props.text}</p>}
    </header>
  );
}

export function Card(props: { title?: string; subtitle?: string; tools?: ComponentChildren; children: ComponentChildren }) {
  return (
    <section class="edit-card">
      {(props.title || props.tools) && (
        <div class="edit-card-head">
          <div>
            {props.title && <h2 class="edit-card-title">{props.title}</h2>}
            {props.subtitle && <p class="edit-card-sub">{props.subtitle}</p>}
          </div>
          {props.tools && <div class="edit-card-tools">{props.tools}</div>}
        </div>
      )}
      <div class="edit-card-body">{props.children}</div>
    </section>
  );
}

export function Input(props: {
  label: string;
  value: string;
  onInput: (value: string) => void;
  placeholder?: string;
  hint?: string;
  type?: 'text' | 'email' | 'url' | 'number' | 'password' | 'search' | 'tel';
  wide?: boolean;
  mono?: boolean;
  min?: number;
}) {
  return (
    <label class={`field${props.wide ? ' field--wide' : ''}`}>
      <span class="field-label">{props.label}</span>
      {h('input', {
        class: `input${props.mono ? ' input--mono' : ''}`,
        type: props.type || 'text',
        value: props.value,
        placeholder: props.placeholder,
        min: props.min,
        autocomplete: 'off',
        onInput: (event: Event) => props.onInput((event.currentTarget as HTMLInputElement).value),
      })}
      {props.hint && <span class="field-hint">{props.hint}</span>}
    </label>
  );
}

export function Area(props: {
  label: string;
  value: string;
  onInput: (value: string) => void;
  rows?: number;
  hint?: string;
  placeholder?: string;
  wide?: boolean;
}) {
  return (
    <label class={`field${props.wide === false ? '' : ' field--wide'}`}>
      <span class="field-label">{props.label}</span>
      <textarea
        class="input"
        rows={props.rows || 5}
        value={props.value}
        placeholder={props.placeholder}
        onInput={(event) => props.onInput((event.currentTarget as HTMLTextAreaElement).value)}
      />
      <span class="field-hint">
        {props.hint && `${props.hint} `}Add a link with [text](https://example.com).
      </span>
    </label>
  );
}

export function Select(props: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<string | { value: string; label: string }>;
  hint?: string;
  wide?: boolean;
  /** When true, the field accepts typed text and shows the options as suggestions. */
  suggestions?: boolean;
}) {
  const listId = `suggest-${props.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  const items = props.options.map((option) => (typeof option === 'string' ? { value: option, label: option } : option));
  return (
    <label class={`field${props.wide ? ' field--wide' : ''}`}>
      <span class="field-label">{props.label}</span>
      {props.suggestions ? (
        <>
          {h('input', {
            class: 'input',
            type: 'text',
            value: props.value,
            list: listId,
            autocomplete: 'off',
            onInput: (event: Event) => props.onChange((event.currentTarget as HTMLInputElement).value),
          })}
          <datalist id={listId}>
            {items.map((item) => <option value={item.value}>{item.label}</option>)}
          </datalist>
        </>
      ) : (
        <select
          class="input input--select"
          value={props.value}
          onChange={(event) => props.onChange((event.currentTarget as HTMLSelectElement).value)}
        >
          {items.map((item) => <option value={item.value}>{item.label}</option>)}
        </select>
      )}
      {props.hint && <span class="field-hint">{props.hint}</span>}
    </label>
  );
}

/** One item per line. Empty lines are kept while typing and removed when published. */
export function Lines(props: {
  label: string;
  value: string[];
  onChange: (next: string[]) => void;
  rows?: number;
  hint?: string;
  placeholder?: string;
}) {
  return (
    <label class="field field--wide">
      <span class="field-label">{props.label}</span>
      <textarea
        class="input"
        rows={props.rows || 4}
        value={props.value.join('\n')}
        placeholder={props.placeholder}
        onInput={(event) => props.onChange((event.currentTarget as HTMLTextAreaElement).value.split('\n'))}
      />
      <span class="field-hint">
        {props.hint && `${props.hint} `}Add a link with [text](https://example.com).
      </span>
    </label>
  );
}

export function Check(props: { label: string; checked: boolean; onChange: (checked: boolean) => void; hint?: string }) {
  return (
    <label class="field-check">
      <input
        type="checkbox"
        checked={props.checked}
        onChange={(event) => props.onChange((event.currentTarget as HTMLInputElement).checked)}
      />
      <span>
        <strong>{props.label}</strong>
        {props.hint && <span class="field-hint">{props.hint}</span>}
      </span>
    </label>
  );
}

export function ItemToolbar(props: {
  index: number;
  total: number;
  label: string;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
}) {
  return (
    <div class="item-tools">
      <button
        type="button"
        class="icon-btn"
        aria-label={`Move ${props.label} up`}
        title="Move up"
        disabled={props.index === 0}
        onClick={() => props.onMove(-1)}
      >
        ↑
      </button>
      <button
        type="button"
        class="icon-btn"
        aria-label={`Move ${props.label} down`}
        title="Move down"
        disabled={props.index >= props.total - 1}
        onClick={() => props.onMove(1)}
      >
        ↓
      </button>
      <button
        type="button"
        class="icon-btn icon-btn--danger"
        aria-label={`Remove ${props.label}`}
        title="Remove"
        onClick={props.onRemove}
      >
        ✕
      </button>
    </div>
  );
}

export function MiniAdd(props: { label: string; onClick: () => void }) {
  return (
    <button type="button" class="mini-add" onClick={props.onClick}>
      <span aria-hidden="true">+</span> {props.label}
    </button>
  );
}
