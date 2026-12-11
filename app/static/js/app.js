// INICIO DE SESION

const formularioLogin = document.getElementById('formLogin');

if (formularioLogin) {

    formularioLogin.addEventListener('submit', async function(event) {

        event.preventDefault();

        const usuario = document.getElementById('usuario').value;
        const password = document.getElementById('password').value;
        const mensaje = document.getElementById('mensajeLogin');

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

                mensaje.innerHTML = `
                    <div class="alert alert-success">
                        Inicio de sesión exitoso.
                    </div>
                `;

                // Ir al panel principal
                window.location.href = '/dashboard';

            } else {

                mensaje.innerHTML = `
                    <div class="alert alert-danger">
                        ${datos.mensaje || datos.msg}
                    </div>
                `;
            }

        } catch (error) {

            mensaje.innerHTML = `
                <div class="alert alert-danger">
                    No se pudo conectar con el servidor.
                </div>
            `;

            console.error('Error:', error);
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

function mostrarFormularioCliente() {

    const formulario = document.getElementById('formularioCliente');

    if (formulario.style.display === 'none') {
        formulario.style.display = 'block';
    } else {
        formulario.style.display = 'none';
    }

}


// CONSULTAR Y MOSTRAR CLIENTES

async function cargarClientes() {

    const tabla = document.getElementById('tablaClientes');

    const token = localStorage.getItem('token');

    try {

        const respuesta = await fetch('/clientes');

        const clientes = await respuesta.json();

        tabla.innerHTML = '';

        clientes.forEach((cliente, indice) => {

            tabla.innerHTML += `
                <tr>
                    <td>${indice + 1}</td>
                    <td>${cliente.nombres}</td>
                    <td>${cliente.apellidos}</td>
                    <td>${cliente.telefono}</td>
                    <td>${cliente.correo || 'Sin correo'}</td>
                    <td>${cliente.direccion}</td>
                    <td>
                        <button
                            class="btn btn-warning btn-sm"
                            onclick="editarCliente(${cliente.id_cliente})">
                            Editar
                        </button>

                        <button
                            class="btn btn-danger btn-sm"
                            onclick="eliminarCliente(${cliente.id_cliente})">
                            Eliminar
                        </button>
                    </td>
                </tr>
            `;

        });

    } catch (error) {

        console.error('Error al cargar clientes:', error);

        tabla.innerHTML = `
            <tr>
                <td colspan="7" class="text-center text-danger">
                    No se pudieron cargar los clientes.
                </td>
            </tr>
        `;

    }

}



// REGISTRAR Y ACTUALIZAR CLIENTES

const formularioCliente = document.getElementById('formCliente');

if (formularioCliente) {

    formularioCliente.addEventListener('submit', async function(event) {

        event.preventDefault();

        const token = localStorage.getItem('token');

        const idEditar = formularioCliente.dataset.idEditar;

        const nuevoCliente = {
            nombres: document.getElementById('nombresCliente').value,
            apellidos: document.getElementById('apellidosCliente').value,
            telefono: document.getElementById('telefonoCliente').value,
            correo: document.getElementById('correoCliente').value,
            direccion: document.getElementById('direccionCliente').value
        };

        try {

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

            const datos = await respuesta.json();

            if (respuesta.ok) {

                alert(datos.mensaje || 'Operación realizada correctamente.');

                formularioCliente.reset();

                delete formularioCliente.dataset.idEditar;

                document.getElementById('formularioCliente').style.display = 'none';

                cargarClientes();

            } else {

                alert(datos.mensaje || datos.msg || 'No se pudo realizar la operación.');

            }

        } catch (error) {

            console.error('Error:', error);

            alert('Error al conectar con el servidor.');

        }

    });

}



// EDITAR CLIENTE

async function editarCliente(id) {

    try {

        // Consultar los clientes
        const respuesta = await fetch('/clientes');

        const clientes = await respuesta.json();

        // Buscar el cliente seleccionado
        const cliente = clientes.find(c => c.id_cliente === id);

        if (!cliente) {
            alert('No se encontró el cliente.');
            return;
        }

        // Mostrar el formulario
        document.getElementById('formularioCliente').style.display = 'block';

        // Colocar los datos en los campos
        document.getElementById('nombresCliente').value = cliente.nombres;
        document.getElementById('apellidosCliente').value = cliente.apellidos;
        document.getElementById('telefonoCliente').value = cliente.telefono;
        document.getElementById('correoCliente').value = cliente.correo || '';
        document.getElementById('direccionCliente').value = cliente.direccion;

        // Guardar el ID que vamos a modificar
        document.getElementById('formCliente').dataset.idEditar = id;

    } catch (error) {

        console.error('Error:', error);
        alert('No se pudo cargar el cliente.');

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
            alert(datos.mensaje || 'Cliente eliminado correctamente.');
            cargarClientes();
        } else {
            alert(datos.mensaje || datos.msg || 'No se pudo eliminar el cliente.');
        }

    } catch (error) {
        console.error('Error:', error);
        alert('Error al conectar con el servidor.');
    }
}

// MOSTRAR REPARTIDORES
async function cargarRepartidores() {

    try {

        const respuesta = await fetch('/repartidores');
        const repartidores = await respuesta.json();

        const tabla = document.getElementById('tablaRepartidores');

        tabla.innerHTML = '';

        repartidores.forEach((repartidor, indice) => {

            tabla.innerHTML += `
                <tr>
                    <td>${indice + 1}</td>
                    <td>${repartidor.nombres}</td>
                    <td>${repartidor.apellidos}</td>
                    <td>${repartidor.telefono}</td>
                    <td>${repartidor.estado}</td>
                    <td>
                        <button
                            class="btn btn-warning btn-sm"
                            onclick="editarRepartidor(${repartidor.id_repartidor})">
                            Editar
                        </button>

                        <button
                            class="btn btn-danger btn-sm"
                            onclick="eliminarRepartidor(${repartidor.id_repartidor})">
                            Eliminar
                        </button>
                    </td>
                </tr>
            `;

        });

    } catch (error) {

        console.error('Error:', error);
        alert('No se pudieron cargar los repartidores.');

    }
}

// MOSTRAR U OCULTAR FORMULARIO DE REPARTIDOR
function mostrarFormularioRepartidor() {

    const formulario = document.getElementById('formularioRepartidor');

    if (formulario.style.display === 'none') {
        formulario.style.display = 'block';
    } else {
        formulario.style.display = 'none';
    }
}


// REGISTRAR Y ACTUALIZAR REPARTIDORES
const formularioRepartidor = document.getElementById('formRepartidor');

if (formularioRepartidor) {

    formularioRepartidor.addEventListener('submit', async function(event) {

        event.preventDefault();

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

                alert(datos.mensaje || 'Operación realizada correctamente.');

                formularioRepartidor.reset();

                delete formularioRepartidor.dataset.idEditar;

                document.getElementById('formularioRepartidor').style.display = 'none';

                cargarRepartidores();

            } else {

                alert(datos.mensaje || datos.msg || 'No se pudo realizar la operación.');

            }

        } catch (error) {

            console.error('Error:', error);
            alert('Error al conectar con el servidor.');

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
            alert('No se encontró el repartidor.');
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
        alert('No se pudo cargar el repartidor.');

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

            alert(datos.mensaje || 'Repartidor eliminado correctamente.');

            cargarRepartidores();

        } else {

            alert(datos.mensaje || datos.msg || 'No se pudo eliminar el repartidor.');

        }

    } catch (error) {

        console.error('Error:', error);
        alert('Error al conectar con el servidor.');

    }
}

// CARGAR CODIGOS PARA EL SEGUIMIENTO
async function cargarCodigosSeguimiento() {

    try {

        const respuesta = await fetch('/envios');
        const envios = await respuesta.json();

        const select = document.getElementById('codigoSeguimiento');

        select.innerHTML = '<option value="">Seleccione un envío</option>';

        envios.forEach(envio => {

            select.innerHTML += `
                <option value="${envio.codigo_seguimiento}">
                    ${envio.codigo_seguimiento}
                </option>
            `;

        });

    } catch (error) {

        console.error('Error al cargar los códigos:', error);

        alert('No se pudieron cargar los códigos de seguimiento.');

    }

}

// MOSTRAR ENVIOS
async function cargarEnvios() {

    try {

        const respuesta = await fetch('/envios');
        const envios = await respuesta.json();

        const tabla = document.getElementById('tablaEnvios');

        tabla.innerHTML = '';

        envios.forEach((envio, indice) => {

            tabla.innerHTML += `
                <tr>
                    <td>${indice + 1}</td>
                    <td>${envio.codigo_seguimiento}</td>
                    <td>${envio.remitente}</td>
                    <td>${envio.destinatario}</td>
                    <td>${envio.repartidor}</td>
                    <td>${envio.estado_actual}</td>
                    <td>
                        <button
                            class="btn btn-warning btn-sm"
                            onclick="editarEnvio(${envio.id_envio})">
                            Editar
                        </button>

                        <button class="btn btn-danger btn-sm" onclick="eliminarEnvio(${envio.id_envio})">
                            Eliminar
                        </button>
                    </td>
                </tr>
            `;

        });

    } catch (error) {

        console.error('Error:', error);
        alert('No se pudieron cargar los envíos.');

    }
}


// CONSULTAR PAQUETES
async function cargarPaquetes() {

    try {

        const respuesta = await fetch('/paquetes');
        const paquetes = await respuesta.json();

        const tabla = document.getElementById('tablaPaquetes');

        tabla.innerHTML = '';

        paquetes.forEach((paquete, indice) => {

            tabla.innerHTML += `
                <tr>
                    <td>${indice + 1}</td>
                    <td>${paquete.codigo_seguimiento}</td>
                    <td>${paquete.descripcion}</td>
                    <td>${paquete.peso}</td>
                    <td>${paquete.alto}</td>
                    <td>${paquete.ancho}</td>
                    <td>${paquete.largo}</td>
                    <td>
                        <button class="btn btn-warning btn-sm"
                            onclick="editarPaquete(${paquete.id_paquete})">
                            Editar
                        </button>

                        <button class="btn btn-danger btn-sm"
                            onclick="eliminarPaquete(${paquete.id_paquete})">
                            Eliminar
                        </button>
                    </td>
                </tr>
            `;

        });

    } catch (error) {

        console.error('Error al cargar paquetes:', error);

        alert('No se pudieron cargar los paquetes.');

    }

}


// CARGAR ENVIOS PARA REGISTRAR PAQUETES
async function cargarDatosPaquete() {

    try {

        const respuesta = await fetch('/envios');
        const envios = await respuesta.json();

        const selectEnvio = document.getElementById('envioPaquete');

        selectEnvio.innerHTML = '<option value="">Seleccione un envío</option>';

        envios.forEach(envio => {

            selectEnvio.innerHTML += `
                <option value="${envio.id_envio}">
                    ${envio.codigo_seguimiento}
                </option>
            `;

        });

    } catch (error) {

        console.error('Error al cargar envíos:', error);

        alert('No se pudieron cargar los envíos.');

    }

}


// MOSTRAR FORMULARIO DE PAQUETES
async function mostrarFormularioPaquete() {

    const formulario = document.getElementById('formularioPaquete');

    if (formulario.style.display === 'none') {

        formulario.style.display = 'block';

        await cargarDatosPaquete();

    } else {

        formulario.style.display = 'none';

    }

}



// REGISTRAR Y ACTUALIZAR PAQUETES
const formularioPaquete = document.getElementById('formPaquete');

if (formularioPaquete) {

    formularioPaquete.addEventListener('submit', async function(event) {

        event.preventDefault();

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

                alert(datos.mensaje || 'Operacion realizada correctamente.');

                formularioPaquete.reset();

                delete formularioPaquete.dataset.idEditar;

                document.getElementById('formularioPaquete').style.display = 'none';

                cargarPaquetes();

            } else {

                alert(datos.mensaje || datos.msg || 'No se pudo realizar la operacion.');

            }

        } catch (error) {

            console.error('Error:', error);

            alert('Error al conectar con el servidor.');

        }

    });

}



// EDITAR PAQUETE
async function editarPaquete(id) {

    try {

        const respuesta = await fetch('/paquetes');
        const paquetes = await respuesta.json();

        const paquete = paquetes.find(p => p.id_paquete === id);

        if (!paquete) {
            alert('No se encontro el paquete');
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

        alert('No se pudo cargar el paquete');

    }

}


async function editarEnvio(id) {

    try {

        const respuesta = await fetch('/envios');
        const envios = await respuesta.json();

        const envio = envios.find(e => e.id_envio === id);

        if (!envio) {
            alert('No se encontro el envio');
            return;
        }

        const formulario = document.getElementById('formularioEnvio');

        formulario.style.display = 'block';

        await cargarDatosEnvio();

        // Cargar todos los clientes, incluidos los inactivos
        const respuestaClientes = await fetch('/clientes?todos=true');
        const clientes = await respuestaClientes.json();

        const remitente = document.getElementById('remitenteEnvio');
        const destinatario = document.getElementById('destinatarioEnvio');

        clientes.forEach(cliente => {

            const nombreCompleto = `${cliente.nombres} ${cliente.apellidos}`;

            if (!remitente.querySelector(`option[value="${cliente.id_cliente}"]`)) {
                remitente.innerHTML += `
                    <option value="${cliente.id_cliente}">
                        ${nombreCompleto} (${cliente.estado})
                    </option>
                `;
            }

            if (!destinatario.querySelector(`option[value="${cliente.id_cliente}"]`)) {
                destinatario.innerHTML += `
                    <option value="${cliente.id_cliente}">
                        ${nombreCompleto} (${cliente.estado})
                    </option>
                `;
            }

        });

        // Cargar todos los repartidores, incluidos los inactivos
        const respuestaRepartidores = await fetch('/repartidores?todos=true');
        const repartidores = await respuestaRepartidores.json();

        const selectRepartidor = document.getElementById('repartidorEnvio');

        repartidores.forEach(repartidor => {

            if (
                !selectRepartidor.querySelector(
                    `option[value="${repartidor.id_repartidor}"]`
                )
            ) {
                selectRepartidor.innerHTML += `
                    <option value="${repartidor.id_repartidor}">
                        ${repartidor.nombres} ${repartidor.apellidos} (${repartidor.estado})
                    </option>
                `;
            }

        });

        document.getElementById('remitenteEnvio').value = envio.id_remitente;
        document.getElementById('destinatarioEnvio').value = envio.id_destinatario;
        document.getElementById('repartidorEnvio').value = envio.id_repartidor || '';
        document.getElementById('origenEnvio').value = envio.direccion_origen;
        document.getElementById('destinoEnvio').value = envio.direccion_destino;
        document.getElementById('estadoEnvio').value = envio.estado_actual;
        document.getElementById('formEnvio').dataset.codigoSeguimiento = envio.codigo_seguimiento;
        document.getElementById('formEnvio').dataset.idEditar = id;

    } catch (error) {

        console.error('Error al cargar el envio:', error);
        alert('No se pudo cargar el envio');

    }
}


// CARGAR CLIENTES Y REPARTIDORES EN EL FORMULARIO DE ENVIOS
async function cargarDatosEnvio() {

    try {

        const respuestaClientes = await fetch('/clientes');
        const clientes = await respuestaClientes.json();

        const respuestaRepartidores = await fetch('/repartidores');
        const repartidores = await respuestaRepartidores.json();

        const remitente = document.getElementById('remitenteEnvio');
        const destinatario = document.getElementById('destinatarioEnvio');
        const repartidor = document.getElementById('repartidorEnvio');

        remitente.innerHTML = '<option value="">Seleccione un remitente</option>';
        destinatario.innerHTML = '<option value="">Seleccione un destinatario</option>';
        repartidor.innerHTML = '<option value="">Seleccione un repartidor</option>';

        clientes.forEach(cliente => {

            const nombreCompleto = `${cliente.nombres} ${cliente.apellidos}`;

            remitente.innerHTML += `
                <option value="${cliente.id_cliente}">
                    ${nombreCompleto}
                </option>
            `;

            destinatario.innerHTML += `
                <option value="${cliente.id_cliente}">
                    ${nombreCompleto}
                </option>
            `;

        });

        repartidores
            .filter(r => r.estado === 'activo')
            .forEach(r => {

                repartidor.innerHTML += `
                    <option value="${r.id_repartidor}">
                        ${r.nombres} ${r.apellidos}
                    </option>
                `;

            });

    } catch (error) {

        console.error('Error:', error);
        alert('No se pudieron cargar los datos del envío.');

    }
}

// MOSTRAR FORMULARIO DE ENVIO
async function mostrarFormularioEnvio() {

    const formulario = document.getElementById('formularioEnvio');

    if (formulario.style.display === 'none') {

        formulario.style.display = 'block';

        await cargarDatosEnvio();

    } else {

        formulario.style.display = 'none';

    }
}


// REGISTRAR Y ACTUALIZAR ENVIOS
const formularioEnvio = document.getElementById('formEnvio');

if (formularioEnvio) {

    formularioEnvio.addEventListener('submit', async function(event) {

        event.preventDefault();

        const token = localStorage.getItem('token');

        const idEditar = formularioEnvio.dataset.idEditar;

        const datosEnvio = {
            id_remitente: document.getElementById('remitenteEnvio').value,
            id_destinatario: document.getElementById('destinatarioEnvio').value,
            id_repartidor: document.getElementById('repartidorEnvio').value,
            direccion_origen: document.getElementById('origenEnvio').value,
            direccion_destino: document.getElementById('destinoEnvio').value,
            estado_actual: document.getElementById('estadoEnvio').value
        };
        console.log('Datos del envío:', datosEnvio);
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

                alert(datos.mensaje || 'Operacion realizada correctamente.');

                formularioEnvio.reset();

                delete formularioEnvio.dataset.idEditar;
                delete formularioEnvio.dataset.codigoSeguimiento;

                document.getElementById('formularioEnvio').style.display = 'none';

                cargarEnvios();

            } else {

                alert(datos.mensaje || datos.msg || 'No se pudo realizar la operacion.');

            }

        } catch (error) {

            console.error('Error:', error);

            alert('Error al conectar con el servidor.');

        }

    });

}

// ELIMINAR ENVIO
async function eliminarEnvio(id) {

    const confirmar = confirm('¿Esta seguro de eliminar este envio?');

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

            alert(datos.mensaje || 'Envio eliminado correctamente.');

            cargarEnvios();

        } else {

            alert(datos.mensaje || datos.msg || 'No se pudo eliminar el envio.');

        }

    } catch (error) {

        console.error('Error:', error);

        alert('Error al conectar con el servidor.');

    }
}


// ELIMINAR PAQUETE
async function eliminarPaquete(id) {

    const confirmar = confirm('¿Esta seguro de eliminar este paquete?');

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

            alert(datos.mensaje || 'Paquete eliminado correctamente.');

            cargarPaquetes();

        } else {

            alert(datos.mensaje || datos.msg || 'No se pudo eliminar el paquete.');

        }

    } catch (error) {

        console.error('Error:', error);

        alert('Error al conectar con el servidor.');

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

                informacion.innerHTML = `
                    <p><strong>Código:</strong> ${datos.codigo_seguimiento}</p>
                    <p><strong>Remitente:</strong> ${datos.remitente}</p>
                    <p><strong>Destinatario:</strong> ${datos.destinatario}</p>
                    <p><strong>Origen:</strong> ${datos.direccion_origen}</p>
                    <p><strong>Destino:</strong> ${datos.direccion_destino}</p>
                    <p><strong>Estado actual:</strong> ${datos.estado_actual}</p>
                    <h5 class="mt-3">Historial de estados</h5>
                    ${datos.historial.map(item => `
                        <div class="border rounded p-2 mb-2">
                            <p><strong>Estado:</strong> ${item.estado}</p>
                            <p><strong>Fecha:</strong> ${item.fecha_cambio}</p>
                            <p><strong>Observación:</strong> ${item.observacion || 'Sin observaciones'}</p>
                        </div>
                    `).join('')}
                `;

            } else {

                informacion.innerHTML = `
                    <p class="text-danger">
                        ${datos.mensaje || 'No se encontro el envio.'}
                    </p>
                `;

            }

        } catch (error) {

            console.error('Error:', error);

            alert('Error al conectar con el servidor.');

        }

    });

}


// REPORTE DE ENVIOS ENTREGADOS
async function cargarEntregados() {

    const resultado = document.getElementById('resultadoReportes');

    try {

        const respuesta = await fetch('/reportes/entregados');
        const datos = await respuesta.json();

        if (respuesta.ok) {

            let html = `
                <div class="card p-4">
                    <h5>Envíos entregados</h5>
                    <p><strong>Total entregados:</strong> ${datos.total_entregados}</p>

                    <table class="table table-striped">
                        <thead>
                            <tr>
                                <th>Código</th>
                                <th>Destinatario</th>
                                <th>Dirección destino</th>
                                <th>Estado</th>
                            </tr>
                        </thead>
                        <tbody>
            `;

            datos.envios.forEach(envio => {
                html += `
                    <tr>
                        <td>${envio.codigo_seguimiento}</td>
                        <td>${envio.destinatario}</td>
                        <td>${envio.direccion_destino}</td>
                        <td>${envio.estado_actual}</td>
                    </tr>
                `;
            });

            html += `
                        </tbody>
                    </table>
                </div>
            `;

            resultado.innerHTML = html;

        } else {
            resultado.innerHTML = '<p class="text-danger">Error al cargar el reporte.</p>';
        }

    } catch (error) {

        console.error('Error:', error);
        alert('Error al conectar con el servidor.');

    }
}


// REPORTE DE ENVIOS PENDIENTES
async function cargarPendientes() {

    const resultado = document.getElementById('resultadoReportes');

    try {

        const respuesta = await fetch('/reportes/pendientes');
        const datos = await respuesta.json();

        if (respuesta.ok) {

            let html = `
                <div class="card p-4">
                    <h5>Envíos pendientes</h5>
                    <p><strong>Total pendientes:</strong> ${datos.total_pendientes}</p>

                    <table class="table table-striped">
                        <thead>
                            <tr>
                                <th>Código</th>
                                <th>Destinatario</th>
                                <th>Dirección destino</th>
                                <th>Estado</th>
                            </tr>
                        </thead>
                        <tbody>
            `;

            datos.envios.forEach(envio => {
                html += `
                    <tr>
                        <td>${envio.codigo_seguimiento}</td>
                        <td>${envio.destinatario}</td>
                        <td>${envio.direccion_destino}</td>
                        <td>${envio.estado_actual}</td>
                    </tr>
                `;
            });

            html += `
                        </tbody>
                    </table>
                </div>
            `;

            resultado.innerHTML = html;

        } else {
            resultado.innerHTML = '<p class="text-danger">Error al cargar el reporte.</p>';
        }

    } catch (error) {

        console.error('Error:', error);
        alert('Error al conectar con el servidor.');

    }
}


// REPORTE DE CANTIDAD DE ENVIOS POR REPARTIDOR
async function cargarReporteRepartidores() {

    const resultado = document.getElementById('resultadoReportes');

    try {

        const respuesta = await fetch('/reportes/repartidores');
        const datos = await respuesta.json();

        if (respuesta.ok) {

            let html = `
                <div class="card p-4">
                    <h5>Cantidad de envíos por repartidor</h5>
                    <p><strong>Total de repartidores:</strong> ${datos.total_repartidores}</p>

                    <table class="table table-striped">
                        <thead>
                            <tr>
                                <th>N.º</th>
                                <th>Repartidor</th>
                                <th>Cantidad de envíos</th>
                            </tr>
                        </thead>
                        <tbody>
            `;

            datos.repartidores.forEach((repartidor, indice) => {
                html += `
                    <tr>
                        <td>${indice + 1}</td>
                        <td>${repartidor.repartidor}</td>
                        <td>${repartidor.cantidad_envios}</td>
                    </tr>
                `;
            });

            html += `
                        </tbody>
                    </table>
                </div>
            `;

            resultado.innerHTML = html;

        } else {
            resultado.innerHTML = '<p class="text-danger">Error al cargar el reporte.</p>';
        }

    } catch (error) {

        console.error('Error:', error);
        alert('Error al conectar con el servidor.');

    }
}
