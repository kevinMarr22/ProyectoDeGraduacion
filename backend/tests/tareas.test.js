// Test de creación de tarea para el endpoint /api/tareas/crear
// 1. Verifica que se puede crear una tarea con datos válidos
// y que no se puede modificar una tarea que ya fue asignada

const request = require('supertest');
const app = require('../app');
const mongoose = require('mongoose');
const Tarea = require('../models/Tarea');

describe('POST /api/tareas/crear', () => {
  afterAll(async () => {
    await Tarea.deleteOne({ titulo: 'Tarea Test' });
    // await mongoose.connection.close(); // <-- Eliminar o comentar esta línea
  });

  it('debe crear una tarea con datos válidos', async () => {
    const res = await request(app)
      .post('/api/tareas/crear')
      .send({ titulo: 'Tarea Test', descripcion: 'desc', pago: 100 });
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('titulo', 'Tarea Test');
  });
});

describe('PUT /api/tareas/:id (no modificar si asignada)', () => {
  let tareaId;

  beforeAll(async () => {
    // Crear tarea de prueba
    const tarea = await Tarea.create({ titulo: 'Tarea Asignada', descripcion: 'desc', pago: 50 });
    tareaId = tarea._id;
    // Simular asignación
    tarea.asignadoA = new mongoose.Types.ObjectId(); // asigna a cualquier usuario
    await tarea.save();
  });

  afterAll(async () => {
    await Tarea.deleteOne({ _id: tareaId });
  });

  it('no debe permitir modificar una tarea que ya fue asignada', async () => {
    const res = await request(app)
      .put(`/api/tareas/${tareaId}`)
      .send({ titulo: 'Intento de cambio', descripcion: 'desc' }); // agrega descripción
    expect(res.statusCode).toBeGreaterThanOrEqual(400);
    expect(res.body).toHaveProperty('message'); // cambia a 'message'
  });
});

afterAll(async () => {
  await mongoose.connection.close();
});
