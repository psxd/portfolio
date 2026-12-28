import type { JourneyItem } from '../../lib/types';
import { JOURNEY_TYPES } from '../../lib/content';
import { Area, Card, Input, ItemToolbar, Lines, MiniAdd, PanelHead, Select, moveItem, type TabProps } from './fields';

const pad2 = (value: number): string => String(value).padStart(2, '0');

export default function JourneyTab({ draft, setDraft }: TabProps) {
  const { journey } = draft;

  const setJourney = (updater: (list: JourneyItem[]) => JourneyItem[]) => {
    setDraft((current) => ({ ...current, journey: updater(current.journey) }));
  };
  const update = (index: number, patch: Partial<JourneyItem>) => {
    setJourney((list) => list.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };
  const add = () => {
    setJourney((list) => [
      ...list,
      {
        type: 'Experience',
        role: '',
        org: '',
        location: '',
        start: '',
        end: '',
        description: '',
        highlights: [],
      },
    ]);
  };

  return (
    <div className="panel">
      <PanelHead
        kicker="04 · Journey"
        title={<>A path, <em>in order.</em></>}
        text="Education, research roles, industry work, and teaching. Entries appear top to bottom along the animated timeline. Put the newest at the top, or tell the story oldest first — it is your call."
      />

      {journey.length === 0 && <p class="empty-note">No journey entries yet. Add your first degree or role.</p>}

      <div class="repeat-list">
        {journey.map((item, index) => (
          <Card
            key={index}
            title={`Entry ${pad2(index + 1)}${item.role ? ` — ${item.role}` : ''}`}
            tools={
              <>
                <span class={`journey-dot journey-dot--${item.type.toLowerCase()}`} aria-hidden="true"></span>
                <ItemToolbar
                  index={index}
                  total={journey.length}
                  label="journey entry"
                  onMove={(direction) => setJourney((list) => moveItem(list, index, index + direction))}
                  onRemove={() => setJourney((list) => list.filter((_, i) => i !== index))}
                />
              </>
            }
          >
            <div class="field-grid">
              <Select
                label="Type"
                value={item.type}
                onChange={(value) => update(index, { type: value })}
                options={JOURNEY_TYPES}
                hint="Sets the badge colour: Education is lavender, Research mint, Industry peach, Teaching butter."
              />
              <Input label="Role or degree" value={item.role} onInput={(v) => update(index, { role: v })} placeholder="Ph.D. in Aerospace Engineering" />
              <Input label="Organisation" value={item.org} onInput={(v) => update(index, { org: v })} placeholder="Your University" />
              <Input label="Location or lab" value={item.location} onInput={(v) => update(index, { location: v })} placeholder="Astrodynamics & Mission Design Lab" />
              <Input label="Start" value={item.start} onInput={(v) => update(index, { start: v })} placeholder="2023" />
              <Input label="End" value={item.end} onInput={(v) => update(index, { end: v })} placeholder="Present" hint="Write “Present” or “Expected 2027” for ongoing entries." />
              <Area label="Description" value={item.description} onInput={(v) => update(index, { description: v })} rows={3} placeholder="What did you work on? One or two sentences." />
              <Lines
                label="Highlights"
                value={item.highlights}
                onChange={(next) => update(index, { highlights: next })}
                rows={3}
                placeholder={'Thesis: …\nAward or result worth mentioning'}
                hint="One bullet per line. Two or three reads best."
              />
            </div>
          </Card>
        ))}
      </div>

      <MiniAdd label="Add journey entry" onClick={add} />
    </div>
  );
}
