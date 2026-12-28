import type { Award, SkillGroup } from '../../lib/types';
import { Card, Input, ItemToolbar, Lines, MiniAdd, PanelHead, moveItem, type TabProps } from './fields';

const pad2 = (value: number): string => String(value).padStart(2, '0');

export function ToolkitTab({ draft, setDraft }: TabProps) {
  const { skills } = draft;

  const setSkills = (updater: (list: SkillGroup[]) => SkillGroup[]) => {
    setDraft((current) => ({ ...current, skills: updater(current.skills) }));
  };
  const update = (index: number, patch: Partial<SkillGroup>) => {
    setSkills((list) => list.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };
  const add = () => setSkills((list) => [...list, { category: '', items: [] }]);

  return (
    <div class="panel">
      <PanelHead
        kicker="Toolkit"
        title={<>Instruments of <em>the trade.</em></>}
        text="Group your languages, tools, and methods. Each group becomes a row of chips inside the light bento card on the home page, coloured from the pastel palette."
      />

      {skills.length === 0 && <p class="empty-note">No skill groups yet. Add one, such as “Languages” or “Astro tools”.</p>}

      <div class="repeat-list">
        {skills.map((group, index) => (
          <Card
            key={index}
            title={`Group ${pad2(index + 1)}${group.category ? ` — ${group.category}` : ''}`}
            tools={
              <>
                <ItemToolbar
                  index={index}
                  total={skills.length}
                  label="skill group"
                  onMove={(direction) => setSkills((list) => moveItem(list, index, index + direction))}
                  onRemove={() => setSkills((list) => list.filter((_, i) => i !== index))}
                />
              </>
            }
          >
            <div class="field-grid">
              <Input
                label="Category"
                value={group.category}
                onInput={(v) => update(index, { category: v })}
                placeholder="Languages"
                hint="Shown as a small label above the chips."
              />
              <div class="field field--wide">
                <Lines
                  label="Items"
                  value={group.items}
                  onChange={(next) => update(index, { items: next })}
                  rows={4}
                  placeholder={'Python\nJulia\nMATLAB'}
                  hint="One tool or skill per line."
                />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <MiniAdd label="Add skill group" onClick={add} />
    </div>
  );
}

export function RecognitionTab({ draft, setDraft }: TabProps) {
  const { awards } = draft;

  const setAwards = (updater: (list: Award[]) => Award[]) => {
    setDraft((current) => ({ ...current, awards: updater(current.awards) }));
  };
  const update = (index: number, patch: Partial<Award>) => {
    setAwards((list) => list.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };
  const add = () => setAwards((list) => [...list, { title: '', org: '', year: '' }]);

  return (
    <div class="panel">
      <PanelHead
        kicker="Recognition"
        title={<>A few <em>nice nods.</em></>}
        text="Awards, fellowships, and honours. They appear as a compact list in the bento card on the home page."
      />

      {awards.length === 0 && <p class="empty-note">No awards yet. Add a paper award, fellowship, or teaching honour.</p>}

      <Card
        title="Awards & honours"
        tools={<MiniAdd label="Add award" onClick={add} />}
      >
        {awards.length === 0 ? null : (
          <div class="repeat-list">
            {awards.map((award, index) => (
              <div class="repeat-item" key={index}>
                <div class="repeat-item-head">
                  <span class="repeat-item-tag">Award {pad2(index + 1)}</span>
                  <ItemToolbar
                    index={index}
                    total={awards.length}
                    label="award"
                    onMove={(direction) => setAwards((list) => moveItem(list, index, index + direction))}
                    onRemove={() => setAwards((list) => list.filter((_, i) => i !== index))}
                  />
                </div>
                <div class="field-grid field-grid--3">
                  <Input label="Title" value={award.title} onInput={(v) => update(index, { title: v })} placeholder="Best Student Paper Award" />
                  <Input label="Organisation" value={award.org} onInput={(v) => update(index, { org: v })} placeholder="Conference or university" />
                  <Input label="Year" value={award.year} onInput={(v) => update(index, { year: v })} placeholder="2025" />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
