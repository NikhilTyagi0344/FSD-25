import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { buildSampleResumePdfBuffer } from '../seeds/pdfHelper.js';
import { createCsrfAgent, createTestAdmin, resetTestDb, setupTestDb, teardownTestDb } from './testHelper.js';

describe('Applications, Eligibility, Duplicates, Withdrawals, Interviews & Analytics', () => {
  beforeAll(setupTestDb);
  beforeEach(resetTestDb);
  afterAll(teardownTestDb);

  it('enforces eligibility, prevents duplicates & expired apps, handles withdrawal, interview conflict, and analytics', async () => {
    const { agent: admin, csrfToken: adminCsrf } = await createTestAdmin();

    const comp = (
      await admin
        .post('/api/companies')
        .set('x-csrf-token', adminCsrf)
        .send({
          name: 'Apex Tech',
          industry: 'SaaS',
          location: 'Hyderabad',
          description: 'Software engineering organization.',
        })
        .expect(201)
    ).body.company;

    const openOpp = (
      await admin
        .post('/api/opportunities')
        .set('x-csrf-token', adminCsrf)
        .send({
          title: 'Backend Node Intern',
          company: comp._id,
          opportunityType: 'Internship',
          category: 'Software Development',
          description: 'Work on Node.js APIs and MongoDB aggregation pipelines.',
          requiredSkills: ['Node.js', 'MongoDB'],
          location: 'Hyderabad',
          workMode: 'Hybrid',
          minCgpa: 7.5,
          eligibleBranches: ['CSE'],
          eligibleGraduationYears: [2027],
          deadline: new Date(Date.now() + 10 * 86400000).toISOString(),
        })
        .expect(201)
    ).body.opportunity;

    const expiredOpp = (
      await admin
        .post('/api/opportunities')
        .set('x-csrf-token', adminCsrf)
        .send({
          title: 'Expired Role',
          company: comp._id,
          opportunityType: 'Internship',
          category: 'Web Development',
          description: 'Past deadline role for negative verification testing.',
          requiredSkills: ['React'],
          location: 'Remote',
          workMode: 'Remote',
          minCgpa: 6.0,
          eligibleBranches: ['CSE'],
          eligibleGraduationYears: [2027],
          deadline: new Date(Date.now() - 2 * 86400000).toISOString(),
        })
        .expect(201)
    ).body.opportunity;

    // Ineligible student (CGPA 6.2 < 7.5)
    const { agent: lowStudent, csrfToken: lowCsrf } = await createCsrfAgent();
    await lowStudent
      .post('/api/auth/register')
      .set('x-csrf-token', lowCsrf)
      .send({
        name: 'Low CGPA',
        email: 'low@college.edu',
        rollNumber: 'CS2027001',
        password: 'Password@123',
        branch: 'CSE',
        graduationYear: 2027,
        cgpa: 6.2,
      })
      .expect(201);

    const pdf1 = buildSampleResumePdfBuffer({
      studentName: 'Low CGPA',
      email: 'low@college.edu',
      rollNumber: 'CS2027001',
      branch: 'CSE',
      skills: ['Node.js'],
    });
    await lowStudent
      .post('/api/resumes')
      .set('x-csrf-token', lowCsrf)
      .attach('resume', pdf1, { filename: 'low.pdf', contentType: 'application/pdf' })
      .expect(201);

    await lowStudent
      .post('/api/applications')
      .set('x-csrf-token', lowCsrf)
      .send({ opportunityId: openOpp._id })
      .expect(400);

    // Eligible student
    const { agent: goodStudent, csrfToken: goodCsrf } = await createCsrfAgent();
    await goodStudent
      .post('/api/auth/register')
      .set('x-csrf-token', goodCsrf)
      .send({
        name: 'Eligible Student',
        email: 'good@college.edu',
        rollNumber: 'CS2027002',
        password: 'Password@123',
        branch: 'CSE',
        graduationYear: 2027,
        cgpa: 8.7,
      })
      .expect(201);

    const pdf2 = buildSampleResumePdfBuffer({
      studentName: 'Eligible Student',
      email: 'good@college.edu',
      rollNumber: 'CS2027002',
      branch: 'CSE',
      skills: ['Node.js', 'MongoDB'],
    });
    await goodStudent
      .post('/api/resumes')
      .set('x-csrf-token', goodCsrf)
      .attach('resume', pdf2, { filename: 'good.pdf', contentType: 'application/pdf' })
      .expect(201);

    // Cannot apply to expired opportunity
    await goodStudent
      .post('/api/applications')
      .set('x-csrf-token', goodCsrf)
      .send({ opportunityId: expiredOpp._id })
      .expect(400);

    // Valid application succeeds
    const app1 = (
      await goodStudent
        .post('/api/applications')
        .set('x-csrf-token', goodCsrf)
        .send({ opportunityId: openOpp._id, coverLetter: 'Excited to apply.' })
        .expect(201)
    ).body.application;

    // Duplicate application rejected
    await goodStudent
      .post('/api/applications')
      .set('x-csrf-token', goodCsrf)
      .send({ opportunityId: openOpp._id })
      .expect(409);

    // Admin shortlists and schedules interview
    await admin
      .patch(`/api/admin/applications/${app1._id}/status`)
      .set('x-csrf-token', adminCsrf)
      .send({ status: 'Shortlisted' })
      .expect(200);

    const interviewTime = new Date(Date.now() + 3 * 86400000).toISOString();
    await admin
      .post('/api/interviews')
      .set('x-csrf-token', adminCsrf)
      .send({
        applicationId: app1._id,
        scheduledAt: interviewTime,
        durationMinutes: 45,
        mode: 'Online',
        meetingLinkOrVenue: 'https://meet.example.com/room1',
      })
      .expect(201);

    // Overlapping interview for same student causes 409 conflict
    const secondOpp = (
      await admin
        .post('/api/opportunities')
        .set('x-csrf-token', adminCsrf)
        .send({
          title: 'Second Role',
          company: comp._id,
          opportunityType: 'Internship',
          category: 'Software Development',
          description: 'Another internship for testing scheduling conflict.',
          requiredSkills: ['Node.js'],
          location: 'Remote',
          workMode: 'Remote',
          minCgpa: 7.0,
          eligibleBranches: ['CSE'],
          eligibleGraduationYears: [2027],
          deadline: new Date(Date.now() + 10 * 86400000).toISOString(),
        })
        .expect(201)
    ).body.opportunity;

    const app2 = (
      await goodStudent
        .post('/api/applications')
        .set('x-csrf-token', goodCsrf)
        .send({ opportunityId: secondOpp._id })
        .expect(201)
    ).body.application;

    await admin
      .post('/api/interviews')
      .set('x-csrf-token', adminCsrf)
      .send({
        applicationId: app2._id,
        scheduledAt: interviewTime,
        durationMinutes: 45,
        mode: 'Online',
        meetingLinkOrVenue: 'https://meet.example.com/room2',
      })
      .expect(409);

    // Student views notifications & marks read
    const notifRes = await goodStudent.get('/api/notifications').expect(200);
    expect(notifRes.body.unreadCount).toBeGreaterThanOrEqual(2);
    await goodStudent
      .patch('/api/notifications/read-all')
      .set('x-csrf-token', goodCsrf)
      .expect(200);

    // Student withdraws app2
    await goodStudent
      .patch(`/api/applications/${app2._id}/withdraw`)
      .set('x-csrf-token', goodCsrf)
      .expect(200);

    // Analytics & CSV export work
    const analytics = await admin.get('/api/admin/analytics').expect(200);
    expect(analytics.body.analytics.selectionStats.totalApplications).toBe(2);

    const csv = await admin.get('/api/admin/export/applications.csv').expect(200);
    expect(csv.text).toContain('Eligible Student');
  });
});
