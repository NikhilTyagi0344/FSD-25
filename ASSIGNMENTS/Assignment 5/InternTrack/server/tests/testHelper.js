import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../app.js';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { User } from '../models/User.js';

export const app = createApp();

export async function setupTestDb() {
  await connectDatabase('mongodb://127.0.0.1:27017/interntrack_test');
  await resetTestDb();
}

export async function resetTestDb() {
  if (mongoose.connection.readyState !== 1) return;
  const collections = await mongoose.connection.db.collections();
  for (const col of collections) {
    await col.deleteMany({});
  }
}

export async function teardownTestDb() {
  await resetTestDb();
  await disconnectDatabase();
}

export async function createCsrfAgent() {
  const agent = request.agent(app);
  const res = await agent.get('/api/auth/csrf-token');
  const csrfToken = res.body.csrfToken;
  return { agent, csrfToken };
}

export async function createTestAdmin(email = 'admin@test.edu', password = 'AdminTest@123') {
  const passwordHash = await bcrypt.hash(password, 10);
  const admin = await User.create({
    name: 'Test Admin',
    email,
    passwordHash,
    role: 'admin',
    isActive: true,
  });

  const { agent, csrfToken } = await createCsrfAgent();
  await agent
    .post('/api/auth/admin/login')
    .set('x-csrf-token', csrfToken)
    .send({ email, password })
    .expect(200);

  return { admin, agent, csrfToken };
}
