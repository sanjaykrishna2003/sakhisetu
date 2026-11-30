import { GOVERNMENT_SCHEMES } from '../data/schemes';
import { CURATED_OPPORTUNITIES } from '../data/opportunities';
import type {
  GovernmentScheme,
  Opportunity,
  OpportunityCategory,
  SchemeCategory,
} from '../types';

export const SCHEME_CATEGORIES: SchemeCategory[] = [
  'Women Entrepreneurs',
  'Education',
  'Employment',
  'Financial Assistance',
  'Skill Development',
  'Self-Help Groups',
  'Rural Development',
];

export const OPPORTUNITY_CATEGORIES: OpportunityCategory[] = [
  'Skill Development',
  'Entrepreneurship',
  'Scholarships',
  'Training',
  'Employment',
];

export function getAllSchemes(): GovernmentScheme[] {
  return GOVERNMENT_SCHEMES;
}

export function getSchemeById(id: string): GovernmentScheme | undefined {
  return GOVERNMENT_SCHEMES.find((scheme) => scheme.id === id);
}

export function filterSchemes(
  query: string,
  selectedCategory: SchemeCategory | 'All'
): GovernmentScheme[] {
  const normalized = query.trim().toLowerCase();

  return GOVERNMENT_SCHEMES.filter((scheme) => {
    const matchesCategory =
      selectedCategory === 'All' ||
      scheme.category === selectedCategory ||
      scheme.tags.includes(selectedCategory);

    if (!matchesCategory) return false;
    if (!normalized) return true;

    const haystack = [
      scheme.name,
      scheme.shortName,
      scheme.ministry,
      scheme.description,
      scheme.targetBeneficiaries,
      ...scheme.eligibility,
      ...scheme.benefits,
      ...scheme.tags,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalized);
  });
}

export function getRelevantSchemesContext(query: string, limit = 4): GovernmentScheme[] {
  const q = query.trim().toLowerCase();
  if (!q) return GOVERNMENT_SCHEMES.slice(0, limit);

  const tokens = q.split(/\s+/).filter((t) => t.length > 2);
  const scored = GOVERNMENT_SCHEMES.map((scheme) => {
    const text = [
      scheme.name,
      scheme.shortName,
      scheme.description,
      scheme.targetBeneficiaries,
      ...scheme.tags,
      ...scheme.eligibility,
      ...scheme.benefits,
    ]
      .join(' ')
      .toLowerCase();

    let score = 0;
    for (const token of tokens) {
      if (text.includes(token)) score += 1;
    }
    // Helpful multilingual intent boosts for Tanglish/Hinglish keywords
    if (/business|kadai|vyapar|dukaan|loan|mudra|tailor|shop/.test(q) && scheme.tags.includes('Women Entrepreneurs')) {
      score += 2;
    }
    if (/study|padippu|padhai|college|scholarship|girl|school/.test(q) && scheme.tags.includes('Education')) {
      score += 2;
    }
    if (/shg|group|mahila|mandal|kudumbashree|rural|village|gram/.test(q) && scheme.tags.includes('Self-Help Groups')) {
      score += 2;
    }
    if (/skill|training|job|work|kaam|velai|craft|artisan/.test(q) && scheme.tags.includes('Skill Development')) {
      score += 2;
    }
    if (/pregnant|mother|baby|maternity/.test(q) && scheme.id === 'pmmvy') {
      score += 3;
    }

    return { scheme, score };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.scheme);
}

export function getAllOpportunities(): Opportunity[] {
  return CURATED_OPPORTUNITIES;
}

export function filterOpportunities(
  query: string,
  selectedCategory: OpportunityCategory | 'All'
): Opportunity[] {
  const normalized = query.trim().toLowerCase();
  return CURATED_OPPORTUNITIES.filter((opp) => {
    const matchesCategory =
      selectedCategory === 'All' || opp.category === selectedCategory;
    if (!matchesCategory) return false;
    if (!normalized) return true;
    return `${opp.title} ${opp.organization} ${opp.summary} ${opp.eligibilitySummary}`
      .toLowerCase()
      .includes(normalized);
  });
}
