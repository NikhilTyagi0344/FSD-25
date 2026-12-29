import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { calculateProfileCompletion, User } from '../models/User.js';
import { createNotification } from '../services/notificationService.js';
import { Notification } from '../models/Notification.js';
import { resetTestDb, setupTestDb, teardownTestDb } from './testHelper.js';

describe('Notification Deduplication & Profile Completion', () => {
  beforeAll(setupTestDb);
  beforeEach(resetTestDb);
  afterAll(teardownTestDb);

  it('prevents duplicate notifications using dedupeKey', async () => {
    const user = await User.create({
      name: 'Notif Student',
      email: 'notif@college.edu',
      rollNumber: 'CS2027888',
      passwordHash: 'hashed',
      role: 'student',
    });

    await createNotification({
      recipient: user._id,
      type: 'profile_reminder',
      title: 'Welcome',
      message: 'Complete profile',
      dedupeKey: 'welcome_same_key',
    });

    const dup = await createNotification({
      recipient: user._id,
      type: 'profile_reminder',
      title: 'Welcome Duplicate',
      message: 'Should be ignored',
      dedupeKey: 'welcome_same_key',
    });

    expect(dup).toBeNull();
    const count = await Notification.countDocuments({ recipient: user._id });
    expect(count).toBe(1);
  });

  it('calculates student profile completion accurately from filled fields', () => {
    const partial = calculateProfileCompletion({
      name: 'Test',
      email: 't@c.edu',
      rollNumber: 'CS01',
      role: 'student',
    });
    expect(partial.percentage).toBe(25);
    expect(partial.missingFields.length).toBe(9);

    const complete = calculateProfileCompletion({
      name: 'Test',
      email: 't@c.edu',
      rollNumber: 'CS01',
      branch: 'CSE',
      academicYear: '2nd Year',
      graduationYear: 2027,
      cgpa: 8.5,
      skills: ['React'],
      preferredRoles: ['Web Development'],
      preferredLocations: ['Remote'],
      githubUrl: 'https://github.com/demo',
      resumes: [{ filename: 'r.pdf' }],
      role: 'student',
    });
    expect(complete.percentage).toBe(100);
    expect(complete.missingFields).toEqual([]);
  });
});
