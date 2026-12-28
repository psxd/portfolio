import type { SiteCopy } from '../../lib/types';
import { Area, Card, Input, PanelHead, type TabProps } from './fields';

type GroupKey = keyof SiteCopy;

interface FieldDef {
  key: string;
  label: string;
  long?: boolean;
  hint?: string;
}

const GROUPS: Array<{ key: GroupKey; title: string; subtitle: string; fields: FieldDef[] }> = [
  {
    key: 'header',
    title: 'Header',
    subtitle: 'The top bar and the mobile menu.',
    fields: [
      { key: 'cta', label: 'Header button' },
      { key: 'ctaSub', label: 'Header button on paper pages' },
      { key: 'subAllPapers', label: 'Paper page link: all papers' },
      { key: 'subAbout', label: 'Paper page link: about' },
      { key: 'mobileKicker', label: 'Mobile menu small line' },
    ],
  },
  {
    key: 'hero',
    title: '01 · Hero (About)',
    subtitle: 'The first screen.',
    fields: [
      { key: 'topline', label: 'Section label' },
      { key: 'idLabel', label: 'Volume label' },
      { key: 'scroll', label: 'Scroll hint' },
      { key: 'primaryCta', label: 'Main button' },
      { key: 'secondaryCta', label: 'Second button' },
    ],
  },
  {
    key: 'papers',
    title: '02 · Papers header',
    subtitle: 'Header text above the paper list.',
    fields: [
      { key: 'topline', label: 'Section label' },
      { key: 'title', label: 'Heading' },
      { key: 'lead', label: 'Intro text', long: true },
      { key: 'empty', label: 'Text when a filter has no papers' },
    ],
  },
  {
    key: 'research',
    title: '03 · Research header',
    subtitle: 'Header text and the last card in the research strip.',
    fields: [
      { key: 'topline', label: 'Section label' },
      { key: 'title', label: 'Heading' },
      { key: 'lead', label: 'Intro text', long: true },
      { key: 'outroKicker', label: 'Last card small label' },
      { key: 'outroTitle', label: 'Last card heading', long: true },
      { key: 'outroCta', label: 'Last card button' },
      { key: 'railHint', label: 'Swipe hint' },
    ],
  },
  {
    key: 'journey',
    title: '04 · Journey header',
    subtitle: 'Left column of the Journey section.',
    fields: [
      { key: 'topline', label: 'Section label' },
      { key: 'title', label: 'Heading' },
      { key: 'lead', label: 'Intro text', long: true },
      { key: 'quote', label: 'Quote', long: true },
      { key: 'empty', label: 'Text when there are no entries' },
    ],
  },
  {
    key: 'toolkit',
    title: '05 · Toolkit header',
    subtitle: 'Header text and the card titles in the Toolkit section.',
    fields: [
      { key: 'topline', label: 'Section label' },
      { key: 'title', label: 'Heading' },
      { key: 'lead', label: 'Intro text', long: true },
      { key: 'skillsKicker', label: 'Skills card small label' },
      { key: 'skillsTitle', label: 'Skills card heading' },
      { key: 'awardsKicker', label: 'Awards card small label' },
      { key: 'awardsTitle', label: 'Awards card heading' },
      { key: 'noteKicker', label: 'Note card small label' },
      { key: 'noteCta', label: 'Note card button' },
    ],
  },
  {
    key: 'github',
    title: '06 · GitHub header',
    subtitle: 'Header text and the profile card.',
    fields: [
      { key: 'topline', label: 'Section label' },
      { key: 'title', label: 'Heading' },
      { key: 'lead', label: 'Intro text', long: true },
      { key: 'cardTag', label: 'Profile card small label' },
      { key: 'visitCta', label: 'Profile card button' },
      { key: 'empty', label: 'Text when there are no repositories' },
    ],
  },
  {
    key: 'contact',
    title: '07 · Contact header',
    subtitle: 'Contact panel text and buttons.',
    fields: [
      { key: 'eyebrow', label: 'Small label' },
      { key: 'title', label: 'Heading' },
      { key: 'text', label: 'Text', long: true },
      { key: 'emailCta', label: 'Email button' },
      { key: 'copyCta', label: 'Copy email button' },
      { key: 'cvCta', label: 'CV button' },
      { key: 'emailLabel', label: 'Email row label' },
      { key: 'sideLabel', label: 'Social links label' },
    ],
  },
  {
    key: 'footer',
    title: 'Footer',
    subtitle: 'The footer bar and the brand line.',
    fields: [
      { key: 'brandSub', label: 'Brand small line' },
      { key: 'note', label: 'Footer note' },
    ],
  },
  {
    key: 'paper',
    title: 'Paper pages',
    subtitle: 'Labels and headings on every paper page.',
    fields: [
      { key: 'back', label: 'Back link' },
      { key: 'readPdf', label: 'PDF button' },
      { key: 'tocLabel', label: 'Contents label' },
      { key: 'abstractKicker', label: 'Abstract small label' },
      { key: 'abstractHeading', label: 'Abstract heading' },
      { key: 'findingsKicker', label: 'Findings small label' },
      { key: 'findingsHeading', label: 'Findings heading' },
      { key: 'linksKicker', label: 'Links small label' },
      { key: 'linksHeading', label: 'Links heading' },
      { key: 'pdfCardTitle', label: 'PDF card title' },
      { key: 'localFile', label: 'Local file note' },
      { key: 'citeKicker', label: 'Cite small label' },
      { key: 'citeHeading', label: 'Cite heading' },
      { key: 'plainText', label: 'Plain text label' },
      { key: 'bibtex', label: 'BibTeX label' },
      { key: 'prevLabel', label: 'Previous paper link' },
      { key: 'nextLabel', label: 'Next paper link' },
    ],
  },
];

export default function CopyTab({ draft, setDraft }: TabProps) {
  const setValue = (group: GroupKey, key: string, value: string) => {
    setDraft((current) => ({
      ...current,
      copy: {
        ...current.copy,
        [group]: { ...current.copy[group], [key]: value },
      },
    }));
  };

  return (
    <div class="panel">
      <PanelHead
        kicker="Section text"
        title={<>Section headers and <em>fixed words.</em></>}
        text="Change the headings, intro lines, labels, and buttons that are not part of a paper or card. Leave a field empty to use the default text."
      />

      {GROUPS.map((group) => (
        <Card title={group.title} subtitle={group.subtitle}>
          <div class="field-grid">
            {group.fields.map((field) => {
              const value = String((draft.copy[group.key] as Record<string, string>)[field.key] ?? '');
              return field.long ? (
                <Area
                  label={field.label}
                  value={value}
                  rows={3}
                  onInput={(next) => setValue(group.key, field.key, next)}
                />
              ) : (
                <Input
                  label={field.label}
                  value={value}
                  onInput={(next) => setValue(group.key, field.key, next)}
                />
              );
            })}
          </div>
        </Card>
      ))}
    </div>
  );
}
