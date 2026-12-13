export type BrandId =
  | 'grand-strand-digital'
  | 'capitol-codesign'
  | 'web-palm-beaches'
  | 'tech-palm-beaches';

export type ModuleId = 'overview' | 'creatives' | 'campaigns' | 'claims' | 'profile';

export type CreativeChannel = 'paid_search' | 'paid_social' | 'organic';
export type CreativeStatus = 'draft' | 'approved' | 'live';
export type CampaignChannel = 'paid_search' | 'paid_social' | 'organic';

export interface BrandTheme {
  bg: string;
  surface: string;
  surfaceAlt: string;
  ink: string;
  muted: string;
  primary: string;
  secondary: string;
  accent: string;
  accentAlt: string;
  border: string;
  fontDisplay: string;
  fontBody: string;
  fontMono?: string;
  radius: string;
  pattern: string;
}

export interface BrandQuickLink {
  label: string;
  href: string;
}

export interface BrandOverview {
  positioning: string;
  primaryCta: string;
  primaryCtaUrl: string;
  secondaryCta?: string;
  secondaryCtaUrl?: string;
  liveSite: string;
  contact: string;
  gaps: string[];
  services: string[];
  audience: string;
  geo: string;
}

export interface Brand {
  id: BrandId;
  name: string;
  shortName: string;
  tagline: string;
  theme: BrandTheme;
  overview: BrandOverview;
  quickLinks: BrandQuickLink[];
}

export interface CreativeItem {
  id: string;
  brandId: BrandId;
  channel: CreativeChannel;
  group: string;
  title: string;
  body: string;
  notes?: string;
  defaultStatus: CreativeStatus;
}

export interface CampaignItem {
  id: string;
  brandId: BrandId;
  channel: CampaignChannel;
  name: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  landingPath: string;
  offer: string;
}

export interface ClaimItem {
  id: string;
  brandId: BrandId;
  claim: string;
  why: string;
  cleared: boolean;
}
