// Test de obtención de usuarios para el endpoint /api/usuarios/
// 1. Verifica que la ruta devuelve un array de usuarios

const request = require('supertest');
const app = require('../app');
const mongoose = require('mongoose');

describe('GET /api/usuarios', () => {
  afterAll(async () => {
    await mongoose.connection.close();
  });

  it('debe devolver un array de usuarios', async () => {
    const res = await request(app).get('/api/usuarios');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});
