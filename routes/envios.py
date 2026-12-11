
from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required
from app.database import obtener_conexion

envios_bp = Blueprint('envios', __name__)


# CONSULTAR TODOS LOS ENVIOS
@envios_bp.route('/envios', methods=['GET'])
def listar_envios():

    conexion = obtener_conexion()
    cursor = conexion.cursor(dictionary=True)

    sql = """
        SELECT
            e.id_envio,
            e.codigo_seguimiento,
            e.id_remitente,
            e.id_destinatario,
            e.id_repartidor,
            CONCAT(rem.nombres, ' ', rem.apellidos) AS remitente,
            CONCAT(des.nombres, ' ', des.apellidos) AS destinatario,
            CONCAT(r.nombres, ' ', r.apellidos) AS repartidor,
            e.direccion_origen,
            e.direccion_destino,
            e.fecha_solicitud,
            e.estado_actual
        FROM envios e
        INNER JOIN clientes rem
            ON e.id_remitente = rem.id_cliente
        INNER JOIN clientes des
            ON e.id_destinatario = des.id_cliente
        LEFT JOIN repartidores r
            ON e.id_repartidor = r.id_repartidor
    """

    cursor.execute(sql)
    envios = cursor.fetchall()

    cursor.close()
    conexion.close()

    return jsonify(envios)


# REGISTRAR UN ENVIO
@envios_bp.route('/envios', methods=['POST'])
@jwt_required()
def registrar_envio():

    datos = request.get_json()

    if not datos:
        return jsonify({
            "mensaje": "Debe enviar los datos del envio"
        }), 400

    remitente = datos.get('id_remitente')
    destinatario = datos.get('id_destinatario')
    repartidor = datos.get('id_repartidor')
    origen = datos.get('direccion_origen')
    destino = datos.get('direccion_destino')

    if not all([remitente, destinatario, origen, destino]):
        return jsonify({
            "mensaje": "Complete los campos obligatorios"
        }), 400

    estado = 'registrado'

    conexion = obtener_conexion()
    cursor = conexion.cursor()

    try:

        sql = """
            INSERT INTO envios
            (codigo_seguimiento, id_remitente, id_destinatario,
            id_repartidor, direccion_origen, direccion_destino,
            estado_actual)
            VALUES (
                CONCAT('TMP-', LEFT(REPLACE(UUID(), '-', ''), 25)),
                %s, %s, %s, %s, %s, %s
            )
        """

        valores = (
            remitente, destinatario, repartidor,
            origen, destino, estado
        )

        cursor.execute(sql, valores)

        nuevo_id = cursor.lastrowid

        codigo = f"ENV-{nuevo_id:03d}"

        cursor.execute("""
            UPDATE envios
            SET codigo_seguimiento = %s
            WHERE id_envio = %s
        """, (codigo, nuevo_id))

        cursor.execute("""
            INSERT INTO historial_estados
            (id_envio, estado, observacion)
            VALUES (%s, %s, %s)
        """, (
            nuevo_id,
            estado,
            'Envio registrado'
        ))

        conexion.commit()

        return jsonify({
            "mensaje": "Envio registrado correctamente",
            "id_envio": nuevo_id,
            "codigo_seguimiento": codigo
        }), 201

    except Exception as error:
        conexion.rollback()
        return jsonify({
            "mensaje": "No se pudo registrar el envio",
            "detalle": str(error)
        }), 400

    finally:
        cursor.close()
        conexion.close()

# MODIFICAR UN ENVIO
@envios_bp.route('/envios/<int:id_envio>', methods=['PUT'])
@jwt_required()
def modificar_envio(id_envio):

    datos = request.get_json()

    if not datos:
        return jsonify({
            "mensaje": "Debe enviar los datos del envio"
        }), 400

    codigo = datos.get('codigo_seguimiento')
    remitente = datos.get('id_remitente')
    destinatario = datos.get('id_destinatario')
    repartidor = datos.get('id_repartidor')
    origen = datos.get('direccion_origen')
    destino = datos.get('direccion_destino')
    estado = datos.get('estado_actual')

    estados_validos = [
        'registrado', 'recogido', 'en_transito', 'entregado'
    ]

    if not all([codigo, remitente, destinatario, origen, destino, estado]):
        return jsonify({
            "mensaje": "Complete los campos obligatorios"
        }), 400

    if estado not in estados_validos:
        return jsonify({
            "mensaje": "Estado no valido"
        }), 400

    conexion = obtener_conexion()
    cursor = conexion.cursor()

    try:
        cursor.execute(
            "SELECT estado_actual FROM envios WHERE id_envio = %s",
            (id_envio,)
        )

        resultado = cursor.fetchone()

        if resultado is None:
            return jsonify({
                "mensaje": "No se encontro el envio"
            }), 404

        estado_anterior = resultado[0]

        sql = """
            UPDATE envios
            SET codigo_seguimiento = %s,
                id_remitente = %s,
                id_destinatario = %s,
                id_repartidor = %s,
                direccion_origen = %s,
                direccion_destino = %s,
                estado_actual = %s
            WHERE id_envio = %s
        """

        valores = (
            codigo, remitente, destinatario, repartidor,
            origen, destino, estado, id_envio
        )

        cursor.execute(sql, valores)

        if estado != estado_anterior:
            cursor.execute("""
                INSERT INTO historial_estados
                (id_envio, estado, observacion)
                VALUES (%s, %s, %s)
            """, (
                id_envio,
                estado,
                'Estado actualizado'
            ))

        conexion.commit()

        return jsonify({
            "mensaje": "Envio actualizado correctamente"
        }), 200

    except Exception as error:
        conexion.rollback()
        return jsonify({
            "mensaje": "No se pudo actualizar el envio",
            "detalle": str(error)
        }), 400

    finally:
        cursor.close()
        conexion.close()


# ELIMINAR UN ENVIO
@envios_bp.route('/envios/<int:id_envio>', methods=['DELETE'])
@jwt_required()
def eliminar_envio(id_envio):

    conexion = obtener_conexion()
    cursor = conexion.cursor()

    try:
        cursor.execute(
            "DELETE FROM historial_estados WHERE id_envio = %s",
            (id_envio,)
        )

        cursor.execute(
            "DELETE FROM paquetes WHERE id_envio = %s",
            (id_envio,)
        )

        cursor.execute(
            "DELETE FROM envios WHERE id_envio = %s",
            (id_envio,)
        )

        if cursor.rowcount == 0:
            conexion.rollback()
            return jsonify({
                "mensaje": "No se encontro el envio"
            }), 404

        conexion.commit()

        return jsonify({
            "mensaje": "Envio eliminado correctamente"
        }), 200

    except Exception as error:
        conexion.rollback()
        return jsonify({
            "mensaje": "No se pudo eliminar el envio",
            "detalle": str(error)
        }), 400

    finally:
        cursor.close()
        conexion.close()


# CONSULTAR ENVIO POR CODIGO DE SEGUIMIENTO
@envios_bp.route('/envios/seguimiento/<string:codigo>', methods=['GET'])
def consultar_seguimiento(codigo):

    conexion = obtener_conexion()
    cursor = conexion.cursor(dictionary=True)

    try:
        sql = """
            SELECT
                e.codigo_seguimiento,
                CONCAT(rem.nombres, ' ', rem.apellidos) AS remitente,
                CONCAT(des.nombres, ' ', des.apellidos) AS destinatario,
                e.direccion_origen,
                e.direccion_destino,
                e.estado_actual,
                e.fecha_solicitud
            FROM envios e
            INNER JOIN clientes rem
                ON e.id_remitente = rem.id_cliente
            INNER JOIN clientes des
                ON e.id_destinatario = des.id_cliente
            WHERE e.codigo_seguimiento = %s
        """

        cursor.execute(sql, (codigo,))
        envio = cursor.fetchone()

        if envio is None:
            return jsonify({
                "mensaje": "No se encontro un envio con ese codigo"
            }), 404

        cursor.execute("""
            SELECT estado, fecha_cambio, observacion
            FROM historial_estados
            WHERE id_envio = (
                SELECT id_envio
                FROM envios
                WHERE codigo_seguimiento = %s
            )
            ORDER BY fecha_cambio ASC
        """, (codigo,))

        historial = cursor.fetchall()

        envio['historial'] = historial

        return jsonify(envio), 200

    finally:
        cursor.close()
        conexion.close()
