import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { buildSampleResumePdfBuffer } from '../seeds/pdfHelper.js';
import { createCsrfAgent, resetTestDb, setupTestDb, teardownTestDb } from './testHelper.js';

describe('GridFS Resume Upload, Validation & Access Protection', () => {
  beforeAll(setupTestDb);
  beforeEach(resetTestDb);
  afterAll(teardownTestDb);

  it('rejects spoofed non-PDF files, stores valid PDF in GridFS, and blocks unauthorized access', async () => {
    const { agent: s1, csrfToken: csrf1 } = await createCsrfAgent();
    await s1
      .post('/api/auth/register')
      .set('x-csrf-token', csrf1)
      .send({
        name: 'Resume Owner',
        email: 'owner@college.edu',
        rollNumber: 'CS2026101',
        password: 'Password@123',
      })
      .expect(201);

    // Spoofed file claiming .pdf extension
    await s1
      .post('/api/resumes')
      .set('x-csrf-token', csrf1)
      .attach('resume', Buffer.from('NOT A REAL PDF FILE'), {
        filename: 'fake.pdf',
        contentType: 'application/pdf',
      })
      .expect(400);

    // Oversized > 2MB buffer rejected
    const oversized = Buffer.concat([Buffer.from('%PDF-1.4\n'), Buffer.alloc(2.2 * 1024 * 1024, 65)]);
    await s1
      .post('/api/resumes')
      .set('x-csrf-token', csrf1)
      .attach('resume', oversized, {
        filename: 'big.pdf',
        contentType: 'application/pdf',
      })
      .expect(413);

    // Valid PDF upload
    const pdfBuf = buildSampleResumePdfBuffer({
      studentName: 'Resume Owner',
      email: 'owner@college.edu',
      rollNumber: 'CS2026101',
      branch: 'CSE',
      skills: ['React', 'Node.js'],
    });
    const uploadRes = await s1
      .post('/api/resumes')
      .set('x-csrf-token', csrf1)
      .attach('resume', pdfBuf, {
        filename: 'my_resume.pdf',
        contentType: 'application/pdf',
      })
      .expect(201);

    const fileId = uploadRes.body.uploaded.fileId;

    // Owner can stream PDF
    const ownDownload = await s1.get(`/api/resumes/${fileId}`).expect(200);
    expect(ownDownload.headers['content-type']).toContain('application/pdf');

    // Another student gets 403 Forbidden
    const { agent: s2, csrfToken: csrf2 } = await createCsrfAgent();
    await s2
      .post('/api/auth/register')
      .set('x-csrf-token', csrf2)
      .send({
        name: 'Other Student',
        email: 'other@college.edu',
        rollNumber: 'CS2026102',
        password: 'Password@123',
      })
      .expect(201);

    await s2.get(`/api/resumes/${fileId}`).expect(403);

    // Anonymous gets 401 Unauthorized
    const { agent: anon } = await createCsrfAgent();
    await anon.get(`/api/resumes/${fileId}`).expect(401);
  });
});
