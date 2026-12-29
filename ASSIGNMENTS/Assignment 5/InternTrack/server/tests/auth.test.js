import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createCsrfAgent, createTestAdmin, resetTestDb, setupTestDb, teardownTestDb } from './testHelper.js';

describe('Authentication, Authorization & Session Security', () => {
  beforeAll(setupTestDb);
  beforeEach(resetTestDb);
  afterAll(teardownTestDb);

  it('registers a student, forces student role, prevents duplicate email/roll, and persists login/logout', async () => {
    const { agent, csrfToken } = await createCsrfAgent();

    // Attempt registration while injecting role: "admin" — server must enforce "student"
    const regRes = await agent
      .post('/api/auth/register')
      .set('x-csrf-token', csrfToken)
      .send({
        name: 'Test Student',
        email: 'student1@college.edu',
        rollNumber: 'CS2026001',
        password: 'Password@123',
        branch: 'CSE',
        graduationYear: 2027,
        cgpa: 8.6,
        role: 'admin',
      })
      .expect(201);

    expect(regRes.body.user.role).toBe('student');
    expect(regRes.body.user.passwordHash).toBeUndefined();

    // Duplicate email rejected
    await agent
      .post('/api/auth/register')
      .set('x-csrf-token', csrfToken)
      .send({
        name: 'Another',
        email: 'student1@college.edu',
        rollNumber: 'CS2026002',
        password: 'Password@123',
      })
      .expect(409);

    // Duplicate rollNumber rejected (case-insensitive)
    await agent
      .post('/api/auth/register')
      .set('x-csrf-token', csrfToken)
      .send({
        name: 'Another',
        email: 'student2@college.edu',
        rollNumber: 'cs2026001',
        password: 'Password@123',
      })
      .expect(409);

    // Verify /me succeeds while logged in
    const meRes = await agent.get('/api/auth/me').expect(200);
    expect(meRes.body.user.email).toBe('student1@college.edu');

    // Student blocked from admin endpoints
    await agent.get('/api/admin/dashboard').expect(403);

    // Logout clears cookie
    await agent.post('/api/auth/logout').set('x-csrf-token', csrfToken).expect(200);
    await agent.get('/api/auth/me').expect(401);

    // Login back in and verify admin login rejects student
    await agent
      .post('/api/auth/admin/login')
      .set('x-csrf-token', csrfToken)
      .send({ email: 'student1@college.edu', password: 'Password@123' })
      .expect(401);

    await agent
      .post('/api/auth/login')
      .set('x-csrf-token', csrfToken)
      .send({ email: 'student1@college.edu', password: 'Password@123' })
      .expect(200);
  });

  it('rejects state mutations without a valid CSRF token and permits verified admin login', async () => {
    const { agent } = await createCsrfAgent();
    await agent
      .post('/api/auth/login')
      .send({ email: 'x@y.com', password: 'Password@123' })
      .expect(403);

    const { agent: adminAgent } = await createTestAdmin();
    const dash = await adminAgent.get('/api/admin/dashboard').expect(200);
    expect(dash.body.success).toBe(true);
  });
});
