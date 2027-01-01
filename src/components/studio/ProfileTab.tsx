import type { Profile, SocialLink, Stat } from '../../lib/types';
import { Area, Card, Input, ItemToolbar, MiniAdd, PanelHead, moveItem, type TabProps } from './fields';

type ProfileTextField = Exclude<keyof Profile, 'socials'>;

export default function ProfileTab({ draft, setDraft }: TabProps) {
  const { profile, meta, stats } = draft;

  const setProfile = (key: ProfileTextField, value: string) => {
    setDraft((current) => ({ ...current, profile: { ...current.profile, [key]: value } as Profile }));
  };
  const setMeta = (key: 'title' | 'description', value: string) => {
    setDraft((current) => ({ ...current, meta: { ...current.meta, [key]: value } }));
  };
  const setSocials = (updater: (list: SocialLink[]) => SocialLink[]) => {
    setDraft((current) => ({
      ...current,
      profile: { ...current.profile, socials: updater(current.profile.socials) },
    }));
  };
  const setStats = (updater: (list: Stat[]) => Stat[]) => {
    setDraft((current) => ({ ...current, stats: updater(current.stats) }));
  };

  const updateSocial = (index: number, patch: Partial<SocialLink>) => {
    setSocials((list) => list.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };
  const updateStat = (index: number, patch: Partial<Stat>) => {
    setStats((list) => list.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  return (
    <div class="panel">
      <PanelHead
        kicker="01 · Profile"
        title={<>Who you are, <em>in a few lines.</em></>}
        text="This tab controls the hero, the about section, your contact details, and the numbers card. Every field is plain text, so write it the way you would say it. To add a link to any long text, write [text](https://example.com)."
      />

      <Card title="Identity" subtitle="Shown in the hero, the Orbit Passport card, the footer, and the contact panel.">
        <div class="field-grid">
          <Input label="Full name" value={profile.name} onInput={(v) => setProfile('name', v)} placeholder="Your Name" />
          <Input label="Role" value={profile.role} onInput={(v) => setProfile('role', v)} placeholder="Aerospace Engineering Graduate Student" />
          <Input label="Focus" value={profile.focus} onInput={(v) => setProfile('focus', v)} placeholder="Astrodynamics & Trajectory Design" />
          <Input
            label="Focus chips"
            value={profile.kicker}
            onInput={(v) => setProfile('kicker', v)}
            placeholder="Astrodynamics · Trajectory Design · Space Mobility"
            hint="Chips under the hero buttons. Separate them with a dot (·), a bullet (•), or a pipe (|)."
          />
          <Input label="Location" value={profile.location} onInput={(v) => setProfile('location', v)} placeholder="Your University · Astrodynamics Lab" />
          <Input label="Email" type="email" value={profile.email} onInput={(v) => setProfile('email', v)} placeholder="you@example.com" />
          <Input label="Availability" value={profile.availability} onInput={(v) => setProfile('availability', v)} placeholder="Open to research collaborations" hint="Shown in the hero status pill and the Currently card." />
          <Input
            label="Resume link (optional)"
            value={profile.cvUrl}
            onInput={(v) => setProfile('cvUrl', v)}
            placeholder="cv.pdf or https://…"
            hint="Put a PDF in the public folder and write cv.pdf here, or paste a full link. Leave empty to hide the Resume button."
          />
        </div>
      </Card>

      <Card title="Hero" subtitle="The first screen. Short lines hit hardest.">
        <div class="field-grid">
          <Input
            label="Headline line 1"
            value={profile.heroLine1}
            onInput={(v) => setProfile('heroLine1', v)}
            placeholder="Orbits are"
            hint="Bold upright Helvetica. Keep it to 2–4 short words."
          />
          <Input
            label="Headline line 2"
            value={profile.heroLine2}
            onInput={(v) => setProfile('heroLine2', v)}
            placeholder="stories in motion."
            hint="Bold Helvetica. Keep it to 2–5 short words so it never wraps."
          />
          <Area label="Hero introduction" value={profile.heroIntro} onInput={(v) => setProfile('heroIntro', v)} rows={3} placeholder="One or two sentences about what you do and why it matters." />
        </div>
      </Card>

      <Card title="About" subtitle="The longer story, shown next to the Orbit Passport card.">
        <Area label="About summary" value={profile.summary} onInput={(v) => setProfile('summary', v)} rows={6} placeholder="Two or three sentences about your research, your path, and what you enjoy." />
      </Card>

      <Card title="Social links" subtitle="Shown in the About facts and the contact panel." tools={<MiniAdd label="Add link" onClick={() => setSocials((list) => [...list, { label: '', url: '' }])} />}>
        {profile.socials.length === 0 ? (
          <p class="empty-note">No social links yet. Add GitHub, Google Scholar, LinkedIn, ORCID, or anything else.</p>
        ) : (
          <div class="repeat-list">
            {profile.socials.map((social, index) => (
              <div class="repeat-item repeat-item--inline" key={index}>
                <div class="field-grid field-grid--social">
                  <Input label="Label" value={social.label} onInput={(v) => updateSocial(index, { label: v })} placeholder="GitHub" />
                  <Input label="URL" value={social.url} onInput={(v) => updateSocial(index, { url: v })} placeholder="https://github.com/your-username" mono />
                </div>
                <ItemToolbar
                  index={index}
                  total={profile.socials.length}
                  label="link"
                  onMove={(direction) => setSocials((list) => moveItem(list, index, index + direction))}
                  onRemove={() => setSocials((list) => list.filter((_, i) => i !== index))}
                />
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card title="Stats" subtitle="The dark numbers card in the Toolkit section." tools={<MiniAdd label="Add stat" onClick={() => setStats((list) => [...list, { value: '', suffix: '', label: '' }])} />}>
        {stats.length === 0 ? (
          <p class="empty-note">No stats yet. Try “5 papers”, “3 awards”, or “6 invited talks”.</p>
        ) : (
          <div class="repeat-list">
            {stats.map((stat, index) => (
              <div class="repeat-item repeat-item--inline" key={index}>
                <div class="field-grid field-grid--3 field-grid--grow">
                  <Input label="Value" value={stat.value} onInput={(v) => updateStat(index, { value: v })} placeholder="5" />
                  <Input label="Suffix" value={stat.suffix} onInput={(v) => updateStat(index, { suffix: v })} placeholder="+" />
                  <Input label="Label" value={stat.label} onInput={(v) => updateStat(index, { label: v })} placeholder="Papers & preprints" />
                </div>
                <ItemToolbar
                  index={index}
                  total={stats.length}
                  label="stat"
                  onMove={(direction) => setStats((list) => moveItem(list, index, index + direction))}
                  onRemove={() => setStats((list) => list.filter((_, i) => i !== index))}
                />
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card title="Page title & search description" subtitle="Used by browsers, search engines, and link previews. Leave a field empty to generate it from your profile.">
        <div class="field-grid">
          <Input label="Page title" value={meta.title} onInput={(v) => setMeta('title', v)} placeholder="Your Name — Astrodynamics & Trajectory Design" wide />
          <Area label="Search description" value={meta.description} onInput={(v) => setMeta('description', v)} rows={3} placeholder="One or two sentences about your work." />
        </div>
      </Card>
    </div>
  );
}
