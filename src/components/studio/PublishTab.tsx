import { validateContent } from '../../lib/content';
import type { PublishSettings } from '../../lib/persist';
import type { PublishResult } from '../../lib/publish';
import { Card, Input, PanelHead, type TabProps } from './fields';

export interface PublishTabProps extends TabProps {
  settings: PublishSettings;
  setSettings: (updater: (current: PublishSettings) => PublishSettings) => void;
  publishing: boolean;
  progress: string;
  error: string;
  result: PublishResult | null;
  onPublish: () => void;
  onExport: () => void;
  onImportFile: (file: File) => void;
  onReset: () => void;
}

export default function PublishTab(props: PublishTabProps) {
  const { draft, settings, setSettings, publishing, progress, error, result } = props;
  const errors = validateContent(draft);
  const ready = errors.length === 0 && !publishing;
  const setField = (key: keyof PublishSettings, value: string) => {
    setSettings((current) => ({ ...current, [key]: value }));
  };

  return (
    <div class="panel">
      <PanelHead
        kicker="Publish & settings"
        title={<>From draft to <em>live site.</em></>}
        text="Your edits save automatically as a draft on this device. Saving updates the local site that is running now and the content file in your local repository folder. Commit and push with git to update GitHub Pages."
      />

      <div class="publish-grid">
        <Card title="1 · Local repository" subtitle="Folder where your portfolio project lives on this computer. These details stay on this device.">
          <div class="field-grid">
            <Input
              label="Repository folder"
              value={settings.target}
              onInput={(v) => setField('target', v)}
              placeholder="/Users/pradosh/Documents/GitHub/portfolio"
              mono
              hint="Full path to the local project folder."
            />
            <Input
              label="Content file path"
              value={settings.path}
              onInput={(v) => setField('path', v)}
              placeholder="src/data/content.json"
              mono
              hint="Relative to the repository folder. Keep this as src/data/content.json."
            />
          </div>
        </Card>

        <Card title="2 · Review & save" subtitle="Saving writes your content file into the running local site and the repository folder. It needs the local dev server.">
          <div class={`validation-box${errors.length === 0 ? ' is-ok' : ''}`}>
            {errors.length === 0 ? (
              <p class="validation-title"><span aria-hidden="true">✓</span> Content looks good.</p>
            ) : (
              <>
                <p class="validation-title"><span aria-hidden="true">!</span> Fix {errors.length} {errors.length === 1 ? 'item' : 'items'} before saving</p>
                <ul class="validation-list">
                  {errors.map((message, index) => <li key={index}>{message}</li>)}
                </ul>
              </>
            )}
          </div>

          <div class="publish-actions">
            <button type="button" class="btn btn--ink" disabled={!ready} onClick={props.onPublish}>
              <span>{publishing ? 'Saving…' : 'Save to repository'}</span>
              {!publishing && (
                <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M8 12V4M4 7.5 8 3.5l4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              )}
            </button>
            {publishing && progress && <span class="publish-progress" role="status">{progress}</span>}
          </div>

          {error && <p class="error-box" role="alert">{error}</p>}

          {result && (
            <div class="result-box" role="status">
              <strong>Saved to the local site and your local repository.</strong>
              {result.localFile && <span>Local site: {result.localFile}</span>}
              <span>Repository: {result.file}</span>
              <span>Reload the local site to see the new content. Next: commit and push with git. GitHub Pages rebuilds the site in a minute or two.</span>
              <span class="result-links">
                <a class="link-inline" href={`file://${result.file}`} target="_blank" rel="noopener noreferrer">Open the file ↗</a>
              </span>
            </div>
          )}

          <p class="field-hint panel-foot-hint">
            Saving works only while the studio runs locally with <strong>npm run dev</strong> at http://127.0.0.1:4321/studio. On the deployed GitHub Pages site there is no local server, so the save button cannot write files on your computer.
          </p>
        </Card>
      </div>

      <Card title="3 · Backup & reset" subtitle="Keep a copy of your content, move it to another browser, or start again from the saved version.">
        <div class="backup-actions">
          <button type="button" class="btn btn--ghost btn--sm" onClick={props.onExport}>
            <span>Export JSON</span>
          </button>
          <label class="btn btn--ghost btn--sm file-btn">
            <span>Import JSON</span>
            <input
              type="file"
              accept="application/json,.json"
              onChange={(event) => {
                const input = event.currentTarget as HTMLInputElement;
                const file = input.files?.[0];
                if (file) props.onImportFile(file);
                input.value = '';
              }}
            />
          </label>
          <button type="button" class="btn btn--ghost btn--sm" onClick={props.onReset}>
            <span>Reset to published</span>
          </button>
        </div>
        <p class="field-hint panel-foot-hint">
          Export downloads a JSON file of everything on this site. Import loads a JSON file into your draft so you can review it and save it. Reset discards this draft and loads the published content.
        </p>
      </Card>
    </div>
  );
}
