// Domain Entities

export interface ServiceItem {
  id: string;
  title: string;
  description: string[];
  iconName: string;
}

// An income band. Bands are only used to tell us the client's range for a quote.
// No fee is attached on purpose: fees are quoted per client and can change.
export interface PricingTier {
  id: string;
  label: string;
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
  /** Short biography, one paragraph per entry. The first is shown, the rest sit under "Read full bio". */
  bio?: string[];
}