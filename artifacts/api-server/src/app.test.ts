import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from './app';

describe('App / Express Server', () => {
  it('should have the express app defined', () => {
    expect(app).toBeDefined();
  });

  it('should return 404 for an unknown route', async () => {
    const res = await request(app).get('/api/unknown-test-route');
    expect(res.status).toBe(404);
  });
});
