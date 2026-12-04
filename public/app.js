const API = '/platillos';

function mostrarEnTabla(platillos) {

    const tabla = document.getElementById('tablaPlatillos');

    if (platillos.length === 0) {
        tabla.innerHTML = `
            <tr>
                <td colspan="7" class="sin-datos">No hay platillos para mostrar</td>
            </tr>
        `;
        return;
    }

    tabla.innerHTML = '';

    platillos.forEach(platillo => {

        tabla.innerHTML += `
            <tr>
                <td>${platillo.id}</td>
                <td>${platillo.nombre}</td>
                <td>${platillo.descripcion}</td>
                <td>${platillo.categoria}</td>
                <td>$${Number(platillo.precio).toFixed(2)}</td>
                <td>${platillo.porciones}</td>
                <td>
                    <button class="btn-editar"
                        onclick="seleccionarPlatillo(${platillo.id})">
                        Editar
                    </button>

                    <button class="btn-eliminar"
                        onclick="eliminarPlatillo(${platillo.id})">
                        Eliminar
                    </button>
                </td>
            </tr>
        `;
    });
}


async function consultarPlatillos() {

    try {
        const respuesta = await fetch(API);

        if (!respuesta.ok) {
            throw new Error('No fue posible consultar los platillos');
        }

        const platillos = await respuesta.json();

        mostrarEnTabla(platillos);

    } catch (error) {
        mostrarMensaje(error.message, true);
    }
}


async function buscarPorId() {

    const id = document.getElementById('buscarId').value.trim();

    if (id === '') {
        mostrarMensaje('Escribe el ID del platillo que quieres buscar', true);
        return;
    }

    try {
        const respuesta = await fetch(`${API}/${id}`);
        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            mostrarEnTabla([]);
            throw new Error(resultado.error);
        }

        mostrarEnTabla([resultado]);
        mostrarMensaje(`Platillo con ID ${id} encontrado`);

    } catch (error) {
        mostrarMensaje(error.message, true);
    }
}


async function guardarPlatillo() {

    const platillo = obtenerDatosFormulario();

    if (!platillo) return;

    try {
        const respuesta = await fetch(API, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(platillo)
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.error);
        }

        limpiarFormulario();
        mostrarMensaje(resultado.mensaje);
        consultarPlatillos();

    } catch (error) {
        mostrarMensaje(error.message, true);
    }
}


async function seleccionarPlatillo(id) {

    try {
        const respuesta = await fetch(`${API}/${id}`);

        if (!respuesta.ok) {
            throw new Error('No se encontró el platillo');
        }

        const platillo = await respuesta.json();

        document.getElementById('id').value = platillo.id;
        document.getElementById('nombre').value = platillo.nombre;
        document.getElementById('descripcion').value = platillo.descripcion;
        document.getElementById('categoria').value = platillo.categoria;
        document.getElementById('precio').value = platillo.precio;
        document.getElementById('porciones').value = platillo.porciones;

        document.getElementById('btnActualizar').disabled = false;
        document.getElementById('btnGuardar').disabled = true;

        mostrarMensaje(`Editando el platillo con ID ${platillo.id}`);

        document.getElementById('nombre').focus();
        document.getElementById('nombre').scrollIntoView({ behavior: 'smooth', block: 'center' });

    } catch (error) {
        mostrarMensaje(error.message, true);
    }
}


async function actualizarPlatillo() {

    const id = document.getElementById('id').value;
    const platillo = obtenerDatosFormulario();

    if (!id || !platillo) return;

    try {
        const respuesta = await fetch(`${API}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(platillo)
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.error);
        }

        limpiarFormulario();
        mostrarMensaje(resultado.mensaje);
        consultarPlatillos();

    } catch (error) {
        mostrarMensaje(error.message, true);
    }
}


async function eliminarPlatillo(id) {

    const confirmar = confirm('¿Estás seguro de eliminar este platillo?');

    if (!confirmar) return;

    try {
        const respuesta = await fetch(`${API}/${id}`, {
            method: 'DELETE'
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.error);
        }

        if (document.getElementById('id').value === String(id)) {
            limpiarFormulario();
        }

        mostrarMensaje(resultado.mensaje);
        consultarPlatillos();

    } catch (error) {
        mostrarMensaje(error.message, true);
    }
}

function obtenerDatosFormulario() {

    const nombre = document.getElementById('nombre').value.trim();
    const descripcion = document.getElementById('descripcion').value.trim();
    const categoria = document.getElementById('categoria').value;
    const precioTexto = document.getElementById('precio').value;
    const porcionesTexto = document.getElementById('porciones').value;

    if (!nombre) {
        mostrarMensaje('El nombre del platillo es obligatorio', true);
        return null;
    }

    if (!descripcion) {
        mostrarMensaje('La descripción es obligatoria', true);
        return null;
    }

    if (!categoria) {
        mostrarMensaje('Selecciona una categoría', true);
        return null;
    }

    if (precioTexto === '') {
        mostrarMensaje('El precio es obligatorio', true);
        return null;
    }

    if (porcionesTexto === '') {
        mostrarMensaje('Las porciones disponibles son obligatorias', true);
        return null;
    }

    const precio = Number(precioTexto);
    const porciones = Number(porcionesTexto);

    if (!Number.isFinite(precio) || precio <= 0) {
        mostrarMensaje('El precio debe ser un número mayor a 0', true);
        return null;
    }

    if (!Number.isInteger(porciones) || porciones < 0) {
        mostrarMensaje('Las porciones deben ser un número entero mayor o igual a 0', true);
        return null;
    }

    return { nombre, descripcion, categoria, precio, porciones };
}


function limpiarFormulario() {

    document.getElementById('id').value = '';
    document.getElementById('nombre').value = '';
    document.getElementById('descripcion').value = '';
    document.getElementById('categoria').value = '';
    document.getElementById('precio').value = '';
    document.getElementById('porciones').value = '';

    document.getElementById('btnActualizar').disabled = true;
    document.getElementById('btnGuardar').disabled = false;

    mostrarMensaje('');
}


function mostrarMensaje(mensaje, error = false) {

    const elemento = document.getElementById('mensaje');

    elemento.textContent = mensaje;
    elemento.classList.toggle('error', error);
}


document.addEventListener('DOMContentLoaded', () => {
    consultarPlatillos();

    document.getElementById('mensaje').addEventListener('click', () => mostrarMensaje(''));
});
