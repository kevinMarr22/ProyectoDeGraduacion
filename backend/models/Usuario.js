const mongoose = require('mongoose');

const UsuarioSchema = new mongoose.Schema({
  nombre: String,
  correo: String,
  contrasena: String,
  rol: { type: String, enum: ['admin', 'usuario'], default: 'usuario' },
  suspendido: { type: Boolean, default: false }
});

module.exports = mongoose.model('Usuario', UsuarioSchema);

