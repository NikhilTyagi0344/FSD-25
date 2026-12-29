import { describe, expect, it } from 'vitest';
import { scoreOpportunityForStudent } from '../services/recommendationService.js';

describe('Recommendation Algorithm Scoring', () => {
  const student = {
    cgpa: 8.6,
    branch: 'CSE',
    graduationYear: 2027,
    skills: ['React', 'Node.js', 'MongoDB'],
    preferredRoles: ['Web Development'],
    preferredLocations: ['Bengaluru'],
    workModePreference: 'Hybrid',
  };

  it('scores high for well-aligned eligible opportunity and flags missing skills', () => {
    const opp = {
      title: 'MERN Web Developer Intern',
      category: 'Web Development',
      requiredSkills: ['React', 'Node.js', 'MongoDB', 'Docker'],
      location: 'Bengaluru',
      workMode: 'Hybrid',
      minCgpa: 7.0,
      eligibleBranches: ['CSE', 'IT'],
      eligibleGraduationYears: [2027],
      deadline: new Date(Date.now() + 86400000 * 10),
      status: 'Open',
      createdAt: new Date(),
    };

    const result = scoreOpportunityForStudent(student, opp);
    expect(result.eligibilityMet).toBe(true);
    expect(result.matchingSkills).toEqual(['React', 'Node.js', 'MongoDB']);
    expect(result.missingSkills).toEqual(['Docker']);
    expect(result.matchPercentage).toBeGreaterThanOrEqual(80);
  });

  it('marks expired or low-CGPA opportunity as ineligible', () => {
    const opp = {
      title: 'Senior ML Intern',
      category: 'Machine Learning',
      requiredSkills: ['PyTorch'],
      location: 'Delhi',
      workMode: 'On-site',
      minCgpa: 9.2,
      eligibleBranches: ['CSE'],
      eligibleGraduationYears: [2027],
      deadline: new Date(Date.now() + 86400000 * 10),
      status: 'Open',
    };

    const result = scoreOpportunityForStudent(student, opp);
    expect(result.eligibilityMet).toBe(false);
    expect(result.eligibilityReasons.length).toBeGreaterThan(0);
  });
});
