
from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required
from app.database import obtener_conexion

paquetes_bp = Blueprint('paquetes', __name__)


# CONSULTAR TODOS LOS PAQUETES
@paquetes_bp.route('/paquetes', methods=['GET'])
def listar_paquetes():

    conexion = obtener_conexion()
    cursor = conexion.cursor(dictionary=True)

    sql = """
        SELECT
            p.id_paquete,
            p.id_envio,
            e.codigo_seguimiento,
            p.descripcion,
            p.peso,
            p.alto,
            p.ancho,
            p.largo
        FROM paquetes p
        INNER JOIN envios e ON p.id_envio = e.id_envio
    """

    cursor.execute(sql)
    paquetes = cursor.fetchall()

    cursor.close()
    conexion.close()

    return jsonify(paquetes)


# REGISTRAR UN PAQUETE
@paquetes_bp.route('/paquetes', methods=['POST'])
@jwt_required()
def registrar_paquete():

    datos = request.get_json()

    if not datos:
        return jsonify({"mensaje": "Debe enviar los datos"}), 400

    id_envio = datos.get('id_envio')
    descripcion = datos.get('descripcion')
    peso = datos.get('peso')
    alto = datos.get('alto')
    ancho = datos.get('ancho')
    largo = datos.get('largo')

    if any(valor is None or valor == '' for valor in
           [id_envio, descripcion, peso, alto, ancho, largo]):
        return jsonify({
            "mensaje": "Complete todos los campos"
        }), 400

    conexion = obtener_conexion()
    cursor = conexion.cursor()

    try:
        sql = """
            INSERT INTO paquetes
            (id_envio, descripcion, peso, alto, ancho, largo)
            VALUES (%s, %s, %s, %s, %s, %s)
        """

        valores = (id_envio, descripcion, peso, alto, ancho, largo)

        cursor.execute(sql, valores)
        conexion.commit()

        return jsonify({
            "mensaje": "Paquete registrado correctamente",
            "id_paquete": cursor.lastrowid
        }), 201

    except Exception as error:
        conexion.rollback()
        return jsonify({
            "mensaje": "No se pudo registrar el paquete",
            "detalle": str(error)
        }), 400

    finally:
        cursor.close()
        conexion.close()


# MODIFICAR UN PAQUETE
@paquetes_bp.route('/paquetes/<int:id_paquete>', methods=['PUT'])
@jwt_required()
def modificar_paquete(id_paquete):

    datos = request.get_json()

    if not datos:
        return jsonify({"mensaje": "Debe enviar los datos"}), 400

    id_envio = datos.get('id_envio')
    descripcion = datos.get('descripcion')
    peso = datos.get('peso')
    alto = datos.get('alto')
    ancho = datos.get('ancho')
    largo = datos.get('largo')

    if any(valor is None or valor == '' for valor in
           [id_envio, descripcion, peso, alto, ancho, largo]):
        return jsonify({
            "mensaje": "Complete todos los campos"
        }), 400

    conexion = obtener_conexion()
    cursor = conexion.cursor()

    try:
        sql = """
            UPDATE paquetes
            SET id_envio = %s,
                descripcion = %s,
                peso = %s,
                alto = %s,
                ancho = %s,
                largo = %s
            WHERE id_paquete = %s
        """

        valores = (
            id_envio, descripcion, peso,
            alto, ancho, largo, id_paquete
        )

        cursor.execute(sql, valores)

        if cursor.rowcount == 0:
            cursor.execute(
                "SELECT id_paquete FROM paquetes WHERE id_paquete = %s",
                (id_paquete,)
            )

            if cursor.fetchone() is None:
                return jsonify({
                    "mensaje": "No se encontro el paquete"
                }), 404

        conexion.commit()

        return jsonify({
            "mensaje": "Paquete actualizado correctamente"
        }), 200

    except Exception as error:
        conexion.rollback()
        return jsonify({
            "mensaje": "No se pudo actualizar el paquete",
            "detalle": str(error)
        }), 400

    finally:
        cursor.close()
        conexion.close()


# ELIMINAR UN PAQUETE
@paquetes_bp.route('/paquetes/<int:id_paquete>', methods=['DELETE'])
@jwt_required()
def eliminar_paquete(id_paquete):

    conexion = obtener_conexion()
    cursor = conexion.cursor()

    try:
        cursor.execute(
            "DELETE FROM paquetes WHERE id_paquete = %s",
            (id_paquete,)
        )

        if cursor.rowcount == 0:
            return jsonify({
                "mensaje": "No se encontro el paquete"
            }), 404

        conexion.commit()

        return jsonify({
            "mensaje": "Paquete eliminado correctamente"
        }), 200

    except Exception as error:
        conexion.rollback()
        return jsonify({
            "mensaje": "No se pudo eliminar el paquete",
            "detalle": str(error)
        }), 400

    finally:
        cursor.close()
        conexion.close()
