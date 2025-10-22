const Usuario = require('../models/Usuario');
const bcrypt = require('bcrypt');

// Obtener todos los usuarios (excepto el admin principal)
exports.getUsuarios = async (req, res) => {
  // Puedes cambiar el filtro según el criterio de tu admin principal
  const usuarios = await Usuario.find({ correo: { $ne: 'admin@admin.com' } });
  res.json(usuarios);
};

// Crear usuario (puede ser admin o usuario)
exports.crearUsuario = async (req, res) => {
  const { nombre, correo, contrasena, rol } = req.body;
  const hash = await bcrypt.hash(contrasena, 10);
  const nuevoUsuario = new Usuario({ nombre, correo, contrasena: hash, rol: rol === 'admin' ? 'admin' : 'usuario' });
  await nuevoUsuario.save();
  res.json(nuevoUsuario);
};

// Editar usuario
exports.editarUsuario = async (req, res) => {
  const { id } = req.params;
  const { nombre, correo, contrasena } = req.body;
  let update = { nombre, correo };
  if (contrasena) {
    update.contrasena = await bcrypt.hash(contrasena, 10);
  }
  const usuario = await Usuario.findByIdAndUpdate(id, update, { new: true });
  res.json(usuario);
};

// Eliminar usuario
exports.eliminarUsuario = async (req, res) => {
  const { id } = req.params;
  await Usuario.findByIdAndDelete(id);
  res.json({ mensaje: 'Usuario eliminado' });
};

// Suspender usuario
exports.suspenderUsuario = async (req, res) => {
  const { id } = req.params;
  const usuario = await Usuario.findByIdAndUpdate(id, { suspendido: true }, { new: true });
  res.json(usuario);
};

// Activar usuario
exports.activarUsuario = async (req, res) => {
  const { id } = req.params;
  const usuario = await Usuario.findByIdAndUpdate(id, { suspendido: false }, { new: true });
  res.json(usuario);
};
