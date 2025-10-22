// Script para actualizar tareas antiguas y asignarles un campo createdAt si no lo tienen
// Ejecuta este archivo con: node actualizarCreatedAtTareas.js

const mongoose = require('mongoose');
const Tarea = require('./models/Tarea');

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/asignacionTareas'); // Cambia el nombre de la base de datos si es necesario

  const tareasSinCreatedAt = await Tarea.find({ createdAt: { $exists: false } });
  console.log(`Tareas a actualizar: ${tareasSinCreatedAt.length}`);

  for (const tarea of tareasSinCreatedAt) {
    // Puedes usar la fecha de asignación, finalización o la fecha actual
    const fecha = tarea.fechaAsignacion || tarea.fechaFinalizacion || new Date();
    tarea.createdAt = fecha;
    await tarea.save();
    console.log(`Actualizada tarea: ${tarea._id}`);
  }

  console.log('Actualización completada.');
  mongoose.disconnect();
}

main().catch(err => {
  console.error(err);
  mongoose.disconnect();
});
