import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createCsrfAgent, createTestAdmin, resetTestDb, setupTestDb, teardownTestDb } from './testHelper.js';

describe('Company & Opportunity CRUD, Search, and Filters', () => {
  beforeAll(setupTestDb);
  beforeEach(resetTestDb);
  afterAll(teardownTestDb);

  it('allows admin CRUD on companies & opportunities and supports student search/filters', async () => {
    const { agent: adminAgent, csrfToken: adminCsrf } = await createTestAdmin();

    const compRes = await adminAgent
      .post('/api/companies')
      .set('x-csrf-token', adminCsrf)
      .send({
        name: 'NovaTech Labs',
        industry: 'Cloud Software',
        location: 'Bengaluru',
        description: 'Demo company for API CRUD testing.',
      })
      .expect(201);

    const companyId = compRes.body.company._id;

    const futureDate = new Date(Date.now() + 20 * 86400000).toISOString();
    const oppRes = await adminAgent
      .post('/api/opportunities')
      .set('x-csrf-token', adminCsrf)
      .send({
        title: 'Full Stack MERN Intern',
        company: companyId,
        opportunityType: 'Internship',
        category: 'Web Development',
        description: 'Build Express APIs and React dashboards for campus tools.',
        requiredSkills: ['React', 'Node.js', 'MongoDB'],
        location: 'Bengaluru',
        workMode: 'Hybrid',
        durationMonths: 6,
        stipendMonthly: 30000,
        minCgpa: 7.5,
        eligibleBranches: ['CSE', 'IT'],
        eligibleGraduationYears: [2027],
        deadline: futureDate,
      })
      .expect(201);

    const oppId = oppRes.body.opportunity._id;

    // Update opportunity
    const editRes = await adminAgent
      .put(`/api/opportunities/${oppId}`)
      .set('x-csrf-token', adminCsrf)
      .send({ stipendMonthly: 35000 })
      .expect(200);
    expect(editRes.body.opportunity.stipendMonthly).toBe(35000);

    // Search & filter via public API
    const { agent: pubAgent } = await createCsrfAgent();
    const searchRes = await pubAgent
      .get('/api/opportunities?q=MERN&workMode=Hybrid&minStipend=30000')
      .expect(200);
    expect(searchRes.body.total).toBe(1);
    expect(searchRes.body.items[0].title).toBe('Full Stack MERN Intern');

    const emptySearch = await pubAgent.get('/api/opportunities?minStipend=90000').expect(200);
    expect(emptySearch.body.total).toBe(0);

    // Delete opportunity
    await adminAgent
      .delete(`/api/opportunities/${oppId}`)
      .set('x-csrf-token', adminCsrf)
      .expect(200);

    await pubAgent.get(`/api/opportunities/${oppId}`).expect(404);
  });
});
