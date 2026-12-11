from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, verify_jwt_in_request
from mysql.connector.errors import IntegrityError
from app.database import obtener_conexion

clientes_bp = Blueprint('clientes', __name__)


# CONSULTAR CLIENTES
@clientes_bp.route('/clientes', methods=['GET'])
def listar_clientes():

    todos = request.args.get('todos', 'false').lower() == 'true'
    incluir_ci = request.args.get('incluir_ci') == '1' or 'ci' in request.args
    campos = "id_cliente, nombres, apellidos, telefono, correo, direccion, estado"
    condiciones = []
    valores = []
    if incluir_ci:
        verify_jwt_in_request()
        campos += ", ci"
    if not todos:
        condiciones.append("estado = 'activo'")
    if 'ci' in request.args:
        condiciones.append("ci = %s")
        valores.append(normalizar_ci(request.args['ci']))
    sql = "SELECT " + campos + " FROM clientes"
    if condiciones:
        sql += " WHERE " + " AND ".join(condiciones)
    conexion = obtener_conexion()
    cursor = conexion.cursor(dictionary=True)
    try:
        cursor.execute(sql, tuple(valores))
        return jsonify(cursor.fetchall())
    finally:
        cursor.close()
        conexion.close()


def normalizar_ci(valor):
    if isinstance(valor, int):
        valor = str(valor)
    return ''.join(valor.split()).upper() if isinstance(valor, str) else ''


@clientes_bp.route('/clientes', methods=['POST'])
@jwt_required()
def registrar_cliente():
    return guardar_cliente()


@clientes_bp.route('/clientes/<int:id_cliente>', methods=['PUT'])
@jwt_required()
def modificar_cliente(id_cliente):
    return guardar_cliente(id_cliente)


def guardar_cliente(id_cliente=None):
    datos = request.get_json(silent=True)
    if not isinstance(datos, dict):
        return jsonify(mensaje="Envíe los datos del cliente."), 400
    ci = normalizar_ci(datos.get('ci'))
    if not ci or len(ci) > 20:
        return jsonify(mensaje="Ingrese un CI de hasta 20 caracteres."), 400
    if not all(datos.get(campo) for campo in ('nombres', 'apellidos', 'telefono', 'direccion')):
        return jsonify(mensaje="Complete los campos obligatorios."), 400
    valores = (ci, datos['nombres'], datos['apellidos'], datos['telefono'],
               datos.get('correo'), datos['direccion'])
    conexion = obtener_conexion()
    cursor = conexion.cursor()
    try:
        if id_cliente is None:
            cursor.execute("""
                INSERT INTO clientes (ci, nombres, apellidos, telefono, correo, direccion)
                VALUES (%s, %s, %s, %s, %s, %s)
            """, valores)
            nuevo_id = cursor.lastrowid
            conexion.commit()
            return jsonify(mensaje="Cliente registrado correctamente", id_cliente=nuevo_id), 201
        cursor.execute("SELECT id_cliente FROM clientes WHERE id_cliente = %s FOR UPDATE", (id_cliente,))
        if cursor.fetchone() is None:
            return jsonify(mensaje="No se encontró el cliente."), 404
        cursor.execute("""
            UPDATE clientes SET ci = %s, nombres = %s, apellidos = %s, telefono = %s,
                correo = %s, direccion = %s WHERE id_cliente = %s
        """, valores + (id_cliente,))
        conexion.commit()
        return jsonify(mensaje="Cliente actualizado correctamente"), 200
    except IntegrityError as error:
        conexion.rollback()
        if error.errno == 1062 and 'uq_clientes_ci' in str(error):
            return jsonify(mensaje="Ya existe un cliente con ese CI. Puede estar activo o inactivo."), 409
        raise
    finally:
        cursor.close()
        conexion.close()


# ELIMINAR (DESACTIVAR) UN CLIENTE
@clientes_bp.route('/clientes/<int:id_cliente>', methods=['DELETE'])
@jwt_required()
def eliminar_cliente(id_cliente):

    conexion = obtener_conexion()
    cursor = conexion.cursor()

    cursor.execute(
        """
        UPDATE clientes
        SET estado = 'inactivo'
        WHERE id_cliente = %s
        AND estado = 'activo'
        """,
        (id_cliente,)
    )

    conexion.commit()

    if cursor.rowcount == 0:
        cursor.close()
        conexion.close()

        return jsonify({
            "mensaje": "No se encontró el cliente o ya está inactivo."
        }), 404

    cursor.close()
    conexion.close()

    return jsonify({
        "mensaje": "Cliente desactivado correctamente."
    }), 200
