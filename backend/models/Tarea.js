const mongoose = require('mongoose');

const TareaSchema = new mongoose.Schema({
  titulo: String,
  descripcion: String,
  pago: Number,
  asignadoA: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' },
  estado: { type: String, enum: ['pendiente', 'en progreso', 'finalizado'], default: 'pendiente' },
  fechaAsignacion: Date,
  fechaFinalizacion: Date,
  pagado: { type: Boolean, default: false }
});

TareaSchema.set('timestamps', true);
module.exports = mongoose.model('Tarea', TareaSchema);