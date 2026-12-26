// Domain Entities

export interface ServiceItem {
  id: string;
  title: string;
  description: string[];
  iconName: string;
  /** Optional sub-groups for long lists. When set, the list is shown grouped instead of flat. */
  groups?: { label: string; items: string[] }[];
}

// An income band. Bands are only used to tell us the client's range for a quote.
// No fee is attached on purpose: fees are quoted per client and can change.
export interface PricingTier {
  id: string;
  label: string;
  /** Public starting fee for this income band. Missing means call for pricing. */
  startFrom?: string;
}

export interface PackageType {
  id: string;
  label: string;
  blurb: string;
  /** Extra items this client type gets on top of the level. */
  extras: string[];
  /** Extra shown as the first table row, above the shared rows, instead of under "Plus for your type". */
  leadExtra?: string;
  /** Optional first level index (0 Basic, 1 Standard, 2 Complete) that includes an extra. Default 0. */
  extraFrom?: Record<string, number>;
  /** Optional shown price per level id. A level with no price is quoted on WhatsApp. */
  from?: Partial<Record<string, string>>;
}

export interface PackageLevel {
  id: string;
  label: string;
  tagline: string;
}

export interface PackageFeature {
  label: string;
  /** Index of the first level that includes this row. */
  level: number;
  /** Client type ids that do not show this row. */
  hideFor?: string[];
}

export interface StartingPrice {
  amount: string;
  audience: string;
}

export interface HowItWorksStep {
  id: string;
  stepNumber: string;
  title: string;
  description: string;
}

export interface DocRequirement {
  id: string;
  category: string;
  whoFor: string;
  items: string[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface Stat {
  id: string;
  label: string;
  value: string;
  description: string;
}

export interface TeamMember {
  name: string;
  role: string;
  qualifications: string[];
  photo?: string;
  /** The same portrait at several widths, so the browser can pick one close to the display size. */
  photoSrcSet?: string;
  /** Short biography, one paragraph per entry. The first is shown, the rest sit under "Read full bio". */
  bio?: string[];
  /** Personal website, shown as a link on the profile card. */
  website?: string;
}