// Test de creación de usuario para el endpoint /api/usuarios/crear
// 1. Verifica que se puede crear un usuario con datos válidos

const request = require('supertest');
const app = require('../app');
const mongoose = require('mongoose');
const Usuario = require('../models/Usuario');

describe('POST /api/usuarios/crear', () => {
  afterAll(async () => {
    await Usuario.deleteOne({ correo: 'nuevo@ejemplo.com' });
    await mongoose.connection.close();
  });

  it('debe crear un usuario con datos válidos', async () => {
    const res = await request(app)
      .post('/api/usuarios/crear')
      .send({ nombre: 'Nuevo', correo: 'nuevo@ejemplo.com', contrasena: '123456' });
  expect(res.statusCode).toBe(200);
  expect(res.body).toHaveProperty('correo', 'nuevo@ejemplo.com');
  });

  it('debe rechazar usuario con correo inválido', async () => {
    const res = await request(app)
      .post('/api/usuarios/crear')
      .send({ nombre: 'Nuevo', correo: 'noemail', contrasena: '123456' });
  expect(res.statusCode).toBe(400);
  expect(Object.keys(res.body).length > 0).toBe(true);
  });

  it('debe rechazar usuario con contraseña corta', async () => {
    const res = await request(app)
      .post('/api/usuarios/crear')
      .send({ nombre: 'Nuevo', correo: 'nuevo@ejemplo.com', contrasena: '123' });
  expect(res.statusCode).toBe(400);
  expect(Object.keys(res.body).length > 0).toBe(true);
  });
});
