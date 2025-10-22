// Editar tarea
exports.editarTarea = async (req, res) => {
  const { id } = req.params;
  const errorMsg = validarTareaInput(req.body);
  if (errorMsg) return res.status(400).json({ message: errorMsg });
  try {
    const tarea = await Tarea.findById(id);
    if (!tarea) return res.status(404).json({ message: 'Tarea no encontrada' });
    if (tarea.asignadoA) {
      return res.status(403).json({ message: 'No se puede modificar una tarea que ya fue asignada.' });
    }
    if (tarea.estado === 'finalizado') {
      return res.status(403).json({ message: 'No se puede modificar una tarea que ya fue finalizada.' });
    }
    tarea.titulo = req.body.titulo.trim();
    tarea.descripcion = req.body.descripcion.trim();
    tarea.pago = Number(req.body.pago);
    await tarea.save();
    res.json(tarea);
  } catch (error) {
    res.status(500).json({ message: 'Error al editar la tarea', error: error.message });
  }
};

const Tarea = require('../models/Tarea');


// Obtener todas las tareas
exports.getTareas = async (req, res) => {
  try {
    const tareas = await Tarea.find().populate('asignadoA');
    res.json(tareas);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener las tareas', error: error.message });
  }
};


// Validación simple de campos requeridos
function validarTareaInput(body) {
  if (!body.titulo || typeof body.titulo !== 'string' || body.titulo.trim() === '') return 'El título es obligatorio.';
  if (!body.descripcion || typeof body.descripcion !== 'string' || body.descripcion.trim() === '') return 'La descripción es obligatoria.';
  if (body.pago === undefined || isNaN(Number(body.pago))) return 'El pago debe ser un número.';
  return null;
}

// Crear tarea
exports.crearTarea = async (req, res) => {
  const errorMsg = validarTareaInput(req.body);
  if (errorMsg) return res.status(400).json({ message: errorMsg });
  try {
    const nuevaTarea = new Tarea({
      titulo: req.body.titulo.trim(),
      descripcion: req.body.descripcion.trim(),
      pago: Number(req.body.pago),
      estado: 'pendiente',
      pagado: false
    });
    await nuevaTarea.save();
    res.status(201).json(nuevaTarea);
  } catch (error) {
    res.status(500).json({ message: 'Error al crear la tarea', error: error.message });
  }
};


// Asignar tarea
exports.asignarTarea = async (req, res) => {
  const { id } = req.params;
  const { usuarioId } = req.body;
  if (!usuarioId) return res.status(400).json({ message: 'El usuarioId es obligatorio para asignar la tarea.' });
  try {
    const tarea = await Tarea.findById(id);
    if (!tarea) {
      return res.status(404).json({ message: 'Tarea no encontrada' });
    }
    if (tarea.asignadoA) {
      return res.status(400).json({ message: 'La tarea ya está asignada a otro usuario.' });
    }
    if (tarea.estado === 'finalizado') {
      return res.status(400).json({ message: 'No se puede asignar una tarea finalizada.' });
    }
    tarea.asignadoA = usuarioId;
    tarea.estado = 'en progreso';
    tarea.fechaAsignacion = new Date();
    await tarea.save();
    res.json(tarea);
  } catch (error) {
    res.status(500).json({ message: 'Error al asignar la tarea', error: error.message });
  }
};



// Finalizar tarea
exports.finalizarTarea = async (req, res) => {
  const { id } = req.params;
  // Permitir finalizar aunque no se envíe usuarioId (frontend no lo envía)
  let usuarioId = req.body && req.body.usuarioId;
  try {
    const tarea = await Tarea.findById(id);
    if (!tarea) {
      return res.status(404).json({ message: 'Tarea no encontrada' });
    }
    if (!tarea.asignadoA) {
      return res.status(400).json({ message: 'No se puede finalizar una tarea que no ha sido asignada.' });
    }
    if (tarea.estado === 'finalizado') {
      return res.status(400).json({ message: 'La tarea ya está finalizada.' });
    }
    // Si no se envía usuarioId, usar el asignado
    if (!usuarioId) usuarioId = tarea.asignadoA.toString();
    // Solo el usuario asignado puede finalizar
    if (tarea.asignadoA.toString() !== usuarioId) {
      return res.status(403).json({ message: 'Solo el usuario asignado puede finalizar la tarea.' });
    }
    tarea.estado = 'finalizado';
    tarea.fechaFinalizacion = new Date();
    await tarea.save();
    res.json(tarea);
  } catch (error) {
    res.status(500).json({ message: 'Error al finalizar la tarea', error: error.message });
  }
};


// Eliminar tarea
exports.eliminarTarea = async (req, res) => {
  const { id } = req.params;
  try {
    const tarea = await Tarea.findByIdAndDelete(id);
    if (!tarea) {
      return res.status(404).json({ message: 'Tarea no encontrada' });
    }
    res.json({ message: 'Tarea eliminada correctamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar la tarea', error: error.message });
  }
};
