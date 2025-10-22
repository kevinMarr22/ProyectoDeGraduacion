// Test de obtención de tareas para el endpoint /api/tareas/todas
// 1. Verifica que la ruta devuelve un array de tareas

const request = require('supertest');
const app = require('../app');
const mongoose = require('mongoose');

describe('GET /api/tareas/todas', () => {
  afterAll(async () => {
    await mongoose.connection.close();
  });

  it('debe devolver un array de tareas', async () => {
    const res = await request(app).get('/api/tareas/todas');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});
