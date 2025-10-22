const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const tareasRoutes = require('./routes/tareas');
const usuariosRoutes = require('./routes/usuarios');
const reportesRoutes = require('./routes/reportes');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/asignacionTareas')
  .then(() => console.log('Conectado a MongoDB'))
  .catch(err => console.log('Error al conectar a MongoDB', err));

app.use('/api/auth', authRoutes);
app.use('/api/tareas', tareasRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/reportes', reportesRoutes);

module.exports = app;

if (require.main === module) {
  app.listen(3000, () => console.log('Servidor corriendo en puerto 3000'));
}

