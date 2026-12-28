import type { GlyphName, Pastel, ResearchArea } from '../../lib/types';
import { GLYPHS, PASTELS } from '../../lib/content';
import { Area, Card, Input, ItemToolbar, Lines, MiniAdd, PanelHead, Select, moveItem, type TabProps } from './fields';

const pad2 = (value: number): string => String(value).padStart(2, '0');

export default function ResearchTab({ draft, setDraft }: TabProps) {
  const { research } = draft;

  const setResearch = (updater: (list: ResearchArea[]) => ResearchArea[]) => {
    setDraft((current) => ({ ...current, research: updater(current.research) }));
  };
  const update = (index: number, patch: Partial<ResearchArea>) => {
    setResearch((list) => list.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };
  const add = () => {
    setResearch((list) => [
      ...list,
      {
        title: '',
        kicker: '',
        description: '',
        questions: [],
        color: PASTELS[list.length % PASTELS.length] as Pastel,
        glyph: GLYPHS[list.length % GLYPHS.length] as GlyphName,
      },
    ]);
  };

  return (
    <div class="panel">
      <PanelHead
        kicker="03 · Research"
        title={<>The threads you <em>pull on.</em></>}
        text="These cards form the horizontal, scroll-driven Research section on the home page. Four or five cards work best. Each card gets a pastel-blue tint from its place in the row, a line-art glyph, and up to two or three guiding questions."
      />

      {research.length === 0 && (
        <p class="empty-note">No research cards yet. Add a thread to start the section.</p>
      )}

      <div class="repeat-list">
        {research.map((item, index) => (
          <Card
            key={index}
            title={`Thread ${pad2(index + 1)}${item.title ? ` — ${item.title}` : ''}`}
            tools={
              <>
                <ItemToolbar
                  index={index}
                  total={research.length}
                  label="research card"
                  onMove={(direction) => setResearch((list) => moveItem(list, index, index + direction))}
                  onRemove={() => setResearch((list) => list.filter((_, i) => i !== index))}
                />
              </>
            }
          >
            <div class="field-grid">
              <Input label="Title" value={item.title} onInput={(v) => update(index, { title: v })} placeholder="Cislunar & Multi-Body Dynamics" />
              <Input label="Kicker" value={item.kicker} onInput={(v) => update(index, { kicker: v })} placeholder="Gravity's backstage" hint="A short poetic label at the top of the card." />
              <Area label="Description" value={item.description} onInput={(v) => update(index, { description: v })} rows={4} placeholder="Two or three sentences about the problem and your approach." />
              <Lines
                label="Guiding questions"
                value={item.questions}
                onChange={(next) => update(index, { questions: next })}
                rows={3}
                placeholder={'First question?\nSecond question?'}
                hint="One question per line. Up to two looks cleanest in the card."
              />
              <Select
                label="Glyph"
                value={item.glyph}
                onChange={(value) => update(index, { glyph: value as GlyphName })}
                options={GLYPHS.map((glyph) => ({ value: glyph, label: glyph[0].toUpperCase() + glyph.slice(1) }))}
                hint="A small line-art animation in the card corner."
              />
            </div>
          </Card>
        ))}
      </div>

      <MiniAdd label="Add research card" onClick={add} />
      {research.length === 4 && <p class="field-hint panel-foot-hint">Four cards fill the pinned horizontal section nicely on most screens.</p>}
    </div>
  );
}
