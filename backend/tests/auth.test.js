// Test de autenticación para el endpoint /api/auth/login
// 1. Verifica que un usuario válido puede iniciar sesión correctamente
// 2. Verifica que un usuario con credenciales incorrectas recibe error 401
// 3. Verifica que un usuario con correo inexistente recibe error 401

const request = require('supertest');
const app = require('../app');
const mongoose = require('mongoose');
const Usuario = require('../models/Usuario');

describe('POST /api/auth/login', () => {
  let usuarioTest;
  beforeAll(async () => {
    // Crear usuario de prueba
    usuarioTest = new Usuario({
      nombre: 'Test User',
      correo: 'testuser@example.com',
      contrasena: await require('bcrypt').hash('testpass', 10),
      rol: 'admin'
    });
    await usuarioTest.save();
  });

  afterAll(async () => {
    // Eliminar usuario de prueba y cerrar conexión
    await Usuario.deleteOne({ correo: 'testuser@example.com' });
    await mongoose.connection.close();
  });

  it('debe permitir login con credenciales válidas', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ correo: 'testuser@example.com', contrasena: 'testpass' });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('rol', 'admin');
    expect(res.body).toHaveProperty('nombre', 'Test User');
  });

  it('debe rechazar login con contraseña incorrecta', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ correo: 'testuser@example.com', contrasena: 'wrongpass' });
    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty('mensaje');
  });

  it('debe rechazar login con correo inexistente', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ correo: 'noexiste@example.com', contrasena: 'testpass' });
    expect(res.statusCode).toBe(401);
    expect(res.body).toHaveProperty('mensaje');
  });
});
