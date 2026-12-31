import rawContent from '../data/content.json';
import type {
  Award,
  Content,
  GithubInfo,
  GlyphName,
  JourneyItem,
  Paper,
  Pastel,
  Profile,
  ResearchArea,
  SiteCopy,
  SkillGroup,
  Stat,
} from './types';

/** Default text for section headers and fixed labels. Studio edits override these. */
export const DEFAULT_COPY: SiteCopy = {
  header: {
    cta: "Let's talk",
    ctaSub: 'Get in touch',
    subAllPapers: 'All papers',
    subAbout: 'About',
    mobileKicker: 'Navigate the orbit',
  },
  hero: {
    topline: 'About',
    idLabel: 'Portfolio',
    scroll: 'Scroll to explore',
    primaryCta: 'Read the papers',
    secondaryCta: 'Get in touch',
  },
  papers: {
    topline: 'Papers',
    title: 'Selected papers.',
    lead: 'Journal articles, conference papers, and preprints. Every paper has its own page with the abstract, key findings, and a ready-to-copy citation.',
    empty: 'No papers in this group yet.',
  },
  research: {
    topline: 'Projects',
    title: 'Projects in orbit.',
    lead: 'Work I have built: tools, solvers, and studies. Each project pairs a real mission problem with code and papers you can read.',
    outroKicker: 'Next orbit',
    outroTitle: 'Curious how these projects turn into papers?',
    outroCta: 'Browse the papers',
    railHint: 'Drag or scroll to pan',
  },
  journey: {
    topline: 'Journey',
    title: 'A path, not a line.',
    lead: 'From the first orbital mechanics lecture to the current research problem. Here is where I studied, what I built, and what I am working on now.',
    quote: '“The best trajectory is the one you can explain on a napkin.”',
    empty: 'Journey entries will appear here once they are added in the studio.',
  },
  toolkit: {
    topline: 'Toolkit',
    title: 'Instruments of the trade.',
    lead: 'The languages, tools, and methods I reach for when an orbit refuses to behave.',
    skillsKicker: 'Capabilities',
    skillsTitle: 'Tools that turn equations into trajectories.',
    awardsKicker: 'Recognition',
    awardsTitle: 'A few nice nods.',
    noteKicker: 'Currently',
    noteCta: 'Start a conversation',
  },
  github: {
    topline: 'GitHub · Open source',
    title: 'Code in the open.',
    lead: 'Solvers, notebooks, and small tools I use in my own research. Fork them, open an issue, or send a better idea.',
    cardTag: 'GitHub profile',
    visitCta: 'Visit GitHub',
    empty: 'Repositories will appear here once they are added in the studio.',
  },
  contact: {
    eyebrow: '07 — Contact',
    title: 'Have an orbit worth chasing?',
    text: 'I am always glad to hear about hard trajectory problems, research collaborations, and talks. Send a note and I will reply within a few days.',
    emailCta: 'Email me',
    copyCta: 'Copy email',
    cvCta: 'View CV',
    emailLabel: 'Direct line',
    sideLabel: 'Find me elsewhere',
  },
  footer: {
    brandSub: 'Astrodynamics',
    note: 'Made with orbital mechanics & strong coffee.',
  },
  paper: {
    back: 'All papers',
    readPdf: 'Read the PDF',
    tocLabel: 'On this page',
    abstractKicker: '01 — Overview',
    abstractHeading: 'Abstract',
    findingsKicker: '02 — Results',
    findingsHeading: 'Key findings',
    linksKicker: '03 — Explore',
    linksHeading: 'Read & links',
    pdfCardTitle: 'PDF',
    localFile: 'Local file',
    citeKicker: '04 — Reuse',
    citeHeading: 'Cite this paper',
    plainText: 'Plain text',
    bibtex: 'BibTeX',
    prevLabel: '← Previous paper',
    nextLabel: 'Next paper →',
  },
};

/** Read one copy group from raw JSON, using the default for each missing value. */
const copyGroup = <G extends Record<string, string>>(value: unknown, defaults: G): G => {
  const raw = asObject(value);
  const out = { ...defaults };
  for (const key of Object.keys(defaults) as Array<keyof G>) {
    const next = text(raw[key as string]).trim();
    if (next) out[key] = next as G[keyof G];
  }
  return out;
};

export function normalizeCopy(value: unknown): SiteCopy {
  const raw = asObject(value);
  return {
    header: copyGroup(raw.header, DEFAULT_COPY.header),
    hero: copyGroup(raw.hero, DEFAULT_COPY.hero),
    papers: copyGroup(raw.papers, DEFAULT_COPY.papers),
    research: copyGroup(raw.research, DEFAULT_COPY.research),
    journey: copyGroup(raw.journey, DEFAULT_COPY.journey),
    toolkit: copyGroup(raw.toolkit, DEFAULT_COPY.toolkit),
    github: copyGroup(raw.github, DEFAULT_COPY.github),
    contact: copyGroup(raw.contact, DEFAULT_COPY.contact),
    footer: copyGroup(raw.footer, DEFAULT_COPY.footer),
    paper: copyGroup(raw.paper, DEFAULT_COPY.paper),
  };
}

export const PASTELS: Pastel[] = ['lavender', 'peach', 'mint', 'butter', 'sky', 'rose'];
export const GLYPHS: GlyphName[] = ['orbit', 'spiral', 'halo', 'resonance', 'grid', 'comet'];
export const JOURNEY_TYPES = ['Education', 'Research', 'Industry', 'Teaching', 'Experience'];
export const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

const text = (value: unknown, fallback = ''): string =>
  typeof value === 'string' ? value : value == null ? fallback : String(value);

const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

const cleanList = (value: unknown, limit = 40): string[] =>
  list(value)
    .map((item) => text(item).trim())
    .filter(Boolean)
    .slice(0, limit);

const asPastel = (value: unknown, index: number): Pastel =>
  PASTELS.includes(value as Pastel) ? (value as Pastel) : PASTELS[index % PASTELS.length];

const asGlyph = (value: unknown, index: number): GlyphName =>
  GLYPHS.includes(value as GlyphName) ? (value as GlyphName) : GLYPHS[index % GLYPHS.length];

const asObject = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};

export function emptyContent(): Content {
  return {
    meta: { title: '', description: '' },
    copy: normalizeCopy({}),
    profile: {
      name: '',
      role: '',
      focus: '',
      kicker: '',
      heroLine1: '',
      heroLine2: '',
      heroIntro: '',
      summary: '',
      location: '',
      email: '',
      availability: '',
      cvUrl: '',
      socials: [],
    },
    stats: [],
    research: [],
    papers: [],
    journey: [],
    skills: [],
    awards: [],
    github: { username: '', profileUrl: '', intro: '', repos: [] },
  };
}

export function normalizeContent(raw: unknown): Content {
  const root = asObject(raw);
  const profileRaw = asObject(root.profile);
  const metaRaw = asObject(root.meta);

  const profile: Profile = {
    name: text(profileRaw.name).trim(),
    role: text(profileRaw.role).trim(),
    focus: text(profileRaw.focus).trim(),
    kicker: text(profileRaw.kicker).trim(),
    heroLine1: text(profileRaw.heroLine1).trim(),
    heroLine2: text(profileRaw.heroLine2).trim(),
    heroIntro: text(profileRaw.heroIntro).trim(),
    summary: text(profileRaw.summary).trim(),
    location: text(profileRaw.location).trim(),
    email: text(profileRaw.email).trim(),
    availability: text(profileRaw.availability).trim(),
    cvUrl: text(profileRaw.cvUrl).trim(),
    socials: list(profileRaw.socials)
      .map((entry) => {
        const item = asObject(entry);
        return { label: text(item.label).trim(), url: text(item.url).trim() };
      })
      .filter((item) => item.label || item.url)
      .slice(0, 12),
  };

  const stats: Stat[] = list(root.stats)
    .map((entry) => {
      const item = asObject(entry);
      return {
        value: text(item.value).trim(),
        suffix: text(item.suffix).trim(),
        label: text(item.label).trim(),
      };
    })
    .filter((item) => item.value || item.label)
    .slice(0, 8);

  const research: ResearchArea[] = list(root.research)
    .map((entry, index) => {
      const item = asObject(entry);
      return {
        title: text(item.title).trim(),
        kicker: text(item.kicker).trim(),
        description: text(item.description).trim(),
        questions: cleanList(item.questions, 8),
        links: list(item.links)
          .map((linkEntry) => {
            const link = asObject(linkEntry);
            return { label: text(link.label).trim(), url: text(link.url).trim() };
          })
          .filter((link) => link.url)
          .slice(0, 6),
        color: asPastel(item.color, index),
        glyph: asGlyph(item.glyph, index),
      };
    })
    .filter((item) => item.title || item.description)
    .slice(0, 12);

  const usedIds = new Set<number>();
  let nextId = 1;
  const papers: Paper[] = [];
  for (const entry of list(root.papers)) {
    const item = asObject(entry);
    let id = Number(item.id);
    if (!Number.isInteger(id) || id < 1 || usedIds.has(id)) {
      while (usedIds.has(nextId)) nextId += 1;
      id = nextId;
    }
    usedIds.add(id);
    const links = list(item.links)
      .map((linkEntry) => {
        const link = asObject(linkEntry);
        return { label: text(link.label).trim(), url: text(link.url).trim() };
      })
      .filter((link) => link.url)
      .slice(0, 10);
    papers.push({
      id,
      title: text(item.title).trim(),
      authors: text(item.authors).trim(),
      venue: text(item.venue).trim(),
      year: text(item.year).trim(),
      status: text(item.status).trim() || 'Published',
      tags: cleanList(item.tags, 10),
      abstract: text(item.abstract).trim(),
      keyFindings: cleanList(item.keyFindings, 8),
      links,
      pdfUrl: text(item.pdfUrl).trim(),
      featured: Boolean(item.featured),
    });
  }
  papers.sort((a, b) => a.id - b.id);

  const journey: JourneyItem[] = list(root.journey)
    .map((entry) => {
      const item = asObject(entry);
      return {
        type: text(item.type).trim() || 'Experience',
        role: text(item.role).trim(),
        org: text(item.org).trim(),
        location: text(item.location).trim(),
        start: text(item.start).trim(),
        end: text(item.end).trim(),
        description: text(item.description).trim(),
        highlights: cleanList(item.highlights, 8),
      };
    })
    .filter((item) => item.role || item.org || item.description)
    .slice(0, 20);

  const skills: SkillGroup[] = list(root.skills)
    .map((entry, index) => {
      const item = asObject(entry);
      return {
        category: text(item.category).trim() || `Group ${index + 1}`,
        items: cleanList(item.items, 30),
      };
    })
    .filter((item) => item.items.length > 0)
    .slice(0, 10);

  const awards: Award[] = list(root.awards)
    .map((entry) => {
      const item = asObject(entry);
      return {
        title: text(item.title).trim(),
        org: text(item.org).trim(),
        year: text(item.year).trim(),
      };
    })
    .filter((item) => item.title || item.org)
    .slice(0, 16);

  const githubRaw = asObject(root.github);
  const github: GithubInfo = {
    username: text(githubRaw.username).trim().replace(/^@+/, ''),
    profileUrl: text(githubRaw.profileUrl).trim(),
    intro: text(githubRaw.intro).trim(),
    repos: list(githubRaw.repos)
      .map((entry) => {
        const item = asObject(entry);
        return {
          name: text(item.name).trim(),
          description: text(item.description).trim(),
          language: text(item.language).trim(),
          stars: text(item.stars).trim(),
          url: text(item.url).trim(),
        };
      })
      .filter((item) => item.name || item.description)
      .slice(0, 12),
  };

  const meta = {
    title: text(metaRaw.title).trim(),
    description: text(metaRaw.description).trim(),
  };
  if (!meta.title) {
    meta.title = [profile.name, profile.focus || profile.role].filter(Boolean).join(' — ') || 'Portfolio';
  }
  if (!meta.description) {
    meta.description = profile.summary || profile.heroIntro || meta.title;
  }

  const copy = normalizeCopy(root.copy);

  return { meta, copy, profile, stats, research, papers, journey, skills, awards, github };
}

/** Find `[label](url)` links inside plain text. */
const MARKDOWN_LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** True when a text value holds a `[label](url)` link with an unsafe URL. */
export function hasUnsafeLink(value: string): boolean {
  MARKDOWN_LINK.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = MARKDOWN_LINK.exec(value))) {
    if (!safeUrl(match[2])) return true;
  }
  return false;
}

/** Turn `[label](url)` links in plain text into safe anchor tags. All other text is HTML-escaped. */
export function richText(value: string): string {
  const source = text(value);
  let out = '';
  let last = 0;
  MARKDOWN_LINK.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = MARKDOWN_LINK.exec(source))) {
    out += escapeHtml(source.slice(last, match.index));
    const label = escapeHtml(match[1]);
    const url = safeUrl(match[2]);
    if (url) {
      const target = resolveHref(url);
      const external = isExternalUrl(url);
      out += `<a class="inline-link" href="${escapeHtml(target)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${label}</a>`;
    } else {
      out += label;
    }
    last = match.index + match[0].length;
  }
  out += escapeHtml(source.slice(last));
  return out;
}

/** Plain text with link markup removed, for meta tags and attributes. */
export function plainText(value: string): string {
  return text(value).replace(MARKDOWN_LINK, '$1');
}

export function validateContent(content: Content): string[] {
  const errors: string[] = [];
  const { profile, papers } = content;
  if (!profile.name) errors.push('Add your name in Profile.');
  if (!profile.role) errors.push('Add your role in Profile.');
  if (!profile.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) {
    errors.push('Add a valid email address in Profile.');
  }
  if (!profile.heroLine1 || !profile.heroLine2) {
    errors.push('Add both headline lines in Profile → Hero.');
  }
  if (!profile.heroIntro) errors.push('Add a short hero introduction in Profile.');
  const seen = new Set<number>();
  if (hasUnsafeLink(profile.heroIntro) || hasUnsafeLink(profile.summary)) {
    errors.push('Profile text has a link with an unsafe URL.');
  }
  const copyValues: string[] = [];
  for (const group of Object.values(content.copy)) {
    for (const value of Object.values(group)) copyValues.push(String(value));
  }
  if (copyValues.some(hasUnsafeLink)) errors.push('Section text has a link with an unsafe URL.');
  papers.forEach((paper, index) => {
    const label = `Paper ${paper.id || index + 1}`;
    if (!paper.title) errors.push(`${label} needs a title.`);
    if (!paper.year) errors.push(`${label} needs a year.`);
    if (hasUnsafeLink(paper.abstract) || paper.keyFindings.some(hasUnsafeLink)) {
      errors.push(`${label} has a link with an unsafe URL.`);
    }
    if (!Number.isInteger(paper.id) || paper.id < 1 || seen.has(paper.id)) {
      errors.push(`${label} has an invalid URL number. Save or reload to repair it.`);
    }
    seen.add(paper.id);
    paper.links.forEach((link) => {
      if (link.url && !safeUrl(link.url)) errors.push(`${label} has an unsafe link URL.`);
    });
  });
  content.research.forEach((item, index) => {
    if (!item.title) errors.push(`Research card ${index + 1} needs a title.`);
    if (hasUnsafeLink(item.description) || item.questions.some(hasUnsafeLink)) {
      errors.push(`Research card ${index + 1} has a link with an unsafe URL.`);
    }
  });
  content.journey.forEach((item, index) => {
    if (!item.role) errors.push(`Journey entry ${index + 1} needs a role or degree.`);
    if (hasUnsafeLink(item.description) || item.highlights.some(hasUnsafeLink)) {
      errors.push(`Journey entry ${index + 1} has a link with an unsafe URL.`);
    }
  });
  if (hasUnsafeLink(content.github.intro)) errors.push('GitHub intro text has a link with an unsafe URL.');
  content.github.repos.forEach((repo, index) => {
    if (repo.url && !safeUrl(repo.url)) errors.push(`GitHub repository ${repo.name || index + 1} has an unsafe link URL.`);
    if (hasUnsafeLink(repo.description)) {
      errors.push(`GitHub repository ${repo.name || index + 1} description has a link with an unsafe URL.`);
    }
  });
  return errors;
}

export const content: Content = normalizeContent(rawContent);

/** URL prefix for the site. Empty on localhost, "/repo" on a GitHub project page. */
export function href(path = ''): string {
  const clean = String(path).replace(/^\/+/, '');
  return `${BASE}/${clean}`;
}

/** Link to a hash section on the home page, from any page. */
export function homeHref(hash = ''): string {
  return `${href('')}${hash ? `#${hash.replace(/^#/, '')}` : ''}`;
}

export function safeUrl(url: string, fallback = ''): string {
  const value = url.trim();
  if (!value) return fallback;
  if (value.startsWith('//')) return fallback;
  if (/^(https?:|mailto:|tel:)/i.test(value) || /^(\/|\.\/|\.\.\/|#)/.test(value)) return value;
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return fallback;
  return `https://${value}`;
}

/** Resolve a content URL for the rendered site, including relative files in /public. */
export function resolveHref(url: string): string {
  const value = safeUrl(url);
  if (!value) return '#';
  if (/^(https?:|mailto:|tel:)/i.test(value) || value.startsWith('#')) return value;
  if (value.startsWith('/')) return `${BASE}${value}`;
  return `${BASE}/${value.replace(/^\.\//, '')}`;
}

export function isExternalUrl(url: string): boolean {
  return /^https?:\/\//i.test(safeUrl(url));
}

export function splitKicker(kicker: string): string[] {
  const parts = kicker
    .split(/[·•|]/)
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.length ? parts : kicker.trim() ? [kicker.trim()] : [];
}

export function initials(name: string): string {
  const words = name
    .replace(/[^\p{L}\p{N}\s.'-]/gu, '')
    .split(/\s+/)
    .filter(Boolean);
  if (!words.length) return 'A';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

export function pastelAt(index: number): Pastel {
  return PASTELS[index % PASTELS.length];
}

export function statusTone(status: string): Pastel {
  const value = status.toLowerCase();
  if (value.includes('review') || value.includes('submitted')) return 'butter';
  if (value.includes('conference') || value.includes('proceedings')) return 'lavender';
  if (value.includes('preprint')) return 'rose';
  if (value.includes('published') || value.includes('journal')) return 'mint';
  return 'sky';
}

export function typeTone(type: string): Pastel {
  const value = type.toLowerCase();
  if (value.includes('education')) return 'lavender';
  if (value.includes('research')) return 'mint';
  if (value.includes('industry')) return 'peach';
  if (value.includes('teaching')) return 'butter';
  return 'sky';
}

export function formatPaperNumber(id: number): string {
  return String(id).padStart(2, '0');
}

export function citationFor(paper: Paper): string {
  const parts = [`${paper.authors || 'Author'} (${paper.year || 'n.d.'}).`, `${paper.title}.`];
  if (paper.venue) parts.push(`${paper.venue}.`);
  return parts.join(' ');
}

export function bibtexFor(paper: Paper): string {
  const firstAuthor = (paper.authors.split(',')[0] || paper.authors || 'author').trim();
  const keyName = firstAuthor.toLowerCase().replace(/[^a-z0-9]/g, '') || 'paper';
  const key = `${keyName}${paper.year || ''}paper${paper.id}`;
  const status = paper.status.toLowerCase();
  const type = status.includes('conference') ? 'inproceedings' : status.includes('preprint') || status.includes('review') ? 'misc' : 'article';
  const venueField = type === 'inproceedings' ? 'booktitle' : type === 'misc' ? 'howpublished' : 'journal';
  const lines = [
    `@${type}{${key},`,
    `  author = {${paper.authors || 'Author'}},`,
    `  title = {${paper.title}},`,
  ];
  if (paper.venue) lines.push(`  ${venueField} = {${paper.venue}},`);
  lines.push(`  year = {${paper.year || 'n.d.'}},`);
  const doiLink = paper.links.find((link) => link.label.toLowerCase().includes('doi'));
  if (doiLink) lines.push(`  doi = {${doiLink.url.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '')}},`);
  if (status.includes('review')) lines.push('  note = {Under review}');
  lines.push('}');
  return lines.join('\n');
}

export function countLabel(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
