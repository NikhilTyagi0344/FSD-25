/**
 * Evaluates whether a student satisfies an opportunity's minimum academic criteria.
 */
export function evaluateEligibility(student, opportunity) {
  const reasons = [];
  const cgpa = Number(student?.cgpa ?? 0);
  const minCgpa = Number(opportunity?.minCgpa ?? 0);

  if (minCgpa > 0 && cgpa < minCgpa) {
    reasons.push(`Minimum CGPA required is ${minCgpa.toFixed(1)} (your profile has ${cgpa.toFixed(1)}).`);
  }

  const branches = opportunity?.eligibleBranches || [];
  if (branches.length > 0 && student?.branch) {
    const normalizedAllowed = branches.map((b) => b.trim().toLowerCase());
    if (!normalizedAllowed.includes('all') && !normalizedAllowed.includes(student.branch.trim().toLowerCase())) {
      reasons.push(`Eligible branches: ${branches.join(', ')} (your branch: ${student.branch}).`);
    }
  } else if (branches.length > 0 && !branches.map((b) => b.toLowerCase()).includes('all') && !student?.branch) {
    reasons.push('Complete your academic branch in your profile to verify eligibility.');
  }

  const gradYears = opportunity?.eligibleGraduationYears || [];
  if (gradYears.length > 0 && student?.graduationYear) {
    if (!gradYears.includes(Number(student.graduationYear))) {
      reasons.push(`Eligible graduation batches: ${gradYears.join(', ')}.`);
    }
  } else if (gradYears.length > 0 && !student?.graduationYear) {
    reasons.push('Add your graduation year in your profile to verify eligibility.');
  }

  const isExpired = opportunity?.deadline ? new Date(opportunity.deadline) < new Date() : false;
  if (isExpired) {
    reasons.push('The application deadline has passed.');
  }

  if (opportunity?.status !== 'Open') {
    reasons.push('This opportunity is no longer accepting applications.');
  }

  return {
    eligible: reasons.length === 0,
    reasons,
    isExpired,
  };
}

/**
 * Computes an explainable profile alignment score (0-100) using transparent heuristics:
 * - Technical skill matching: 40%
 * - Preferred job role alignment: 20%
 * - Academic eligibility headroom: 15%
 * - Preferred location alignment: 10%
 * - Work mode preference: 10%
 * - Opportunity freshness: 5%
 */
export function scoreOpportunityForStudent(student, opportunity) {
  const eligibility = evaluateEligibility(student, opportunity);

  const studentSkills = (student?.skills || []).map((s) => s.trim().toLowerCase());
  const requiredSkills = opportunity?.requiredSkills || [];
  const matchingSkills = [];
  const missingSkills = [];

  for (const skill of requiredSkills) {
    const norm = skill.trim().toLowerCase();
    const matched = studentSkills.some(
      (st) => st === norm || st.includes(norm) || norm.includes(st)
    );
    if (matched) matchingSkills.push(skill);
    else missingSkills.push(skill);
  }

  // 1. Technical skills (40 points)
  const skillScore =
    requiredSkills.length > 0
      ? Math.round((matchingSkills.length / requiredSkills.length) * 40)
      : 20;

  // 2. Preferred job role / category (20 points)
  const preferredRoles = (student?.preferredRoles || []).map((r) => r.trim().toLowerCase());
  const titleLower = (opportunity?.title || '').toLowerCase();
  const categoryLower = (opportunity?.category || '').toLowerCase();
  let roleScore = 6;
  if (preferredRoles.length > 0) {
    const exactOrPartial = preferredRoles.some(
      (role) =>
        categoryLower.includes(role) ||
        role.includes(categoryLower) ||
        titleLower.includes(role) ||
        role.split(/\s+/).some((word) => word.length > 3 && titleLower.includes(word))
    );
    roleScore = exactOrPartial ? 20 : 4;
  }

  // 3. Academic eligibility (15 points)
  let academicScore = 0;
  if (eligibility.eligible) {
    const cgpa = Number(student?.cgpa || 0);
    const minCgpa = Number(opportunity?.minCgpa || 0);
    const headroom = Math.max(0, Math.min(2, cgpa - minCgpa));
    academicScore = Math.round(11 + (headroom / 2) * 4);
  }

  // 4. Preferred location (10 points)
  const preferredLocations = (student?.preferredLocations || []).map((l) => l.trim().toLowerCase());
  const oppLocation = (opportunity?.location || '').toLowerCase();
  let locationScore = 5;
  if (opportunity?.workMode === 'Remote' || oppLocation.includes('remote')) {
    locationScore = 10;
  } else if (preferredLocations.length > 0) {
    const matchesLoc = preferredLocations.some(
      (loc) => oppLocation.includes(loc) || loc.includes(oppLocation)
    );
    locationScore = matchesLoc ? 10 : 2;
  }

  // 5. Work mode preference (10 points)
  const workPref = student?.workModePreference || 'Any';
  let workModeScore = 8;
  if (workPref === 'Any' || workPref === opportunity?.workMode) {
    workModeScore = 10;
  } else {
    workModeScore = 3;
  }

  // 6. Freshness (5 points — posted within 14 days scores highest)
  const createdMs = opportunity?.createdAt ? new Date(opportunity.createdAt).getTime() : Date.now();
  const ageDays = Math.max(0, (Date.now() - createdMs) / (1000 * 60 * 60 * 24));
  const freshnessScore = ageDays <= 7 ? 5 : ageDays <= 21 ? 3 : 1;

  const matchPercentage = Math.min(
    100,
    skillScore + roleScore + academicScore + locationScore + workModeScore + freshnessScore
  );

  return {
    matchPercentage,
    matchingSkills,
    missingSkills,
    eligibilityMet: eligibility.eligible,
    eligibilityReasons: eligibility.reasons,
    scoreBreakdown: {
      skills: { earned: skillScore, max: 40 },
      role: { earned: roleScore, max: 20 },
      academic: { earned: academicScore, max: 15 },
      location: { earned: locationScore, max: 10 },
      workMode: { earned: workModeScore, max: 10 },
      freshness: { earned: freshnessScore, max: 5 },
    },
    disclaimer:
      'Alignment score reflects how closely your profile matches stated role criteria and is not a hiring probability.',
  };
}
