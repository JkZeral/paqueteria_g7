// UTILIDADES DE INTERFAZ

function escapeHtml(valor) {
    return String(valor ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function renderTableMessage(tabla, columnas, texto, clase = 'empty-state') {
    if (!tabla) return;

    const fila = document.createElement('tr');
    const celda = document.createElement('td');

    celda.colSpan = columnas;
    celda.className = clase;
    celda.textContent = texto;

    fila.appendChild(celda);
    tabla.replaceChildren(fila);
}

function renderTableLoading(tabla, columnas, texto = 'Cargando información...') {
    renderTableMessage(tabla, columnas, texto, 'loading-state');
}

function notificar(mensaje, tipo = '') {
    const texto = String(mensaje || 'Operación completada.');
    let contenedor = document.getElementById('toasts');

    if (!contenedor) {
        contenedor = document.createElement('div');
        contenedor.id = 'toasts';
        contenedor.className = 'toasts';
        contenedor.setAttribute('aria-live', 'polite');
        contenedor.setAttribute('aria-atomic', 'true');
        document.body.appendChild(contenedor);
    }

    const tipoEfectivo = tipo || (
        /no se pudo|no pudieron|no se encontr|no se encontró|error|incorrect/i.test(texto)
            ? 'error'
            : /correctamente|registrado|actualizado|eliminado|guardado|exitoso/i.test(texto)
                ? 'success'
                : 'info'
    );

    const toast = document.createElement('div');
    toast.className = `toast-professional toast-${tipoEfectivo}`;
    toast.setAttribute('role', tipoEfectivo === 'error' ? 'alert' : 'status');

    const icono = document.createElement('i');
    icono.className = tipoEfectivo === 'error'
        ? 'bi bi-exclamation-circle'
        : tipoEfectivo === 'success'
            ? 'bi bi-check-circle'
            : 'bi bi-info-circle';
    icono.setAttribute('aria-hidden', 'true');

    const contenido = document.createElement('div');
    const titulo = document.createElement('strong');
    titulo.textContent = tipoEfectivo === 'error'
        ? 'No se pudo completar'
        : tipoEfectivo === 'success'
            ? 'Operación correcta'
            : 'Información';

    const detalle = document.createElement('p');
    detalle.textContent = texto;

    contenido.append(titulo, detalle);

    const cerrar = document.createElement('button');
    cerrar.type = 'button';
    cerrar.className = 'toast-close';
    cerrar.setAttribute('aria-label', 'Cerrar notificación');
    cerrar.textContent = '×';
    cerrar.addEventListener('click', () => toast.remove());

    toast.append(icono, contenido, cerrar);
    contenedor.appendChild(toast);

    window.setTimeout(() => toast.remove(), 5000);
}

function renderLoginMessage(tipo, texto) {
    const mensaje = document.getElementById('mensajeLogin');
    if (!mensaje) return;

    const alerta = document.createElement('div');
    alerta.className = `alert alert-${tipo}`;
    alerta.setAttribute('role', 'alert');
    alerta.textContent = texto;

    mensaje.replaceChildren(alerta);
}

function formatearFecha(valor) {
    if (!valor) return 'Sin fecha';

    const fecha = new Date(String(valor).replace(' ', 'T'));
    if (Number.isNaN(fecha.getTime())) return String(valor);

    return new Intl.DateTimeFormat('es', {
        dateStyle: 'medium',
        timeStyle: 'short'
    }).format(fecha);
}

function etiquetaEstado(estado) {
    const estados = {
        registrado: 'Registrado',
        recogido: 'Recogido',
        en_transito: 'En tránsito',
        entregado: 'Entregado',
        activo: 'Activo',
        inactivo: 'Inactivo'
    };

    return estados[estado] || (estado ? String(estado) : 'Sin estado');
}

function cancelarFormulario(idPanel, idFormulario) {
    const panel = document.getElementById(idPanel);
    const formulario = document.getElementById(idFormulario);

    if (formulario) {
        formulario.reset();
        delete formulario.dataset.idEditar;
        delete formulario.dataset.codigoSeguimiento;
    }

    if (idFormulario === 'formCliente') limpiarErrorCi();

    if (idFormulario === 'formEnvio') {
        const estadoEnvio = document.getElementById('estadoEnvio');
        if (estadoEnvio) estadoEnvio.disabled = false;
    }

    if (panel) panel.style.display = 'none';
}

function formatoNumero(valor) {
    const numero = Number(valor);
    return Number.isFinite(numero) ? numero.toLocaleString('es', { maximumFractionDigits: 2 }) : '0';
}


document.addEventListener('keydown', event => {
    const objetivo = event.target;

    if (
        objetivo instanceof Element &&
        objetivo.classList.contains('dashboard-card') &&
        (event.key === 'Enter' || event.key === ' ')
    ) {
        event.preventDefault();
        objetivo.click();
    }
});


// INICIO DE SESION

const formularioLogin = document.getElementById('formLogin');

if (formularioLogin) {

    formularioLogin.addEventListener('submit', async function(event) {

        event.preventDefault();

        if (formularioLogin.dataset.sending === 'true') return;
        formularioLogin.dataset.sending = 'true';

        const botonIngresar = formularioLogin.querySelector('button[type="submit"]');
        if (botonIngresar) botonIngresar.disabled = true;
        formularioLogin.setAttribute('aria-busy', 'true');

        const usuario = document.getElementById('usuario').value.trim();
        const password = document.getElementById('password').value;

        try {

            const respuesta = await fetch('/login', {
                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({
                    usuario: usuario,
                    password: password
                })
            });

            const datos = await respuesta.json();

            if (respuesta.ok) {

                localStorage.setItem('token', datos.token);

                renderLoginMessage('success', 'Inicio de sesión exitoso.');

                // Ir al panel principal
                window.location.href = '/dashboard';

            } else {

                renderLoginMessage(
                    'danger',
                    datos.mensaje || datos.msg || 'Usuario o contraseña incorrectos.'
                );
            }

        } catch (error) {

            renderLoginMessage('danger', 'No se pudo conectar con el servidor.');

            console.error('Error:', error);
        } finally {
            delete formularioLogin.dataset.sending;
            formularioLogin.removeAttribute('aria-busy');
            if (botonIngresar) botonIngresar.disabled = false;
        }

    });

}


// PROTEGER EL PANEL PRINCIPAL

const token = localStorage.getItem('token');

if (window.location.pathname === '/dashboard' && !token) {

    window.location.href = '/';
}


// CERRAR SESION

const botonCerrarSesion = document.getElementById('btnCerrarSesion');

if (botonCerrarSesion) {

    botonCerrarSesion.addEventListener('click', function() {

        localStorage.removeItem('token');

        window.location.href = '/';

    });

}


// MOSTRAR SECCION DEL SISTEMA
function mostrarSeccion(seccion) {

    const secciones = [
        'inicio',
        'clientes',
        'repartidores',
        'envios',
        'paquetes',
        'seguimiento',
        'reportes'
    ];

    secciones.forEach(nombre => {

        const elemento = document.getElementById(
            nombre === 'inicio' ? 'seccion-inicio' : `seccion-${nombre}`
        );

        if (elemento) {
            elemento.style.display = 'none';
        }

        const menu = document.getElementById(`menu-${nombre}`);

        if (menu) {
            menu.classList.remove('active');
            menu.removeAttribute('aria-current');
        }
    });

    const seccionActiva = document.getElementById(
        seccion === 'inicio' ? 'seccion-inicio' : `seccion-${seccion}`
    );

    if (seccionActiva) {
        seccionActiva.style.display = 'block';
    }

    const menuActivo = document.getElementById(`menu-${seccion}`);

    if (menuActivo) {
        menuActivo.classList.add('active');
        menuActivo.setAttribute('aria-current', 'page');
    }

    if (seccion === 'clientes') cargarClientes();
    if (seccion === 'repartidores') cargarRepartidores();
    if (seccion === 'envios') cargarEnvios();
    if (seccion === 'paquetes') cargarPaquetes();

    if (seccion === 'seguimiento') {
        cargarCodigosSeguimiento();
    }
}

// VOLVER AL PANEL PRINCIPAL
function volverPanel() {
    mostrarSeccion('inicio');
}



// MOSTRAR FORMULARIO DE CLIENTES

function normalizarCi(valor) {
    return String(valor ?? '').replace(/\s/g, '').toUpperCase();
}

function mostrarErrorCi(mensaje) {
    const campoCi = document.getElementById('ciCliente');
    const errorCi = document.getElementById('ciClienteError');

    if (campoCi) {
        campoCi.setAttribute('aria-invalid', 'true');
        campoCi.focus();
    }

    if (errorCi) {
        errorCi.textContent = mensaje;
        errorCi.hidden = false;
    }
}

function limpiarErrorCi() {
    const campoCi = document.getElementById('ciCliente');
    const errorCi = document.getElementById('ciClienteError');

    if (campoCi) campoCi.removeAttribute('aria-invalid');

    if (errorCi) {
        errorCi.textContent = '';
        errorCi.hidden = true;
    }
}

function mostrarFormularioCliente() {

    const panel = document.getElementById('formularioCliente');
    const form = document.getElementById('formCliente');

    limpiarErrorCi();

    if (panel.style.display === 'none') {
        form.reset();
        delete form.dataset.idEditar;
        panel.style.display = 'block';
    } else if (form.dataset.idEditar) {
        form.reset();
        delete form.dataset.idEditar;
        panel.style.display = 'block';
    } else {
        form.reset();
        delete form.dataset.idEditar;
        panel.style.display = 'none';
    }

}


// CONSULTAR Y MOSTRAR CLIENTES

let filtroCI = '';
let consultaClientes = 0;
const busquedaCI = document.getElementById('formBuscarCI');

function abrirRegistroConCi(ci) {
    const panel = document.getElementById('formularioCliente');
    const formulario = document.getElementById('formCliente');
    const campoCi = document.getElementById('ciCliente');

    if (!panel || !formulario || !campoCi) return;

    // Asegurar que sea registro nuevo, no edición de un cliente anterior.
    formulario.reset();
    delete formulario.dataset.idEditar;
    delete formulario.dataset.codigoSeguimiento;

    limpiarErrorCi();

    panel.style.display = 'block';
    campoCi.value = ci;

    // CI ya fue encontrado; pedir completar el resto de los datos.
    document.getElementById('nombresCliente').focus();

    if (panel.scrollIntoView) {
        panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    notificar(
        'No se encontró ningún cliente con ese CI. Complete los datos para registrar.',
        'info'
    );
}

async function buscarOProcederARegistrarPorCi() {
    const campoBusqueda = document.getElementById('buscarCI');
    const tabla = document.getElementById('tablaClientes');
    const token = localStorage.getItem('token');
    const ci = normalizarCi(campoBusqueda.value);

    campoBusqueda.value = ci;

    if (!ci) {
        filtroCI = '';
        await cargarClientes();
        return;
    }

    if (ci.length > 20) {
        filtroCI = ci;
        renderTableMessage(tabla, 8, 'El CI debe tener hasta 20 caracteres.', 'empty-state text-danger');
        return;
    }

    renderTableLoading(tabla, 8, 'Buscando CI...');

    try {
        // Primero consultar si existe; incluir activos e inactivos.
        const parametros = new URLSearchParams({
            todos: 'true',
            ci: ci
        });

        const respuestaBusqueda = await fetch('/clientes?' + parametros, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!respuestaBusqueda.ok) {
            throw new Error('No se pudo verificar si el CI ya existe.');
        }

        const clientesConCi = await respuestaBusqueda.json();

        if (clientesConCi.length === 0) {
            // No existe → proceder al registro, con CI precargado.
            filtroCI = ci;
            renderTableMessage(tabla, 8, 'No se encontró ningún cliente con ese CI. Se abrió el registro.');
            abrirRegistroConCi(ci);
            return;
        }

        // Sí existe → mostrar el registro encontrado; no registrar otro.
        filtroCI = ci;
        await cargarClientes();
    } catch (error) {
        console.error('Error al buscar por CI:', error);
        renderTableMessage(
            tabla,
            8,
            'No se pudo verificar el CI. Revisa la conexión e inténtalo de nuevo.',
            'empty-state text-danger'
        );
        notificar(error.message || 'Error al conectar con el servidor.', 'error');
    }
}

busquedaCI?.addEventListener('submit', async event => {
    event.preventDefault();
    await buscarOProcederARegistrarPorCi();
});
busquedaCI?.addEventListener('reset', () => {
    filtroCI = '';
    cargarClientes();
});

async function cargarClientes() {
    const consulta = ++consultaClientes;

    const tabla = document.getElementById('tablaClientes');
    if (!tabla) return;

    const token = localStorage.getItem('token');

    renderTableLoading(tabla, 8, 'Cargando clientes...');

    try {

        const parametros = new URLSearchParams({ incluir_ci: '1' });
        if (filtroCI) parametros.set('ci', filtroCI);
        const respuesta = await fetch('/clientes?' + parametros, {
            headers: { Authorization: 'Bearer ' + token }
        });
        if (!respuesta.ok) throw new Error('No se pudo consultar la lista.');

        const clientes = await respuesta.json();

        if (consulta !== consultaClientes) return;

        if (!clientes.length) {
            renderTableMessage(
                tabla,
                8,
                filtroCI
                    ? 'No se encontraron clientes con ese CI.'
                    : 'No hay clientes registrados.'
            );
            return;
        }

        tabla.innerHTML = clientes.map((cliente, indice) => `
            <tr>
                <td>${indice + 1}</td>
                <td>${escapeHtml(cliente.nombres)}</td>
                <td>${escapeHtml(cliente.apellidos)}</td>
                <td>${escapeHtml(cliente.ci || 'Pendiente')}</td>
                <td>${escapeHtml(cliente.telefono)}</td>
                <td>${escapeHtml(cliente.correo || 'Sin correo')}</td>
                <td>${escapeHtml(cliente.direccion)}</td>
                <td class="table-actions">
                    <button
                        type="button"
                        class="btn btn-warning btn-sm"
                        aria-label="Editar cliente ${escapeHtml(cliente.nombres)} ${escapeHtml(cliente.apellidos)}"
                        onclick="editarCliente(${Number(cliente.id_cliente)})">
                        <i class="bi bi-pencil" aria-hidden="true"></i> Editar
                    </button>

                    <button
                        type="button"
                        class="btn btn-danger btn-sm"
                        aria-label="Eliminar cliente ${escapeHtml(cliente.nombres)} ${escapeHtml(cliente.apellidos)}"
                        onclick="eliminarCliente(${Number(cliente.id_cliente)})">
                        <i class="bi bi-trash" aria-hidden="true"></i> Eliminar
                    </button>
                </td>
            </tr>
        `).join('');

    } catch (error) {
        if (consulta !== consultaClientes) return;
        console.error('Error al cargar clientes:', error);

        renderTableMessage(
            tabla,
            8,
            'No se pudieron cargar los clientes. Revisa la conexión e inténtalo de nuevo.',
            'empty-state text-danger'
        );
    }

}



// REGISTRAR Y ACTUALIZAR CLIENTES

const formularioCliente = document.getElementById('formCliente');

if (formularioCliente) {

    const campoCi = document.getElementById('ciCliente');

    if (campoCi) {
        campoCi.addEventListener('input', limpiarErrorCi);
        campoCi.addEventListener('blur', function() {
            campoCi.value = normalizarCi(campoCi.value);
        });
    }

    formularioCliente.addEventListener('submit', async function(event) {

        event.preventDefault();

        if (formularioCliente.dataset.sending === 'true') return;
        formularioCliente.dataset.sending = 'true';

        const botonGuardar = formularioCliente.querySelector('button[type="submit"]');
        if (botonGuardar) botonGuardar.disabled = true;
        formularioCliente.setAttribute('aria-busy', 'true');
        limpiarErrorCi();

        const token = localStorage.getItem('token');
        const idEditar = formularioCliente.dataset.idEditar;
        const campoCi = document.getElementById('ciCliente');
        const ciNormalizado = normalizarCi(campoCi.value);

        // Reutilizar el valor normalizado en la consulta, verificación y registro.
        campoCi.value = ciNormalizado;

        const nuevoCliente = {
            ci: ciNormalizado,
            nombres: document.getElementById('nombresCliente').value,
            apellidos: document.getElementById('apellidosCliente').value,
            telefono: document.getElementById('telefonoCliente').value,
            correo: document.getElementById('correoCliente').value,
            direccion: document.getElementById('direccionCliente').value
        };

        try {

            if (!ciNormalizado) {
                mostrarErrorCi('Ingrese un CI.');
                return;
            }

            if (ciNormalizado.length > 20) {
                mostrarErrorCi('El CI debe tener hasta 20 caracteres.');
                return;
            }

            // Consulta previa: incluir activos e inactivos; excluir el propio registro al editar.
            const parametrosBusqueda = new URLSearchParams({
                todos: 'true',
                ci: ciNormalizado
            });

            const respuestaBusqueda = await fetch('/clientes?' + parametrosBusqueda, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!respuestaBusqueda.ok) {
                throw new Error('No se pudo verificar si el CI ya existe.');
            }

            const clientesConCi = await respuestaBusqueda.json();

            const duplicado = clientesConCi.find(cliente =>
                String(cliente.id_cliente) !== String(idEditar || '')
            );

            if (duplicado) {
                const nombre = `${duplicado.nombres || ''} ${duplicado.apellidos || ''}`.trim();
                const detalleNombre = nombre ? ` (${nombre})` : '';
                const detalleEstado = duplicado.estado
                    ? `; estado: ${etiquetaEstado(duplicado.estado)}`
                    : '';
                const mensaje =
                    `Ya existe un cliente con ese CI${detalleNombre}${detalleEstado}. No se registró.`;

                mostrarErrorCi(mensaje);
                return;
            }

            // No hay duplicado en la consulta previa; intentar registrar/actualizar.
            const respuesta = await fetch(
                idEditar ? `/clientes/${idEditar}` : '/clientes',
                {
                    method: idEditar ? 'PUT' : 'POST',

                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },

                    body: JSON.stringify(nuevoCliente)
                }
            );

            let datos = {};
            try {
                datos = await respuesta.json();
            } catch (_) {
                datos = {};
            }

            if (respuesta.ok) {

                notificar(datos.mensaje || 'Operación realizada correctamente.');

                formularioCliente.reset();
                limpiarErrorCi();

                delete formularioCliente.dataset.idEditar;

                document.getElementById('formularioCliente').style.display = 'none';

                await cargarClientes();

            } else {

                const mensaje =
                    datos.mensaje ||
                    datos.msg ||
                    'No se pudo realizar la operación.';

                notificar(mensaje, 'error');

                // La restricción UNIQUE/backend es la protección final ante condiciones de carrera.
                if (respuesta.status === 409) {
                    mostrarErrorCi(mensaje);
                }

            }

        } catch (error) {

            console.error('Error:', error);

            notificar(error.message || 'Error al conectar con el servidor.', 'error');

        } finally {
            delete formularioCliente.dataset.sending;
            formularioCliente.removeAttribute('aria-busy');
            if (botonGuardar) botonGuardar.disabled = false;
        }

    });

}



// EDITAR CLIENTE

async function editarCliente(id) {

    limpiarErrorCi();

    try {

        // Consultar los clientes
        const respuesta = await fetch('/clientes?incluir_ci=1', {
            headers: { Authorization: 'Bearer ' + localStorage.getItem('token') }
        });

        const clientes = await respuesta.json();

        // Buscar el cliente seleccionado
        const cliente = clientes.find(c => c.id_cliente === id);

        if (!cliente) {
            notificar('No se encontró el cliente.');
            return;
        }

        // Mostrar el formulario
        document.getElementById('formularioCliente').style.display = 'block';

        // Colocar los datos en los campos
        document.getElementById('ciCliente').value = cliente.ci || '';
        document.getElementById('nombresCliente').value = cliente.nombres;
        document.getElementById('apellidosCliente').value = cliente.apellidos;
        document.getElementById('telefonoCliente').value = cliente.telefono;
        document.getElementById('correoCliente').value = cliente.correo || '';
        document.getElementById('direccionCliente').value = cliente.direccion;

        // Guardar el ID que vamos a modificar
        document.getElementById('formCliente').dataset.idEditar = id;

    } catch (error) {

        console.error('Error:', error);
        notificar('No se pudo cargar el cliente.');

    }

}

// ELIMINAR CLIENTE
async function eliminarCliente(id) {

    const confirmar = confirm('¿Estás segura de eliminar este cliente?');

    if (!confirmar) {
        return;
    }

    const token = localStorage.getItem('token');

    try {
        const respuesta = await fetch(`/clientes/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const datos = await respuesta.json();

        if (respuesta.ok) {
            notificar(datos.mensaje || 'Cliente eliminado correctamente.');
            cargarClientes();
        } else {
            notificar(datos.mensaje || datos.msg || 'No se pudo eliminar el cliente.');
        }

    } catch (error) {
        console.error('Error:', error);
        notificar('Error al conectar con el servidor.');
    }
}

// MOSTRAR REPARTIDORES
async function cargarRepartidores() {

    const tabla = document.getElementById('tablaRepartidores');
    if (!tabla) return;

    renderTableLoading(tabla, 6, 'Cargando repartidores...');

    try {

        const respuesta = await fetch('/repartidores');
        if (!respuesta.ok) throw new Error('No se pudo consultar repartidores.');

        const repartidores = await respuesta.json();

        if (!repartidores.length) {
            renderTableMessage(tabla, 6, 'No hay repartidores registrados.');
            return;
        }

        tabla.innerHTML = repartidores.map((repartidor, indice) => `
            <tr>
                <td>${indice + 1}</td>
                <td>${escapeHtml(repartidor.nombres)}</td>
                <td>${escapeHtml(repartidor.apellidos)}</td>
                <td>${escapeHtml(repartidor.telefono)}</td>
                <td><span class="status-badge status-${escapeHtml(repartidor.estado)}">${escapeHtml(etiquetaEstado(repartidor.estado))}</span></td>
                <td class="table-actions">
                    <button
                        type="button"
                        class="btn btn-warning btn-sm"
                        aria-label="Editar repartidor ${escapeHtml(repartidor.nombres)} ${escapeHtml(repartidor.apellidos)}"
                        onclick="editarRepartidor(${Number(repartidor.id_repartidor)})">
                        <i class="bi bi-pencil" aria-hidden="true"></i> Editar
                    </button>

                    <button
                        type="button"
                        class="btn btn-danger btn-sm"
                        aria-label="Eliminar repartidor ${escapeHtml(repartidor.nombres)} ${escapeHtml(repartidor.apellidos)}"
                        onclick="eliminarRepartidor(${Number(repartidor.id_repartidor)})">
                        <i class="bi bi-trash" aria-hidden="true"></i> Eliminar
                    </button>
                </td>
            </tr>
        `).join('');

    } catch (error) {

        console.error('Error:', error);
        renderTableMessage(
            tabla,
            6,
            'No se pudieron cargar los repartidores.',
            'empty-state text-danger'
        );

    }
}

// MOSTRAR U OCULTAR FORMULARIO DE REPARTIDOR
function mostrarFormularioRepartidor() {

    const panel = document.getElementById('formularioRepartidor');
    const formulario = document.getElementById('formRepartidor');

    if (panel.style.display === 'none') {
        formulario.reset();
        delete formulario.dataset.idEditar;
        panel.style.display = 'block';
    } else if (formulario.dataset.idEditar) {
        formulario.reset();
        delete formulario.dataset.idEditar;
        panel.style.display = 'block';
    } else {
        formulario.reset();
        delete formulario.dataset.idEditar;
        panel.style.display = 'none';
    }
}


// REGISTRAR Y ACTUALIZAR REPARTIDORES
const formularioRepartidor = document.getElementById('formRepartidor');

if (formularioRepartidor) {

    formularioRepartidor.addEventListener('submit', async function(event) {

        event.preventDefault();

        if (formularioRepartidor.dataset.sending === 'true') return;
        formularioRepartidor.dataset.sending = 'true';

        const botonGuardar = formularioRepartidor.querySelector('button[type="submit"]');
        if (botonGuardar) botonGuardar.disabled = true;
        formularioRepartidor.setAttribute('aria-busy', 'true');

        const token = localStorage.getItem('token');

        const idEditar = formularioRepartidor.dataset.idEditar;

        const datosRepartidor = {
            nombres: document.getElementById('nombresRepartidor').value,
            apellidos: document.getElementById('apellidosRepartidor').value,
            telefono: document.getElementById('telefonoRepartidor').value,
            estado: document.getElementById('estadoRepartidor').value
        };

        try {

            const respuesta = await fetch(
                idEditar ? `/repartidores/${idEditar}` : '/repartidores',
                {
                    method: idEditar ? 'PUT' : 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(datosRepartidor)
                }
            );

            const datos = await respuesta.json();

            if (respuesta.ok) {

                notificar(datos.mensaje || 'Operación realizada correctamente.');

                formularioRepartidor.reset();

                delete formularioRepartidor.dataset.idEditar;

                document.getElementById('formularioRepartidor').style.display = 'none';

                cargarRepartidores();

            } else {

                notificar(datos.mensaje || datos.msg || 'No se pudo realizar la operación.');

            }

        } catch (error) {

            console.error('Error:', error);
            notificar('Error al conectar con el servidor.');

        } finally {
            delete formularioRepartidor.dataset.sending;
            formularioRepartidor.removeAttribute('aria-busy');
            if (botonGuardar) botonGuardar.disabled = false;
        }

    });

}

// EDITAR REPARTIDOR
async function editarRepartidor(id) {

    try {

        const respuesta = await fetch('/repartidores');
        const repartidores = await respuesta.json();

        const repartidor = repartidores.find(
            r => r.id_repartidor === id
        );

        if (!repartidor) {
            notificar('No se encontró el repartidor.');
            return;
        }

        document.getElementById('formularioRepartidor').style.display = 'block';

        document.getElementById('nombresRepartidor').value = repartidor.nombres;

        document.getElementById('apellidosRepartidor').value = repartidor.apellidos;

        document.getElementById('telefonoRepartidor').value = repartidor.telefono;

        document.getElementById('estadoRepartidor').value = repartidor.estado;

        document.getElementById('formRepartidor').dataset.idEditar = id;

    } catch (error) {

        console.error('Error:', error);
        notificar('No se pudo cargar el repartidor.');

    }
}

// ELIMINAR REPARTIDOR
async function eliminarRepartidor(id) {

    const confirmar = confirm('¿Estás segura de eliminar este repartidor?');

    if (!confirmar) {
        return;
    }

    const token = localStorage.getItem('token');

    try {

        const respuesta = await fetch(`/repartidores/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const datos = await respuesta.json();

        if (respuesta.ok) {

            notificar(datos.mensaje || 'Repartidor eliminado correctamente.');

            cargarRepartidores();

        } else {

            notificar(datos.mensaje || datos.msg || 'No se pudo eliminar el repartidor.');

        }

    } catch (error) {

        console.error('Error:', error);
        notificar('Error al conectar con el servidor.');

    }
}

// CARGAR CODIGOS PARA EL SEGUIMIENTO
async function cargarCodigosSeguimiento() {

    const select = document.getElementById('codigoSeguimiento');
    if (!select) return;

    const inicial = new Option(
        'Seleccione un envío',
        ''
    );
    select.replaceChildren(inicial);

    try {

        const respuesta = await fetch('/envios');
        if (!respuesta.ok) throw new Error('No se pudieron cargar envíos.');

        const envios = await respuesta.json();

        if (!envios.length) {
            inicial.textContent = 'No hay envíos disponibles';
            return;
        }

        const opciones = envios.map(envio => new Option(
            `${envio.codigo_seguimiento} — ${envio.remitente || 'Remitente'} → ${envio.destinatario || 'Destinatario'}`,
            envio.codigo_seguimiento
        ));

        select.replaceChildren(inicial, ...opciones);

    } catch (error) {

        console.error('Error al cargar los códigos:', error);

        inicial.textContent = 'No se pudieron cargar los envíos';
        notificar('No se pudieron cargar los códigos de seguimiento.', 'error');

    }

}

// MOSTRAR ENVIOS
async function cargarEnvios() {

    const tabla = document.getElementById('tablaEnvios');
    if (!tabla) return;

    renderTableLoading(tabla, 7, 'Cargando envíos...');

    try {

        const respuesta = await fetch('/envios');
        if (!respuesta.ok) throw new Error('No se pudieron cargar envíos.');

        const envios = await respuesta.json();

        if (!envios.length) {
            renderTableMessage(tabla, 7, 'No hay envíos registrados.');
            return;
        }

        tabla.innerHTML = envios.map((envio, indice) => `
            <tr>
                <td>${indice + 1}</td>
                <td><strong>${escapeHtml(envio.codigo_seguimiento)}</strong></td>
                <td>${escapeHtml(envio.remitente)}</td>
                <td>${escapeHtml(envio.destinatario)}</td>
                <td>${escapeHtml(envio.repartidor || 'Sin asignar')}</td>
                <td><span class="status-badge status-${escapeHtml(envio.estado_actual)}">${escapeHtml(etiquetaEstado(envio.estado_actual))}</span></td>
                <td class="table-actions">
                    <button
                        type="button"
                        class="btn btn-warning btn-sm"
                        aria-label="Editar envío ${escapeHtml(envio.codigo_seguimiento)}"
                        onclick="editarEnvio(${Number(envio.id_envio)})">
                        <i class="bi bi-pencil" aria-hidden="true"></i> Editar
                    </button>

                    <button
                        type="button"
                        class="btn btn-danger btn-sm"
                        aria-label="Eliminar envío ${escapeHtml(envio.codigo_seguimiento)}"
                        onclick="eliminarEnvio(${Number(envio.id_envio)})">
                        <i class="bi bi-trash" aria-hidden="true"></i> Eliminar
                    </button>
                </td>
            </tr>
        `).join('');

    } catch (error) {

        console.error('Error:', error);
        renderTableMessage(
            tabla,
            7,
            'No se pudieron cargar los envíos.',
            'empty-state text-danger'
        );

    }
}


// CONSULTAR PAQUETES
async function cargarPaquetes() {

    const tabla = document.getElementById('tablaPaquetes');
    if (!tabla) return;

    renderTableLoading(tabla, 8, 'Cargando paquetes...');

    try {

        const respuesta = await fetch('/paquetes');
        if (!respuesta.ok) throw new Error('No se pudieron cargar paquetes.');

        const paquetes = await respuesta.json();

        if (!paquetes.length) {
            renderTableMessage(tabla, 8, 'No hay paquetes registrados.');
            return;
        }

        tabla.innerHTML = paquetes.map((paquete, indice) => `
            <tr>
                <td>${indice + 1}</td>
                <td><strong>${escapeHtml(paquete.codigo_seguimiento)}</strong></td>
                <td>${escapeHtml(paquete.descripcion)}</td>
                <td>${formatoNumero(paquete.peso)} kg</td>
                <td>${formatoNumero(paquete.alto)} cm</td>
                <td>${formatoNumero(paquete.ancho)} cm</td>
                <td>${formatoNumero(paquete.largo)} cm</td>
                <td class="table-actions">
                    <button
                        type="button"
                        class="btn btn-warning btn-sm"
                        aria-label="Editar paquete ${Number(paquete.id_paquete)}"
                        onclick="editarPaquete(${Number(paquete.id_paquete)})">
                        <i class="bi bi-pencil" aria-hidden="true"></i> Editar
                    </button>

                    <button
                        type="button"
                        class="btn btn-danger btn-sm"
                        aria-label="Eliminar paquete ${Number(paquete.id_paquete)}"
                        onclick="eliminarPaquete(${Number(paquete.id_paquete)})">
                        <i class="bi bi-trash" aria-hidden="true"></i> Eliminar
                    </button>
                </td>
            </tr>
        `).join('');

    } catch (error) {

        console.error('Error al cargar paquetes:', error);

        renderTableMessage(
            tabla,
            8,
            'No se pudieron cargar los paquetes.',
            'empty-state text-danger'
        );

    }

}


// CARGAR ENVIOS PARA REGISTRAR PAQUETES
async function cargarDatosPaquete() {

    const selectEnvio = document.getElementById('envioPaquete');
    if (!selectEnvio) return;

    const inicial = new Option('Seleccione un envío', '');
    selectEnvio.replaceChildren(inicial);

    try {

        const respuesta = await fetch('/envios');
        if (!respuesta.ok) throw new Error('No se pudieron cargar envíos.');

        const envios = await respuesta.json();

        if (!envios.length) {
            inicial.textContent = 'No hay envíos disponibles';
            return;
        }

        const opciones = envios.map(envio => new Option(
            `${envio.codigo_seguimiento}${envio.destinatario ? ` — ${envio.destinatario}` : ''}`,
            envio.id_envio
        ));

        selectEnvio.replaceChildren(inicial, ...opciones);

    } catch (error) {

        console.error('Error al cargar envíos:', error);

        inicial.textContent = 'No se pudieron cargar los envíos';
        notificar('No se pudieron cargar los envíos.', 'error');

    }

}


// MOSTRAR FORMULARIO DE PAQUETES
async function mostrarFormularioPaquete() {

    const panel = document.getElementById('formularioPaquete');
    const formulario = document.getElementById('formPaquete');

    if (panel.style.display === 'none') {
        formulario.reset();
        delete formulario.dataset.idEditar;
        panel.style.display = 'block';
        await cargarDatosPaquete();
    } else if (formulario.dataset.idEditar) {
        formulario.reset();
        delete formulario.dataset.idEditar;
        panel.style.display = 'block';
        await cargarDatosPaquete();
    } else {
        formulario.reset();
        delete formulario.dataset.idEditar;
        panel.style.display = 'none';
    }

}



// REGISTRAR Y ACTUALIZAR PAQUETES
const formularioPaquete = document.getElementById('formPaquete');

if (formularioPaquete) {

    formularioPaquete.addEventListener('submit', async function(event) {

        event.preventDefault();

        if (formularioPaquete.dataset.sending === 'true') return;
        formularioPaquete.dataset.sending = 'true';

        const botonGuardar = formularioPaquete.querySelector('button[type="submit"]');
        if (botonGuardar) botonGuardar.disabled = true;
        formularioPaquete.setAttribute('aria-busy', 'true');

        const token = localStorage.getItem('token');

        const idEditar = formularioPaquete.dataset.idEditar;

        const datosPaquete = {
            id_envio: document.getElementById('envioPaquete').value,
            descripcion: document.getElementById('descripcionPaquete').value,
            peso: document.getElementById('pesoPaquete').value,
            alto: document.getElementById('altoPaquete').value,
            ancho: document.getElementById('anchoPaquete').value,
            largo: document.getElementById('largoPaquete').value
        };

        try {

            const respuesta = await fetch(
                idEditar ? `/paquetes/${idEditar}` : '/paquetes',
                {
                    method: idEditar ? 'PUT' : 'POST',

                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },

                    body: JSON.stringify(datosPaquete)
                }
            );

            const datos = await respuesta.json();

            if (respuesta.ok) {

                notificar(datos.mensaje || 'Operación realizada correctamente.');

                formularioPaquete.reset();

                delete formularioPaquete.dataset.idEditar;

                document.getElementById('formularioPaquete').style.display = 'none';

                cargarPaquetes();

            } else {

                notificar(datos.mensaje || datos.msg || 'No se pudo realizar la operación.');

            }

        } catch (error) {

            console.error('Error:', error);

            notificar('Error al conectar con el servidor.');

        } finally {
            delete formularioPaquete.dataset.sending;
            formularioPaquete.removeAttribute('aria-busy');
            if (botonGuardar) botonGuardar.disabled = false;
        }

    });

}



// EDITAR PAQUETE
async function editarPaquete(id) {

    try {

        const respuesta = await fetch('/paquetes');
        if (!respuesta.ok) throw new Error('No se pudieron cargar los paquetes.');

        const paquetes = await respuesta.json();

        const paquete = paquetes.find(p => p.id_paquete === id);

        if (!paquete) {
            notificar('No se encontró el paquete.', 'error');
            return;
        }

        document.getElementById('formularioPaquete').style.display = 'block';

        await cargarDatosPaquete();

        document.getElementById('envioPaquete').value = paquete.id_envio;
        document.getElementById('descripcionPaquete').value = paquete.descripcion;
        document.getElementById('pesoPaquete').value = paquete.peso;
        document.getElementById('altoPaquete').value = paquete.alto;
        document.getElementById('anchoPaquete').value = paquete.ancho;
        document.getElementById('largoPaquete').value = paquete.largo;

        document.getElementById('formPaquete').dataset.idEditar = id;

    } catch (error) {

        console.error('Error al cargar el paquete:', error);

        notificar('No se pudo cargar el paquete');

    }

}


async function editarEnvio(id) {

    try {

        const respuesta = await fetch('/envios');
        if (!respuesta.ok) throw new Error('No se pudieron cargar los envíos.');

        const envios = await respuesta.json();

        const envio = envios.find(e => e.id_envio === id);

        if (!envio) {
            notificar('No se encontró el envío.', 'error');
            return;
        }

        const formulario = document.getElementById('formularioEnvio');

        formulario.style.display = 'block';

        await cargarDatosEnvio();

        // Cargar todos los clientes y repartidores, incluidos los inactivos.
        const [respuestaClientes, respuestaRepartidores] = await Promise.all([
            fetch('/clientes?todos=true'),
            fetch('/repartidores?todos=true')
        ]);

        if (!respuestaClientes.ok || !respuestaRepartidores.ok) {
            throw new Error('No se pudieron cargar todos los datos del envío.');
        }

        const clientes = await respuestaClientes.json();
        const repartidores = await respuestaRepartidores.json();

        const remitente = document.getElementById('remitenteEnvio');
        const destinatario = document.getElementById('destinatarioEnvio');
        const selectRepartidor = document.getElementById('repartidorEnvio');

        clientes.forEach(cliente => {
            const nombreCompleto = `${cliente.nombres} ${cliente.apellidos} (${etiquetaEstado(cliente.estado)})`;
            const valor = String(cliente.id_cliente);

            if (![...remitente.options].some(opcion => opcion.value === valor)) {
                remitente.appendChild(new Option(nombreCompleto, valor));
            }

            if (![...destinatario.options].some(opcion => opcion.value === valor)) {
                destinatario.appendChild(new Option(nombreCompleto, valor));
            }
        });

        repartidores.forEach(repartidor => {
            const valor = String(repartidor.id_repartidor);

            if (![...selectRepartidor.options].some(opcion => opcion.value === valor)) {
                selectRepartidor.appendChild(new Option(
                    `${repartidor.nombres} ${repartidor.apellidos} (${etiquetaEstado(repartidor.estado)})`,
                    valor
                ));
            }
        });

        document.getElementById('remitenteEnvio').value = envio.id_remitente;
        document.getElementById('destinatarioEnvio').value = envio.id_destinatario;
        document.getElementById('repartidorEnvio').value = envio.id_repartidor || '';
        document.getElementById('origenEnvio').value = envio.direccion_origen;
        document.getElementById('destinoEnvio').value = envio.direccion_destino;
        document.getElementById('estadoEnvio').value = envio.estado_actual;
        document.getElementById('estadoEnvio').disabled = false;
        document.getElementById('formEnvio').dataset.codigoSeguimiento = envio.codigo_seguimiento;
        document.getElementById('formEnvio').dataset.idEditar = id;

    } catch (error) {

        console.error('Error al cargar el envío:', error);
        notificar('No se pudo cargar el envío.', 'error');

    }
}


// CARGAR CLIENTES Y REPARTIDORES EN EL FORMULARIO DE ENVIOS
async function cargarDatosEnvio() {

    const remitente = document.getElementById('remitenteEnvio');
    const destinatario = document.getElementById('destinatarioEnvio');
    const repartidor = document.getElementById('repartidorEnvio');

    if (!remitente || !destinatario || !repartidor) return;

    remitente.replaceChildren(new Option('Seleccione un remitente', ''));
    destinatario.replaceChildren(new Option('Seleccione un destinatario', ''));
    repartidor.replaceChildren(new Option('Seleccione un repartidor', ''));

    try {

        const [respuestaClientes, respuestaRepartidores] = await Promise.all([
            fetch('/clientes'),
            fetch('/repartidores')
        ]);

        if (!respuestaClientes.ok || !respuestaRepartidores.ok) {
            throw new Error('No se pudieron cargar los datos del envío.');
        }

        const clientes = await respuestaClientes.json();
        const repartidores = await respuestaRepartidores.json();

        const opcionesClientes = clientes.map(cliente => new Option(
            `${cliente.nombres} ${cliente.apellidos}`,
            cliente.id_cliente
        ));

        remitente.replaceChildren(remitente.options[0], ...opcionesClientes.map(opcion => opcion.cloneNode(true)));
        destinatario.replaceChildren(
            destinatario.options[0],
            ...opcionesClientes.map(opcion => opcion.cloneNode(true))
        );

        const opcionesRepartidores = repartidores
            .filter(r => r.estado === 'activo')
            .map(r => new Option(
                `${r.nombres} ${r.apellidos}`,
                r.id_repartidor
            ));

        repartidor.replaceChildren(repartidor.options[0], ...opcionesRepartidores);

    } catch (error) {

        console.error('Error:', error);
        notificar('No se pudieron cargar los datos del envío.', 'error');

    }
}

// MOSTRAR FORMULARIO DE ENVIO
async function mostrarFormularioEnvio() {

    const panel = document.getElementById('formularioEnvio');
    const formulario = document.getElementById('formEnvio');

    if (panel.style.display === 'none') {
        formulario.reset();
        delete formulario.dataset.idEditar;
        delete formulario.dataset.codigoSeguimiento;
        panel.style.display = 'block';
        document.getElementById('estadoEnvio').value = 'registrado';
        document.getElementById('estadoEnvio').disabled = true;
        await cargarDatosEnvio();
    } else if (formulario.dataset.idEditar) {
        formulario.reset();
        delete formulario.dataset.idEditar;
        delete formulario.dataset.codigoSeguimiento;
        panel.style.display = 'block';
        await cargarDatosEnvio();
    } else {
        formulario.reset();
        delete formulario.dataset.idEditar;
        delete formulario.dataset.codigoSeguimiento;
        panel.style.display = 'none';
    }
}


// REGISTRAR Y ACTUALIZAR ENVIOS
const formularioEnvio = document.getElementById('formEnvio');

if (formularioEnvio) {

    formularioEnvio.addEventListener('submit', async function(event) {

        event.preventDefault();

        if (formularioEnvio.dataset.sending === 'true') return;
        formularioEnvio.dataset.sending = 'true';

        const botonGuardar = formularioEnvio.querySelector('button[type="submit"]');
        if (botonGuardar) botonGuardar.disabled = true;
        formularioEnvio.setAttribute('aria-busy', 'true');

        const token = localStorage.getItem('token');

        const idEditar = formularioEnvio.dataset.idEditar;

        const datosEnvio = {
            id_remitente: document.getElementById('remitenteEnvio').value,
            id_destinatario: document.getElementById('destinatarioEnvio').value,
            id_repartidor: document.getElementById('repartidorEnvio').value || null,
            direccion_origen: document.getElementById('origenEnvio').value,
            direccion_destino: document.getElementById('destinoEnvio').value,
            estado_actual: document.getElementById('estadoEnvio').value
        };
        // Si estamos editando, conservamos el código de seguimiento
        if (idEditar) {
            datosEnvio.codigo_seguimiento = formularioEnvio.dataset.codigoSeguimiento;
        }

        try {

            const respuesta = await fetch(
                idEditar ? `/envios/${idEditar}` : '/envios',
                {
                    method: idEditar ? 'PUT' : 'POST',

                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },

                    body: JSON.stringify(datosEnvio)
                }
            );

            const datos = await respuesta.json();

            if (respuesta.ok) {

                notificar(datos.mensaje || 'Operación realizada correctamente.');

                formularioEnvio.reset();

                delete formularioEnvio.dataset.idEditar;
                delete formularioEnvio.dataset.codigoSeguimiento;

                document.getElementById('formularioEnvio').style.display = 'none';

                cargarEnvios();

            } else {

                notificar(datos.mensaje || datos.msg || 'No se pudo realizar la operación.');

            }

        } catch (error) {

            console.error('Error:', error);

            notificar('Error al conectar con el servidor.');

        } finally {
            delete formularioEnvio.dataset.sending;
            formularioEnvio.removeAttribute('aria-busy');
            if (botonGuardar) botonGuardar.disabled = false;
        }

    });

}

// ELIMINAR ENVIO
async function eliminarEnvio(id) {

    const confirmar = confirm('¿Estás seguro de eliminar este envío?');

    if (!confirmar) {
        return;
    }

    const token = localStorage.getItem('token');

    try {

        const respuesta = await fetch(`/envios/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const datos = await respuesta.json();

        if (respuesta.ok) {

            notificar(datos.mensaje || 'Envio eliminado correctamente.');

            cargarEnvios();

        } else {

            notificar(datos.mensaje || datos.msg || 'No se pudo eliminar el envío.');

        }

    } catch (error) {

        console.error('Error:', error);

        notificar('Error al conectar con el servidor.');

    }
}


// ELIMINAR PAQUETE
async function eliminarPaquete(id) {

    const confirmar = confirm('¿Estás seguro de eliminar este paquete?');

    if (!confirmar) {
        return;
    }

    const token = localStorage.getItem('token');

    try {

        const respuesta = await fetch(`/paquetes/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const datos = await respuesta.json();

        if (respuesta.ok) {

            notificar(datos.mensaje || 'Paquete eliminado correctamente.');

            cargarPaquetes();

        } else {

            notificar(datos.mensaje || datos.msg || 'No se pudo eliminar el paquete.');

        }

    } catch (error) {

        console.error('Error:', error);

        notificar('Error al conectar con el servidor.');

    }

}


// CONSULTAR SEGUIMIENTO DE ENVIO
const formularioSeguimiento = document.getElementById('formSeguimiento');

if (formularioSeguimiento) {

    formularioSeguimiento.addEventListener('submit', async function(event) {

        event.preventDefault();

        const codigo = document.getElementById('codigoSeguimiento').value.trim();

        try {

            const respuesta = await fetch(`/envios/seguimiento/${encodeURIComponent(codigo)}`);

            const datos = await respuesta.json();

            const resultado = document.getElementById('resultadoSeguimiento');
            const informacion = document.getElementById('datosSeguimiento');

            resultado.style.display = 'block';

            if (respuesta.ok) {

                const historial = Array.isArray(datos.historial) ? datos.historial : [];

                informacion.innerHTML = `
                    <div class="tracking-summary">
                        <p><strong>Código:</strong> ${escapeHtml(datos.codigo_seguimiento)}</p>
                        <p><strong>Remitente:</strong> ${escapeHtml(datos.remitente)}</p>
                        <p><strong>Destinatario:</strong> ${escapeHtml(datos.destinatario)}</p>
                        <p><strong>Origen:</strong> ${escapeHtml(datos.direccion_origen)}</p>
                        <p><strong>Destino:</strong> ${escapeHtml(datos.direccion_destino)}</p>
                        <p><strong>Estado actual:</strong> <span class="status-badge status-${escapeHtml(datos.estado_actual)}">${escapeHtml(etiquetaEstado(datos.estado_actual))}</span></p>
                    </div>
                    <h5 class="mt-3">Historial de estados</h5>
                    ${historial.length ? historial.map(item => `
                        <div class="history-item border rounded p-2 mb-2">
                            <p><strong>Estado:</strong> ${escapeHtml(etiquetaEstado(item.estado))}</p>
                            <p><strong>Fecha:</strong> ${escapeHtml(formatearFecha(item.fecha_cambio))}</p>
                            <p><strong>Observación:</strong> ${escapeHtml(item.observacion || 'Sin observaciones')}</p>
                        </div>
                    `).join('') : '<p class="empty-state">No hay historial registrado.</p>'}
                `;

            } else {

                informacion.innerHTML = `
                    <p class="text-danger">
                        ${escapeHtml(datos.mensaje || 'No se encontró el envío.')}
                    </p>
                `;

            }

        } catch (error) {

            console.error('Error:', error);

            notificar('Error al conectar con el servidor.');

        }

    });

}


// REPORTE DE ENVIOS ENTREGADOS
async function cargarEntregados() {

    const resultado = document.getElementById('resultadoReportes');
    if (!resultado) return;

    resultado.innerHTML = '<p class="loading-state">Cargando reporte...</p>';

    try {

        const respuesta = await fetch('/reportes/entregados');
        const datos = await respuesta.json();

        if (respuesta.ok) {

            const envioRows = datos.envios.map(envio => `
                <tr>
                    <td>${escapeHtml(envio.codigo_seguimiento)}</td>
                    <td>${escapeHtml(envio.destinatario)}</td>
                    <td>${escapeHtml(envio.direccion_destino)}</td>
                    <td><span class="status-badge status-${escapeHtml(envio.estado_actual)}">${escapeHtml(etiquetaEstado(envio.estado_actual))}</span></td>
                </tr>
            `).join('');

            resultado.innerHTML = `
                <div class="card p-4 report-card">
                    <h5>Envíos entregados</h5>
                    <p><strong>Total entregados:</strong> ${Number(datos.total_entregados) || 0}</p>

                    <div class="table-responsive">
                        <table class="table table-striped">
                            <thead>
                                <tr>
                                    <th scope="col">Código</th>
                                    <th scope="col">Destinatario</th>
                                    <th scope="col">Dirección destino</th>
                                    <th scope="col">Estado</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${envioRows || '<tr><td colspan="4" class="empty-state">No hay envíos entregados.</td></tr>'}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;

        } else {
            resultado.innerHTML = '<p class="text-danger">Error al cargar el reporte.</p>';
        }

    } catch (error) {

        console.error('Error:', error);
        notificar('Error al conectar con el servidor.');

    }
}


// REPORTE DE ENVIOS PENDIENTES
async function cargarPendientes() {

    const resultado = document.getElementById('resultadoReportes');
    if (!resultado) return;

    resultado.innerHTML = '<p class="loading-state">Cargando reporte...</p>';

    try {

        const respuesta = await fetch('/reportes/pendientes');
        const datos = await respuesta.json();

        if (respuesta.ok) {

            const envioRows = datos.envios.map(envio => `
                <tr>
                    <td>${escapeHtml(envio.codigo_seguimiento)}</td>
                    <td>${escapeHtml(envio.destinatario)}</td>
                    <td>${escapeHtml(envio.direccion_destino)}</td>
                    <td><span class="status-badge status-${escapeHtml(envio.estado_actual)}">${escapeHtml(etiquetaEstado(envio.estado_actual))}</span></td>
                </tr>
            `).join('');

            resultado.innerHTML = `
                <div class="card p-4 report-card">
                    <h5>Envíos pendientes</h5>
                    <p><strong>Total pendientes:</strong> ${Number(datos.total_pendientes) || 0}</p>

                    <div class="table-responsive">
                        <table class="table table-striped">
                            <thead>
                                <tr>
                                    <th scope="col">Código</th>
                                    <th scope="col">Destinatario</th>
                                    <th scope="col">Dirección destino</th>
                                    <th scope="col">Estado</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${envioRows || '<tr><td colspan="4" class="empty-state">No hay envíos pendientes.</td></tr>'}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;

        } else {
            resultado.innerHTML = '<p class="text-danger">Error al cargar el reporte.</p>';
        }

    } catch (error) {

        console.error('Error:', error);
        notificar('Error al conectar con el servidor.');

    }
}


// REPORTE DE CANTIDAD DE ENVIOS POR REPARTIDOR
async function cargarReporteRepartidores() {

    const resultado = document.getElementById('resultadoReportes');
    if (!resultado) return;

    resultado.innerHTML = '<p class="loading-state">Cargando reporte...</p>';

    try {

        const respuesta = await fetch('/reportes/repartidores');
        const datos = await respuesta.json();

        if (respuesta.ok) {

            const repartidorRows = datos.repartidores.map((repartidor, indice) => `
                <tr>
                    <td>${indice + 1}</td>
                    <td>${escapeHtml(repartidor.repartidor)}</td>
                    <td><strong>${Number(repartidor.cantidad_envios) || 0}</strong></td>
                </tr>
            `).join('');

            resultado.innerHTML = `
                <div class="card p-4 report-card">
                    <h5>Cantidad de envíos por repartidor</h5>
                    <p><strong>Total de repartidores:</strong> ${Number(datos.total_repartidores) || 0}</p>

                    <div class="table-responsive">
                        <table class="table table-striped">
                            <thead>
                                <tr>
                                    <th scope="col">N.º</th>
                                    <th scope="col">Repartidor</th>
                                    <th scope="col">Cantidad de envíos</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${repartidorRows || '<tr><td colspan="3" class="empty-state">No hay repartidores.</td></tr>'}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;

        } else {
            resultado.innerHTML = '<p class="text-danger">Error al cargar el reporte.</p>';
        }

    } catch (error) {

        console.error('Error:', error);
        notificar('Error al conectar con el servidor.');

    }
}
