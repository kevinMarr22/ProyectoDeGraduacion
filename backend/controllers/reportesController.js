// Marcar tareas como pagadas para un usuario (por periodo)
exports.marcarPagadas = async (req, res) => {
  const { usuarioId, periodo } = req.body;
  const ahora = new Date();
  let desde;
  if (periodo === 'dia') {
    desde = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  } else if (periodo === 'semana') {
    const diaSemana = ahora.getDay();
    desde = new Date(ahora);
    desde.setDate(ahora.getDate() - diaSemana);
  } else if (periodo === 'mes') {
    desde = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
  }
  const filtro = { estado: 'finalizado', asignadoA: usuarioId, pagado: false };
  if (desde) filtro.fechaFinalizacion = { $gte: desde };
  await require('../models/Tarea').updateMany(filtro, { pagado: true });
  res.json({ ok: true });
};

// Obtener saldo pendiente por usuario y periodo
exports.saldoPendiente = async (req, res) => {
  const { usuarioId, periodo } = req.query;
  const ahora = new Date();
  let desde;
  if (periodo === 'dia') {
    desde = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  } else if (periodo === 'semana') {
    const diaSemana = ahora.getDay();
    desde = new Date(ahora);
    desde.setDate(ahora.getDate() - diaSemana);
  } else if (periodo === 'mes') {
    desde = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
  }
  const filtro = { estado: 'finalizado', asignadoA: usuarioId, pagado: false };
  if (desde) filtro.fechaFinalizacion = { $gte: desde };
  const tareas = await require('../models/Tarea').find(filtro);
  const total = tareas.reduce((sum, t) => sum + (t.pago || 0), 0);
  res.json({ total, tareas });
};
const Tarea = require('../models/Tarea');

function calcularDuracion(tarea) {
  if (!tarea.fechaAsignacion || !tarea.fechaFinalizacion) return null;
  const ms = new Date(tarea.fechaFinalizacion) - new Date(tarea.fechaAsignacion);
  const minutos = Math.floor(ms / 60000);
  return minutos;
}

// Reporte general por usuario
exports.reporteGeneral = async (req, res) => {
  const tareas = await Tarea.find({ estado: 'finalizado' }).populate('asignadoA', 'nombre');
  const resumen = {};
  const sinAsignar = [];
  tareas.forEach(t => {
    if (!t.asignadoA) {
      // Guardar tareas sin asignar para mostrar individualmente
      sinAsignar.push({
        titulo: t.titulo,
        descripcion: t.descripcion,
        pago: t.pago,
        totalMin: calcularDuracion(t),
        fechaFinalizacion: t.fechaFinalizacion
      });
      return;
    }
    const nombre = t.asignadoA.nombre;
    const duracion = calcularDuracion(t);
    if (!resumen[nombre]) resumen[nombre] = { tareas: 0, pagoTotal: 0, totalMin: 0 };
    resumen[nombre].tareas++;
    resumen[nombre].pagoTotal += t.pago;
    if (duracion) resumen[nombre].totalMin += duracion;
  });
  for (const usuario in resumen) {
    resumen[usuario].promedioMin = (resumen[usuario].totalMin / resumen[usuario].tareas).toFixed(2);
  }
  if (sinAsignar.length > 0) {
    resumen['Sin asignar'] = { tareas: '-', pagoTotal: '-', totalMin: '-', promedioMin: '-', detalles: sinAsignar };
  }
  res.json(resumen);
};

// Reporte filtrado por periodo (dia, semana, mes)
exports.reportePorPeriodo = async (req, res) => {
  const { periodo } = req.params;
  const ahora = new Date();
  let desde;
  if (periodo === 'dia') {
    desde = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  } else if (periodo === 'semana') {
    const diaSemana = ahora.getDay();
    desde = new Date(ahora);
    desde.setDate(ahora.getDate() - diaSemana);
  } else if (periodo === 'mes') {
    desde = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
  } else {
    return res.status(400).json({ error: 'Periodo inválido' });
  }
  const tareas = await Tarea.find({ estado: 'finalizado', fechaFinalizacion: { $gte: desde } }).populate('asignadoA', 'nombre');
  const resumen = {};
  tareas.forEach(t => {
    const nombre = t.asignadoA?.nombre || 'Sin asignar';
    const duracion = calcularDuracion(t);
    if (!resumen[nombre]) resumen[nombre] = { tareas: 0, pagoTotal: 0, totalMin: 0 };
    resumen[nombre].tareas++;
    resumen[nombre].pagoTotal += t.pago;
    if (duracion) resumen[nombre].totalMin += duracion;
  });
  for (const usuario in resumen) {
    resumen[usuario].promedioMin = (resumen[usuario].totalMin / resumen[usuario].tareas).toFixed(2);
  }
  res.json(resumen);
};

// Reporte de tareas finalizadas por usuario específico y periodo
exports.reportePorUsuario = async (req, res) => {
  const { usuarioId, periodo } = req.query;
  const ahora = new Date();
  let desde;
  if (periodo === 'dia') {
    desde = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  } else if (periodo === 'semana') {
    const diaSemana = ahora.getDay();
    desde = new Date(ahora);
    desde.setDate(ahora.getDate() - diaSemana);
  } else if (periodo === 'mes') {
    desde = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
  }
  const filtro = { estado: 'finalizado' };
  if (desde) filtro.fechaFinalizacion = { $gte: desde };
  if (usuarioId) filtro.asignadoA = usuarioId;
  const tareas = await Tarea.find(filtro).populate('asignadoA', 'nombre');
  res.json(tareas);
};
