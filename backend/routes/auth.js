const express = require('express');
const router = express.Router();
const Usuario = require('../models/Usuario');
const bcrypt = require('bcrypt');

router.post('/login', async (req, res) => {
  const { correo, contrasena } = req.body;
  const usuario = await Usuario.findOne({ correo });
  if (!usuario) return res.status(401).json({ mensaje: 'Credenciales incorrectas' });
  const match = await bcrypt.compare(contrasena, usuario.contrasena);
  if (!match) return res.status(401).json({ mensaje: 'Credenciales incorrectas' });
  res.json({ rol: usuario.rol, id: usuario._id, nombre: usuario.nombre });
});

module.exports = router;