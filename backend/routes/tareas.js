const express = require('express');
const router = express.Router();

const tareasController = require('../controllers/tareasController');

router.post('/crear', tareasController.crearTarea);
router.get('/todas', tareasController.getTareas);
router.put('/asignar/:id', tareasController.asignarTarea);
router.put('/finalizar/:id', tareasController.finalizarTarea);
router.put('/:id', tareasController.editarTarea); // Nueva ruta para editar tarea
// Eliminar tarea
router.delete('/:id', tareasController.eliminarTarea);
module.exports = router;
