const express = require('express');
const app = express();
const port = 3000; 

const mysql = require('mysql2/promise');
const cors = require('cors');
const session = require('express-session');


app.use(express.json()); 

app.use(cors({
  origin: 'http://localhost:5173', 
  credentials: true 
}));

app.use(session({
  secret: 'cookies prueba',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false } 
}));


const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '', 
  database: 'login',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Rutas
app.get('/', (req, res) => {
  res.send('Servidor funcionando correctamente');
});

// Ruta de Login
app.post('/login', async (req, res) => {
  const { usuario, clave } = req.body; 

  try {
    const [results] = await pool.query(
      "SELECT * FROM `usuarios` WHERE `usuario` = ? AND `clave` = ?",
      [usuario, clave]
    );

    if (results.length > 0) { 
      req.session.usuario = usuario;
      return res.status(200).json({ mensaje: 'Inicio de sesión correcto' });
    } else {
      return res.status(401).json({ error: 'Datos incorrectos' });
    }
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
});

app.get('/validar', (req, res) => {
  if (req.session.usuario) {
    return res.status(200).json({ mensaje: 'Sesión activa', usuario: req.session.usuario });
  } else {
    return res.status(401).json({ error: 'No autorizado' });
  }
});


app.listen(port, () => {
  console.log(`Servidor corriendo en http://localhost:${port}`);
});


// Ruta de Registro de Usuarios 
app.post('/register', async (req, res) => {
  const { usuario, clave, nombre, correo } = req.body;

  if (!usuario || !clave || !nombre || !correo) {
    return res.status(400).json({ error: 'Todos los campos son obligatorios' });
  }

  try {
        const [result] = await pool.query(
      "INSERT INTO `usuarios` (`usuario`, `clave`, `nombre`, `correo`) VALUES (?, ?, ?, ?)",
      [usuario, clave, nombre, correo]
    );

    return res.status(201).json({ mensaje: 'Usuario registrado correctamente' });
  } catch (err) {
    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'El nombre de usuario o correo ya existe' });
    }
    return res.status(500).json({ error: 'Error interno del servidor al registrar' });
  }
});
app.get('/vinos', async (req, res) => {
  try {
    const [results] = await pool.query("SELECT * FROM `vinos`");
    return res.status(200).json(results);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Error al obtener los vinos' });
  }
});

app.post('/vinos', async (req, res) => {
  const { nombre, tipo, precio } = req.body;
  if (!nombre || !tipo || !precio) {
    return res.status(400).json({ error: 'Todos los campos son obligatorios' });
  }
  try {
    const [result] = await pool.query(
      "INSERT INTO `vinos` (`nombre`, `tipo`, `precio`) VALUES (?, ?, ?)",
      [nombre, tipo, precio]
    );
        return res.status(201).json({ id: result.insertId, nombre, tipo, precio });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Error al guardar el vino' });
  }
});

app.put('/vinos/:id', async (req, res) => {
  const { id } = req.params;
  const { nombre, tipo, precio } = req.body;
  try {
    await pool.query(
      "UPDATE `vinos` SET `nombre` = ?, `tipo` = ?, `precio` = ? WHERE `id` = ?",
      [nombre, tipo, precio, id]
    );
    return res.status(200).json({ mensaje: 'Vino actualizado correctamente' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Error al actualizar el vino' });
  }
});

app.delete('/vinos/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query("DELETE FROM `vinos` WHERE `id` = ?", [id]);
    return res.status(200).json({ mensaje: 'Vino eliminado correctamente' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Error al eliminar el vino' });
  }
});