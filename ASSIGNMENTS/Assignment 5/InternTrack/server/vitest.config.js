import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    fileParallelism: false,
    testTimeout: 20000,
    hookTimeout: 20000,
    env: {
      NODE_ENV: 'test',
      CSRF_ENABLED: 'true',
      MONGO_URI: 'mongodb://127.0.0.1:27017/interntrack_test',
      JWT_SECRET: 'test-jwt-secret-key-for-vitest',
      COOKIE_SECRET: 'test-cookie-secret-key-for-vitest',
    },
  },
});
