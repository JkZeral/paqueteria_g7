
from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required
from app.database import obtener_conexion

repartidores_bp = Blueprint('repartidores', __name__)



# CONSULTAR REPARTIDORES
@repartidores_bp.route('/repartidores', methods=['GET'])
def listar_repartidores():

    conexion = obtener_conexion()
    cursor = conexion.cursor(dictionary=True)

    todos = request.args.get('todos', 'false').lower() == 'true'

    if todos:
        cursor.execute("SELECT * FROM repartidores")
    else:
        cursor.execute("SELECT * FROM repartidores WHERE estado = 'activo'")

    repartidores = cursor.fetchall()

    cursor.close()
    conexion.close()

    return jsonify(repartidores)



# REGISTRAR UN REPARTIDOR
@repartidores_bp.route('/repartidores', methods=['POST'])
@jwt_required()
def registrar_repartidor():

    datos = request.get_json()

    nombres = datos.get('nombres')
    apellidos = datos.get('apellidos')
    telefono = datos.get('telefono')
    estado = datos.get('estado', 'activo')

    if not nombres or not apellidos or not telefono:
        return jsonify({
            "mensaje": "Complete los campos obligatorios"
        }), 400

    conexion = obtener_conexion()
    cursor = conexion.cursor()

    sql = """
        INSERT INTO repartidores
        (nombres, apellidos, telefono, estado)
        VALUES (%s, %s, %s, %s)
    """

    valores = (nombres, apellidos, telefono, estado)

    cursor.execute(sql, valores)
    conexion.commit()

    nuevo_id = cursor.lastrowid

    cursor.close()
    conexion.close()

    return jsonify({
        "mensaje": "Repartidor registrado correctamente",
        "id_repartidor": nuevo_id
    }), 201


# MODIFICAR UN REPARTIDOR
@repartidores_bp.route('/repartidores/<int:id_repartidor>', methods=['PUT'])
@jwt_required()
def modificar_repartidor(id_repartidor):

    datos = request.get_json(silent=True)

    if not isinstance(datos, dict):
        return jsonify({
            "mensaje": "Debe enviar los datos del repartidor"
        }), 400

    nombres = datos.get('nombres')
    apellidos = datos.get('apellidos')
    telefono = datos.get('telefono')
    estado = datos.get('estado')

    if not nombres or not apellidos or not telefono or not estado:
        return jsonify({
            "mensaje": "Complete los campos obligatorios"
        }), 400

    conexion = obtener_conexion()
    cursor = conexion.cursor()

    try:
        # Verificar existencia por separdo
        cursor.execute(
            """
            SELECT id_repartidor
            FROM repartidores
            WHERE id_repartidor = %s
            FOR UPDATE
            """,
            (id_repartidor,)
        )

        if cursor.fetchone() is None:
            conexion.rollback()
            return jsonify({
                "mensaje": "No se encontro el repartidor"
            }), 404

        sql = """
            UPDATE repartidores
            SET nombres = %s,
                apellidos = %s,
                telefono = %s,
                estado = %s
            WHERE id_repartidor = %s
        """

        valores = (
            nombres,
            apellidos,
            telefono,
            estado,
            id_repartidor
        )

        cursor.execute(sql, valores)
        conexion.commit()

        # No revisar rowcount: 0 puede significar que no hubo cambios, no que no exista.
        return jsonify({
            "mensaje": "Repartidor actualizado correctamente"
        }), 200

    except Exception as error:
        conexion.rollback()
        return jsonify({
            "mensaje": "No se pudo actualizar el repartidor",
            "detalle": str(error)
        }), 400

    finally:
        cursor.close()
        conexion.close()



# ELIMINAR (DESACTIVAR) UN REPARTIDOR
@repartidores_bp.route('/repartidores/<int:id_repartidor>', methods=['DELETE'])
@jwt_required()
def eliminar_repartidor(id_repartidor):

    conexion = obtener_conexion()
    cursor = conexion.cursor()

    cursor.execute(
        """
        UPDATE repartidores
        SET estado = 'inactivo'
        WHERE id_repartidor = %s
        AND estado = 'activo'
        """,
        (id_repartidor,)
    )

    conexion.commit()

    if cursor.rowcount == 0:
        cursor.close()
        conexion.close()

        return jsonify({
            "mensaje": "No se encontró el repartidor o ya está inactivo."
        }), 404

    cursor.close()
    conexion.close()

    return jsonify({
        "mensaje": "Repartidor desactivado correctamente."
    }), 200
