import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { content as publishedContent, href, normalizeContent, validateContent } from '../../lib/content';
import {
  loadDraft,
  saveDraft,
  clearDraft,
  loadPublishSettings,
  savePublishSettings,
  hashContent,
  type PublishSettings,
  type StoredDraft,
} from '../../lib/persist';
import { publishContent, type PublishResult } from '../../lib/publish';
import type { Content } from '../../lib/types';
import { cloneContent } from './fields';
import ProfileTab from './ProfileTab';
import PapersTab from './PapersTab';
import ResearchTab from './ResearchTab';
import JourneyTab from './JourneyTab';
import GitHubTab from './GitHubTab';
import { RecognitionTab, ToolkitTab } from './ListsTab';
import CopyTab from './CopyTab';
import PublishTab from './PublishTab';

const PUBLISHED: Content = normalizeContent(publishedContent);
const BASE_HASH = hashContent(PUBLISHED);

const TABS = [
  { id: 'profile', label: 'Profile' },
  { id: 'papers', label: 'Papers' },
  { id: 'research', label: 'Research' },
  { id: 'journey', label: 'Journey' },
  { id: 'github', label: 'GitHub' },
  { id: 'toolkit', label: 'Toolkit' },
  { id: 'recognition', label: 'Recognition' },
  { id: 'copy', label: 'Section text' },
  { id: 'publish', label: 'Publish & settings' },
] as const;
type TabId = (typeof TABS)[number]['id'];

const formatTime = (timestamp: number): string =>
  new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export default function Studio() {
  const [initial] = useState<StoredDraft | null>(() => {
    const stored = loadDraft();
    if (!stored || !stored.content) return null;
    return { ...stored, content: normalizeContent(stored.content) };
  });
  const [draft, setDraft] = useState<Content>(() => (initial ? initial.content : cloneContent(PUBLISHED)));
  const [baseHash, setBaseHash] = useState<string>(() => initial?.baseHash || BASE_HASH);
  const [savedAt, setSavedAt] = useState<number | null>(() => initial?.savedAt || null);
  const [tab, setTab] = useState<TabId>('profile');
  const [settings, setSettings] = useState<PublishSettings>(() => loadPublishSettings());
  const [publishing, setPublishing] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState<PublishResult | null>(null);
  const [notice, setNotice] = useState('');
  const [conflict, setConflict] = useState<boolean>(() =>
    Boolean(initial && initial.baseHash !== BASE_HASH && hashContent(initial.content) !== BASE_HASH),
  );
  const noticeTimer = useRef<number | undefined>(undefined);

  const currentHash = useMemo(() => hashContent(draft), [draft]);
  const isDirty = currentHash !== BASE_HASH;
  const errors = useMemo(() => validateContent(draft), [draft]);

  const say = (message: string) => {
    setNotice(message);
    window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(''), 3400);
  };

  const keepDraft = () => {
    setBaseHash(BASE_HASH);
    saveDraft({ baseHash: BASE_HASH, savedAt: Date.now(), content: draft });
    setConflict(false);
  };

  const loadPublished = () => {
    const fresh = cloneContent(PUBLISHED);
    setDraft(fresh);
    setBaseHash(BASE_HASH);
    clearDraft();
    saveDraft({ baseHash: BASE_HASH, savedAt: Date.now(), content: fresh });
    setResult(null);
    setError('');
    setConflict(false);
    say('Loaded the published content.');
  };

  const handlePublish = async () => {
    setError('');
    setResult(null);
    const problems = validateContent(draft);
    if (problems.length > 0) {
      setError(`Fix ${problems.length} ${problems.length === 1 ? 'item' : 'items'} before publishing.`);
      return;
    }
    setPublishing(true);
    setProgress('');
    try {
      const payload = normalizeContent(draft);
      const res = await publishContent(payload, settings, (message) => setProgress(message));
      const newHash = hashContent(payload);
      setDraft(payload);
      setBaseHash(newHash);
      saveDraft({ baseHash: newHash, savedAt: Date.now(), content: payload });
      setResult(res);
      say('Saved to the local repository.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Saving failed. Check the repository folder and try again.');
    } finally {
      setPublishing(false);
      setProgress('');
    }
  };

  const handleExport = () => {
    const blob = new Blob([`${JSON.stringify(draft, null, 2)}\n`], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'portfolio-content.json';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    say('Backup JSON downloaded.');
  };

  const handleImport = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed: unknown = JSON.parse(String(reader.result));
        const raw =
          parsed && typeof parsed === 'object' && 'content' in parsed
            ? (parsed as { content: unknown }).content
            : parsed;
        const next = normalizeContent(raw);
        setDraft(next);
        setResult(null);
        setError('');
        say('JSON imported. Review the content, then publish.');
      } catch {
        say('That file is not valid JSON.');
      }
    };
    reader.onerror = () => say('Could not read that file.');
    reader.readAsText(file);
  };

  const handleReset = () => {
    if (!window.confirm('Discard your local draft and load the published content? This cannot be undone.')) return;
    const fresh = cloneContent(PUBLISHED);
    setDraft(fresh);
    setBaseHash(BASE_HASH);
    setResult(null);
    setError('');
    say('Draft reset to the published content.');
  };

  useEffect(() => {
    const now = Date.now();
    saveDraft({ baseHash, savedAt: now, content: draft });
    setSavedAt(now);
  }, [draft, baseHash]);

  useEffect(() => savePublishSettings(settings), [settings]);

  useEffect(() => {
    if (!conflict) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') keepDraft();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [conflict, draft]);

  const counts: Partial<Record<TabId, number>> = {
    papers: draft.papers.length,
    research: draft.research.length,
    journey: draft.journey.length,
    github: draft.github.repos.length,
    toolkit: draft.skills.length,
    recognition: draft.awards.length,
  };

  return (
    <div class="studio">
      <header class="studio-bar">
        <div class="studio-brand">
          <span class="studio-mark" aria-hidden="true">✦</span>
          <div>
            <strong>Orbit Studio</strong>
            <span>Manual content editor</span>
          </div>
        </div>
        <div class="studio-bar-actions">
          <span class={`studio-status${isDirty ? ' is-dirty' : ''}`} aria-live="polite">
            {isDirty ? `Draft saved ${savedAt ? formatTime(savedAt) : 'on this device'}` : 'Matches the published site'}
          </span>
          <a class="btn btn--ghost btn--sm" href={href('')} target="_blank" rel="noopener">
            <span>View site</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </header>

      <div class="studio-shell">
        <nav class="studio-tabs" aria-label="Studio sections">
          {TABS.map((item, index) => (
            <button
              key={item.id}
              type="button"
              class={`studio-tab${tab === item.id ? ' is-active' : ''}`}
              aria-current={tab === item.id ? 'page' : undefined}
              onClick={() => setTab(item.id)}
            >
              <span class="studio-tab-num">{String(index + 1).padStart(2, '0')}</span>
              <span>{item.label}</span>
              {typeof counts[item.id] === 'number' && <span class="studio-tab-count">{counts[item.id]}</span>}
            </button>
          ))}
          <div class="studio-tabs-foot">
            <p class={`studio-tabs-note${errors.length ? ' is-bad' : ''}`}>
              {errors.length === 0
                ? 'Everything looks ready to publish.'
                : `${errors.length} ${errors.length === 1 ? 'item needs' : 'items need'} attention before publishing.`}
            </p>
            <button type="button" class="studio-publish-link" onClick={() => setTab('publish')}>
              {isDirty ? 'Review & publish' : 'Publish & settings'} <span aria-hidden="true">→</span>
            </button>
          </div>
        </nav>

        <main class="studio-panel" id="main" tabIndex={-1}>
          {tab === 'profile' && <ProfileTab draft={draft} setDraft={setDraft} />}
          {tab === 'papers' && <PapersTab draft={draft} setDraft={setDraft} />}
          {tab === 'research' && <ResearchTab draft={draft} setDraft={setDraft} />}
          {tab === 'journey' && <JourneyTab draft={draft} setDraft={setDraft} />}
          {tab === 'github' && <GitHubTab draft={draft} setDraft={setDraft} />}
          {tab === 'toolkit' && <ToolkitTab draft={draft} setDraft={setDraft} />}
          {tab === 'recognition' && <RecognitionTab draft={draft} setDraft={setDraft} />}
          {tab === 'copy' && <CopyTab draft={draft} setDraft={setDraft} />}
          {tab === 'publish' && (
            <PublishTab
              draft={draft}
              setDraft={setDraft}
              settings={settings}
              setSettings={setSettings}
              publishing={publishing}
              progress={progress}
              error={error}
              result={result}
              onPublish={handlePublish}
              onExport={handleExport}
              onImportFile={handleImport}
              onReset={handleReset}
            />
          )}
        </main>
      </div>

      {conflict && (
        <div class="modal-backdrop">
          <div class="modal" role="dialog" aria-modal="true" aria-labelledby="conflict-title" aria-describedby="conflict-text">
            <p class="modal-kicker">Draft conflict</p>
            <h2 class="modal-title" id="conflict-title">This site changed since you started this draft.</h2>
            <p class="modal-text" id="conflict-text">
              Your saved draft on this device was based on an older version of the published content. Keep your draft to publish it on top of the current site, or load the newest published content and start again.
            </p>
            <div class="modal-actions">
              <button type="button" class="btn btn--ghost btn--sm" onClick={loadPublished}>
                <span>Load published content</span>
              </button>
              <button type="button" class="btn btn--ink btn--sm" onClick={keepDraft}>
                <span>Keep my draft</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {notice && <div class="studio-toast" role="status">{notice}</div>}
    </div>
  );
}
