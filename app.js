const express = require('express');
const path = require('path');
const conexion = require('./conexion');

const app = express();
const PORT = process.env.PORT || 3000;


app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

function validarPlatillo(datos) {

    const { nombre, descripcion, categoria, precio, porciones } = datos || {};

    if (!nombre || !descripcion || !categoria ||
        precio == null || precio === '' ||
        porciones == null || porciones === '') {
        return 'Todos los campos son obligatorios';
    }

    if (String(nombre).trim() === '' ||
        String(descripcion).trim() === '' ||
        String(categoria).trim() === '') {
        return 'El nombre, la descripción y la categoría no pueden estar vacíos';
    }

    if (isNaN(precio) || Number(precio) <= 0) {
        return 'El precio debe ser un número mayor a 0';
    }

    if (!Number.isInteger(Number(porciones)) || Number(porciones) < 0) {
        return 'Las porciones deben ser un número entero mayor o igual a 0';
    }

    return null;
}

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/platillos', async (req, res) => {

    try {

        const [platillos] = await conexion.query(
            'SELECT * FROM platillos ORDER BY id DESC'
        );

        res.json(platillos);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: 'Error al consultar los platillos'
        });

    }

});

app.get('/platillos/:id', async (req, res) => {

    try {

        const { id } = req.params;

        const [platillos] = await conexion.query(
            'SELECT * FROM platillos WHERE id = ?',
            [id]
        );

        if (platillos.length === 0) {
            return res.status(404).json({
                error: 'Platillo no encontrado'
            });
        }

        res.json(platillos[0]);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: 'Error al consultar el platillo'
        });

    }

});

app.post('/platillos', async (req, res) => {

    try {

        const mensajeError = validarPlatillo(req.body);

        if (mensajeError) {
            return res.status(400).json({
                error: mensajeError
            });
        }

        const { nombre, descripcion, categoria, precio, porciones } = req.body;

        const sql = `
            INSERT INTO platillos
            (nombre, descripcion, categoria, precio, porciones)
            VALUES (?, ?, ?, ?, ?)
        `;

        const [resultado] = await conexion.query(sql, [
            String(nombre).trim(),
            String(descripcion).trim(),
            String(categoria).trim(),
            Number(precio),
            Number(porciones)
        ]);

        res.status(201).json({
            mensaje: 'Platillo registrado correctamente',
            id: resultado.insertId
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: 'Error al registrar el platillo'
        });

    }

});

app.put('/platillos/:id', async (req, res) => {

    try {

        const { id } = req.params;

        const mensajeError = validarPlatillo(req.body);

        if (mensajeError) {
            return res.status(400).json({
                error: mensajeError
            });
        }

        const { nombre, descripcion, categoria, precio, porciones } = req.body;

        const sql = `
            UPDATE platillos
            SET nombre = ?, descripcion = ?, categoria = ?,
                precio = ?, porciones = ?
            WHERE id = ?
        `;

        const [resultado] = await conexion.query(sql, [
            String(nombre).trim(),
            String(descripcion).trim(),
            String(categoria).trim(),
            Number(precio),
            Number(porciones),
            id
        ]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                error: 'Platillo no encontrado'
            });
        }

        res.json({
            mensaje: 'Platillo actualizado correctamente'
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: 'Error al actualizar el platillo'
        });

    }

});

app.delete('/platillos/:id', async (req, res) => {

    try {

        const { id } = req.params;

        const [resultado] = await conexion.query(
            'DELETE FROM platillos WHERE id = ?',
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                error: 'Platillo no encontrado'
            });
        }

        res.json({
            mensaje: 'Platillo eliminado correctamente'
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: 'Error al eliminar el platillo'
        });

    }

});

app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});
