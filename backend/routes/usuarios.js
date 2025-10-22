const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const usuariosController = require('../controllers/usuariosController');
const validarCampos = require('../middleweares/validarCampos');

router.get('/', usuariosController.getUsuarios);
router.post('/crear', [
  body('nombre', 'El nombre es obligatorio').not().isEmpty(),
  body('correo', 'El correo es obligatorio').isEmail(),
  body('contrasena', 'La contraseña debe tener al menos 6 caracteres').isLength({ min: 6 }),
  validarCampos
], usuariosController.crearUsuario);
router.put('/:id', usuariosController.editarUsuario);
router.delete('/:id', usuariosController.eliminarUsuario);
router.put('/:id/suspender', usuariosController.suspenderUsuario);
router.put('/:id/activar', usuariosController.activarUsuario);

module.exports = router;