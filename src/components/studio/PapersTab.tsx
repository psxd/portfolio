import { h } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import type { Paper } from '../../lib/types';
import { href, resolveHref } from '../../lib/content';
import { uploadPaperPdf } from '../../lib/publish';
import { Area, Card, Check, Input, ItemToolbar, Lines, MiniAdd, PanelHead, Select, moveItem, type TabProps } from './fields';

const STATUS_OPTIONS = ['Published', 'Conference', 'Under review', 'Preprint', 'Submitted'];
const pad2 = (value: number): string => String(value).padStart(2, '0');

/** Commit a new URL number only on blur or Enter, and only when it is free. */
function PaperIdField(props: { paper: Paper; papers: Paper[]; onCommit: (nextId: number) => void }) {
  const [text, setText] = useState(String(props.paper.id));
  const [error, setError] = useState('');

  const commit = () => {
    const parsed = parseInt(text.replace(/[^\d]/g, ''), 10);
    if (!Number.isFinite(parsed) || parsed < 1) {
      setError('Use a whole number of 1 or more.');
      return;
    }
    if (parsed === props.paper.id) {
      setError('');
      return;
    }
    if (props.papers.some((item) => item !== props.paper && item.id === parsed)) {
      setError(`Paper ${parsed} already uses this number.`);
      return;
    }
    setError('');
    props.onCommit(parsed);
  };

  return (
    <label class="field">
      <span class="field-label">URL number</span>
      {h('input', {
        class: 'input input--mono',
        type: 'text',
        inputmode: 'numeric',
        value: text,
        autocomplete: 'off',
        onInput: (event: Event) => {
          setText((event.currentTarget as HTMLInputElement).value);
          setError('');
        },
        onBlur: commit,
        onKeyDown: (event: KeyboardEvent) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            commit();
          }
        },
      })}
      <span class={`field-hint${error ? ' field-hint--error' : ''}`}>
        {error || `Clean address: /paper${props.paper.id || '?'}. Keep it stable after you share the link.`}
      </span>
    </label>
  );
}

/** Keep the typed text local so spaces and commas stay exactly where the user puts them. */
function TagsField(props: { paper: Paper; onChange: (tags: string[]) => void }) {
  const [text, setText] = useState(props.paper.tags.join(', '));

  return (
    <label class="field field--wide">
      <span class="field-label">Tags</span>
      {h('input', {
        class: 'input',
        type: 'text',
        value: text,
        placeholder: 'Low-thrust, Cislunar dynamics, Optimal control',
        autocomplete: 'off',
        onInput: (event: Event) => {
          const next = (event.currentTarget as HTMLInputElement).value;
          setText(next);
          props.onChange(next.split(',').map((tag) => tag.trim()));
        },
      })}
      <span class="field-hint">Separate tags with commas. Up to three appear on the home page row.</span>
    </label>
  );
}

export default function PapersTab({ draft, setDraft }: TabProps) {
  const { papers } = draft;
  const [selectedId, setSelectedId] = useState<number | null>(() => papers[0]?.id ?? null);
  const selected = papers.find((paper) => paper.id === selectedId) ?? papers[0] ?? null;

  useEffect(() => {
    if (selectedId !== null && !papers.some((paper) => paper.id === selectedId)) {
      setSelectedId(papers[0]?.id ?? null);
    }
  }, [papers, selectedId]);

  const setPapers = (updater: (list: Paper[]) => Paper[]) => {
    setDraft((current) => ({ ...current, papers: updater(current.papers) }));
  };

  /* Update by object identity, not by id, so duplicate or freshly typed ids cannot patch the wrong paper. */
  const updatePaper = (paper: Paper, patch: Partial<Paper>) => {
    setPapers((list) => list.map((item) => (item === paper ? { ...item, ...patch } : item)));
  };

  const addPaper = () => {
    const nextId = papers.reduce((max, paper) => Math.max(max, Number.isInteger(paper.id) ? paper.id : 0), 0) + 1;
    const paper: Paper = {
      id: nextId,
      title: '',
      authors: draft.profile.name,
      venue: '',
      doiUrl: '',
      year: String(new Date().getFullYear()),
      status: 'Published',
      tags: [],
      contentHeading: '',
      content: '',
      references: [],
      pdfUrl: '',
      featured: false,
    };
    setPapers((list) => [...list, paper]);
    setSelectedId(nextId);
  };

  const removePaper = (paper: Paper) => {
    const name = paper.title || `Paper ${paper.id}`;
    if (!window.confirm(`Delete “${name}”? Its page /paper${paper.id} will disappear after the next publish.`)) return;
    setPapers((list) => list.filter((item) => item !== paper));
  };

  const [uploadingId, setUploadingId] = useState<number | null>(null);
  const [pdfError, setPdfError] = useState('');

  const handlePdfUpload = async (paper: Paper, file: File | undefined) => {
    if (!file) return;
    setPdfError('');
    setUploadingId(paper.id);
    try {
      const result = await uploadPaperPdf(paper.id, file);
      updatePaper(paper, { pdfUrl: result.url });
    } catch (caught) {
      setPdfError(caught instanceof Error ? caught.message : 'Could not upload the PDF.');
    } finally {
      setUploadingId(null);
    }
  };

  const previewHref = selected && Number.isInteger(selected.id) && selected.id > 0 ? href(`paper${selected.id}`) : '';

  return (
    <div class="panel">
      <PanelHead
        kicker="02 · Papers"
        title={<>One page for <em>every paper.</em></>}
        text="Each paper gets a clean address such as /paper1. Upload a PDF or write the paper text. When a visitor clicks the paper, they see only the PDF or that text. The URL number stays the same when you reorder papers, so old links keep working."
      />

      <div class="papers-workspace">
        <aside class="papers-nav" aria-label="Paper list">
          <div class="papers-nav-head">
            <span>{papers.length} {papers.length === 1 ? 'paper' : 'papers'}</span>
            <MiniAdd label="Add paper" onClick={addPaper} />
          </div>
          {papers.length === 0 ? (
            <p class="empty-note">No papers yet. Add your first paper to create its page.</p>
          ) : (
            <ul class="papers-nav-list">
              {papers.map((paper, index) => (
                <li class={`papers-nav-item${selected?.id === paper.id ? ' is-active' : ''}`} key={`${paper.id}-${index}`}>
                  <button
                    type="button"
                    class="papers-nav-select"
                    onClick={() => setSelectedId(paper.id)}
                    aria-current={selected?.id === paper.id ? 'true' : undefined}
                  >
                    <span class="papers-nav-num">{pad2(Number.isInteger(paper.id) && paper.id > 0 ? paper.id : 0)}</span>
                    <span class="papers-nav-text">
                      <strong>{paper.title || 'Untitled paper'}</strong>
                      <small>{paper.year || 'No year'} · {paper.status || 'No status'}</small>
                    </span>
                  </button>
                  <ItemToolbar
                    index={index}
                    total={papers.length}
                    label="paper"
                    onMove={(direction) => setPapers((list) => moveItem(list, index, index + direction))}
                    onRemove={() => removePaper(paper)}
                  />
                </li>
              ))}
            </ul>
          )}
        </aside>

        <div class="papers-edit">
          {selected ? (
            <>
              <div class="papers-edit-bar">
                <span class="papers-edit-tag">
                  Editing paper {pad2(Number.isInteger(selected.id) && selected.id > 0 ? selected.id : 0)}
                </span>
                {previewHref && (
                  <a class="mini-link" href={previewHref} target="_blank" rel="noopener">
                    Open /paper{selected.id} <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>

              <Card title="Paper details">
                <div class="field-grid">
                  <Input label="Title" value={selected.title} onInput={(v) => updatePaper(selected, { title: v })} placeholder="Paper title" wide />
                  <Input
                    label="Authors"
                    value={selected.authors}
                    onInput={(v) => updatePaper(selected, { authors: v })}
                    placeholder="Your Name, Co-author A"
                    wide
                    hint="Write authors in citation order, separated by commas."
                  />
                  <Input label="Venue / journal" value={selected.venue} onInput={(v) => updatePaper(selected, { venue: v })} placeholder="Journal of Guidance, Control, and Dynamics" />
                  <Input
                    label="DOI link"
                    value={selected.doiUrl}
                    onInput={(v) => updatePaper(selected, { doiUrl: v })}
                    placeholder="https://doi.org/10.2514/1.G000000"
                    wide
                    hint="Optional. Paste a DOI link or a DOI such as 10.2514/1.G000000. It appears under the journal name on the paper page."
                  />
                  <Input label="Year" value={selected.year} onInput={(v) => updatePaper(selected, { year: v })} placeholder="2026" />
                  <Select
                    label="Status"
                    value={selected.status}
                    onChange={(v) => updatePaper(selected, { status: v })}
                    options={STATUS_OPTIONS}
                    suggestions
                    hint="Pick a common status or type your own. Used for the coloured pill and the filter buttons on the home page."
                  />
                  <PaperIdField
                    key={`${selected.id}-${papers.indexOf(selected)}`}
                    paper={selected}
                    papers={papers}
                    onCommit={(nextId) => {
                      updatePaper(selected, { id: nextId });
                      setSelectedId(nextId);
                    }}
                  />
                  <TagsField
                    key={`${selected.id}-${papers.indexOf(selected)}-tags`}
                    paper={selected}
                    onChange={(tags) => updatePaper(selected, { tags })}
                  />
                  <div class="field--wide">
                    <Check
                      label="Feature this paper"
                      checked={selected.featured}
                      onChange={(checked) => updatePaper(selected, { featured: checked })}
                      hint="Adds a small “Featured” mark on the home page row."
                    />
                  </div>
                </div>
              </Card>

              <Card
                title="Paper PDF"
                subtitle="Upload the PDF for this paper. It is saved in public/pdfs and hosted at /pdfs/paper-1-ab12cd34.pdf. The paper page (for example /paper1) then shows only this PDF. Upload again to replace it."
              >
                {selected.pdfUrl ? (
                  <div class="pdf-current">
                    <a class="mini-link" href={resolveHref(selected.pdfUrl)} target="_blank" rel="noopener">
                      Open PDF link <span aria-hidden="true">↗</span>
                    </a>
                    <code class="pdf-url">{selected.pdfUrl}</code>
                    <button
                      type="button"
                      class="btn btn--ghost btn--sm"
                      onClick={() => updatePaper(selected, { pdfUrl: '' })}
                      disabled={uploadingId === selected.id}
                    >
                      <span>Remove PDF</span>
                    </button>
                  </div>
                ) : (
                  <p class="empty-note">No PDF yet for this paper.</p>
                )}
                <label class="field pdf-upload">
                  <span class="field-label">{selected.pdfUrl ? 'Replace PDF' : 'Upload PDF'}</span>
                  <input
                    class="input"
                    type="file"
                    accept="application/pdf,.pdf"
                    disabled={uploadingId === selected.id}
                    onChange={(event) => {
                      const input = event.currentTarget as HTMLInputElement;
                      void handlePdfUpload(selected, input.files?.[0]);
                      input.value = '';
                    }}
                  />
                  <span class={`field-hint${pdfError ? ' field-hint--error' : ''}`}>
                    {uploadingId === selected.id
                      ? 'Uploading the PDF…'
                      : pdfError || 'PDF only, up to 25 MB. Saving and uploading PDFs works while the site runs with "npm run dev". Publish copies the PDF into the repository.'}
                  </span>
                </label>
              </Card>

              <Card
                title="Paper content"
                subtitle="The text shown on the paper page when no PDF is uploaded. Line breaks and blank lines appear as you type them. It also appears in the cursor preview card and in link previews."
              >
                <div class="field-grid">
                  <Input
                    label="Content heading"
                    value={selected.contentHeading}
                    onInput={(v) => updatePaper(selected, { contentHeading: v })}
                    placeholder="Overview"
                    wide
                    hint="Shown above the paper content. Leave empty for no heading."
                  />
                  <Area label="Content" value={selected.content} onInput={(v) => updatePaper(selected, { content: v })} rows={7} placeholder="Write the paper content here. Add links with [text](https://example.com)." />
                  <Lines
                    label="References"
                    value={selected.references}
                    onChange={(next) => updatePaper(selected, { references: next })}
                    rows={4}
                    placeholder={'[1] Author, A. (2025). Paper title. Journal.'}
                    hint="One reference per line. Shown in a separate References section at the end of the paper page."
                  />
                </div>
              </Card>
            </>
          ) : (
            <div class="empty-note">Select a paper on the left, or add a new one.</div>
          )}
        </div>
      </div>
    </div>
  );
}
