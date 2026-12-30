export type Pastel = 'lavender' | 'peach' | 'mint' | 'butter' | 'sky' | 'rose';
export type GlyphName = 'orbit' | 'spiral' | 'halo' | 'resonance' | 'grid' | 'comet';

export interface SocialLink {
  label: string;
  url: string;
}

export interface Stat {
  value: string;
  suffix: string;
  label: string;
}

export interface ResearchArea {
  title: string;
  kicker: string;
  description: string;
  questions: string[];
  links: SocialLink[];
  color: Pastel;
  glyph: GlyphName;
}

export interface PaperLink {
  label: string;
  url: string;
}

export interface Paper {
  id: number;
  title: string;
  authors: string;
  venue: string;
  year: string;
  status: string;
  tags: string[];
  abstract: string;
  keyFindings: string[];
  links: PaperLink[];
  pdfUrl: string;
  featured: boolean;
}

export interface JourneyItem {
  type: string;
  role: string;
  org: string;
  location: string;
  start: string;
  end: string;
  description: string;
  highlights: string[];
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface Award {
  title: string;
  org: string;
  year: string;
}

export interface Profile {
  name: string;
  role: string;
  focus: string;
  kicker: string;
  heroLine1: string;
  heroLine2: string;
  heroIntro: string;
  summary: string;
  location: string;
  email: string;
  availability: string;
  cvUrl: string;
  socials: SocialLink[];
}

export interface GithubRepo {
  name: string;
  description: string;
  language: string;
  stars: string;
  url: string;
}

export interface GithubInfo {
  username: string;
  profileUrl: string;
  intro: string;
  repos: GithubRepo[];
}

export interface SiteCopy {
  header: { cta: string; ctaSub: string; subAllPapers: string; subAbout: string; mobileKicker: string };
  hero: { topline: string; idLabel: string; scroll: string; primaryCta: string; secondaryCta: string };
  papers: { topline: string; title: string; lead: string; empty: string };
  research: { topline: string; title: string; lead: string; outroKicker: string; outroTitle: string; outroCta: string; railHint: string };
  journey: { topline: string; title: string; lead: string; quote: string; empty: string };
  toolkit: { topline: string; title: string; lead: string; skillsKicker: string; skillsTitle: string; awardsKicker: string; awardsTitle: string; noteKicker: string; noteCta: string };
  github: { topline: string; title: string; lead: string; cardTag: string; visitCta: string; empty: string };
  contact: { eyebrow: string; title: string; text: string; emailCta: string; copyCta: string; cvCta: string; emailLabel: string; sideLabel: string };
  footer: { brandSub: string; note: string };
  paper: { back: string; readPdf: string; tocLabel: string; abstractKicker: string; abstractHeading: string; findingsKicker: string; findingsHeading: string; linksKicker: string; linksHeading: string; pdfCardTitle: string; localFile: string; citeKicker: string; citeHeading: string; plainText: string; bibtex: string; prevLabel: string; nextLabel: string };
}

export interface Content {
  meta: {
    title: string;
    description: string;
  };
  copy: SiteCopy;
  profile: Profile;
  stats: Stat[];
  research: ResearchArea[];
  papers: Paper[];
  journey: JourneyItem[];
  skills: SkillGroup[];
  awards: Award[];
  github: GithubInfo;
}
