import { describe, expect, it } from 'vitest';
import {
  filterOpportunities,
  filterSchemes,
  getAllSchemes,
  getRelevantSchemesContext,
  getSchemeById,
} from '../services/schemeService';

describe('schemeService', () => {
  it('returns curated verified government schemes with official URLs', () => {
    const schemes = getAllSchemes();
    expect(schemes.length).toBeGreaterThanOrEqual(10);
    for (const scheme of schemes) {
      expect(scheme.officialUrl).toMatch(/^https:\/\//);
      expect(scheme.lastVerified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(scheme.requiredDocuments.length).toBeGreaterThan(0);
    }
  });

  it('filters schemes by category and search keyword', () => {
    const entrepreneurSchemes = filterSchemes('MUDRA', 'Women Entrepreneurs');
    expect(entrepreneurSchemes.some((s) => s.id === 'pmmy-mudra')).toBe(true);

    const shgSchemes = filterSchemes('', 'Self-Help Groups');
    expect(shgSchemes.some((s) => s.id === 'day-nrlm')).toBe(true);
  });

  it('matches Tanglish / Hinglish intent keywords to relevant schemes', () => {
    const businessMatches = getRelevantSchemesContext(
      'Enakku small business start panna loan venum',
      4
    );
    expect(businessMatches.some((s) => s.id === 'pmmy-mudra')).toBe(true);

    const studyMatches = getRelevantSchemesContext(
      'beti ki padhai ke liye scholarship chahiye',
      4
    );
    expect(
      studyMatches.some((s) => s.tags.includes('Education'))
    ).toBe(true);
  });

  it('retrieves a scheme by id and filters opportunities', () => {
    expect(getSchemeById('stand-up-india')?.shortName).toBe('Stand-Up India');
    const skills = filterOpportunities('Skill', 'Skill Development');
    expect(skills.length).toBeGreaterThan(0);
  });
});
