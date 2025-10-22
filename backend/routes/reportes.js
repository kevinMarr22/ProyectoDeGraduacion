
const express = require('express');
const router = express.Router();
const reportesController = require('../controllers/reportesController');
// Saldo pendiente y pago
router.get('/saldo-pendiente', reportesController.saldoPendiente);
router.post('/marcar-pagadas', reportesController.marcarPagadas);


// Reporte general por usuario
router.get('/', reportesController.reporteGeneral);


// Filtrado por periodo
router.get('/por-fecha/:periodo', reportesController.reportePorPeriodo);

// Reporte de tareas finalizadas por usuario específico y periodo
router.get('/por-usuario', reportesController.reportePorUsuario);

router.get('/exportar/:formato', async (req, res) => {
  const { formato } = req.params;
  const tareas = await Tarea.find({ estado: 'finalizado' }).populate('asignadoA', 'nombre');

  const resumen = {};
  tareas.forEach(t => {
    const nombre = t.asignadoA.nombre;
    const duracion = calcularDuracion(t);
    if (!resumen[nombre]) resumen[nombre] = { tareas: 0, pagoTotal: 0, totalMin: 0 };
    resumen[nombre].tareas++;
    resumen[nombre].pagoTotal += t.pago;
    resumen[nombre].totalMin += duracion;
  });

  for (const usuario in resumen) {
    resumen[usuario].promedioMin = (resumen[usuario].totalMin / resumen[usuario].tareas).toFixed(2);
  }

  const fecha = new Date();
  const fechaStr = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;

  if (formato === 'excel') {
    const { Parser } = require('json2csv');
    const parser = new Parser();
    const csv = parser.parse(Object.entries(resumen).map(([nombre, datos]) => ({ nombre, ...datos })));
    res.header('Content-Type', 'text/csv');
    res.attachment(`reporte_${fechaStr}.csv`);
    return res.send(csv);
  } else if (formato === 'pdf') {
    const PDFDocument = require('pdfkit');
    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=reporte_${fechaStr}.pdf`);
    doc.pipe(res);
    doc.fontSize(18).text('Reporte de Tareas Finalizadas', { align: 'center' });
    doc.moveDown();
    for (let nombre in resumen) {
      const r = resumen[nombre];
      doc.fontSize(12).text(`Usuario: ${nombre}\nTareas: ${r.tareas}\nTotal: Q${r.pagoTotal}\nTiempo Total: ${r.totalMin} min\nPromedio: ${r.promedioMin} min\n\n`);
    }
    doc.end();
  } else {
    res.status(400).json({ error: 'Formato no soportado' });
  }
});

module.exports = router;
router.get('/estado-usuarios', async (req, res) => {
  const Tarea = require('../models/Tarea');
  const Usuario = require('../models/Usuario');

  const usuarios = await Usuario.find({ rol: 'usuario' });
  const tareasEnProgreso = await Tarea.find({ estado: 'en progreso' });

  const enProgresoIds = tareasEnProgreso.map(t => t.asignadoA?.toString());

  const estados = usuarios.map(u => ({
    nombre: u.nombre,
    correo: u.correo,
    estado: enProgresoIds.includes(u._id.toString()) ? 'activo' : 'inactivo'
  }));

  res.json(estados);
});