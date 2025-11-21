import request from 'supertest';
import mongoose from 'mongoose';
import app from '../index.js';

describe('Auth API', () => {
  beforeAll(async () => {
    const uri = process.env.MONGO_URI_TEST || 'mongodb://localhost:27017/secure-todo-app-test';
    await mongoose.connect(uri);
  });

  afterAll(async () => {
    await mongoose.connection.db.dropDatabase();
    await mongoose.disconnect();
  });

  it('registers a new user', async () => {
    const res = await request(app).post('/api/auth/register').send({
      email: 'test@example.com',
      username: 'testuser',
      password: 'password123',
    });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user).toMatchObject({
      email: 'test@example.com',
      username: 'testuser',
      role: 'user',
    });
  });
});


