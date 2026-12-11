
from flask import Blueprint, jsonify
from app.database import obtener_conexion

reportes_bp = Blueprint('reportes', __name__)


# REPORTE DE ENVIOS ENTREGADOS
@reportes_bp.route('/reportes/entregados', methods=['GET'])
def reporte_entregados():

    conexion = obtener_conexion()
    cursor = conexion.cursor(dictionary=True)

    try:
        sql = """
            SELECT
                e.codigo_seguimiento,
                CONCAT(c.nombres, ' ', c.apellidos) AS destinatario,
                e.direccion_destino,
                e.estado_actual
            FROM envios e
            INNER JOIN clientes c
                ON e.id_destinatario = c.id_cliente
            WHERE e.estado_actual = 'entregado'
        """

        cursor.execute(sql)
        entregados = cursor.fetchall()

        return jsonify({
            "total_entregados": len(entregados),
            "envios": entregados
        }), 200

    finally:
        cursor.close()
        conexion.close()


# REPORTE DE ENVIOS PENDIENTES
@reportes_bp.route('/reportes/pendientes', methods=['GET'])
def reporte_pendientes():

    conexion = obtener_conexion()
    cursor = conexion.cursor(dictionary=True)

    try:
        sql = """
            SELECT
                e.codigo_seguimiento,
                CONCAT(c.nombres, ' ', c.apellidos) AS destinatario,
                e.direccion_destino,
                e.estado_actual
            FROM envios e
            INNER JOIN clientes c
                ON e.id_destinatario = c.id_cliente
            WHERE e.estado_actual != 'entregado'
        """

        cursor.execute(sql)
        pendientes = cursor.fetchall()

        return jsonify({
            "total_pendientes": len(pendientes),
            "envios": pendientes
        }), 200

    finally:
        cursor.close()
        conexion.close()


# REPORTE DE CANTIDAD DE ENVIOS POR REPARTIDOR
@reportes_bp.route('/reportes/repartidores', methods=['GET'])
def reporte_repartidores():

    conexion = obtener_conexion()
    cursor = conexion.cursor(dictionary=True)

    try:
        sql = """
            SELECT
                r.id_repartidor,
                CONCAT(r.nombres, ' ', r.apellidos) AS repartidor,
                COUNT(e.id_envio) AS cantidad_envios
            FROM repartidores r
            LEFT JOIN envios e
                ON r.id_repartidor = e.id_repartidor
            GROUP BY
                r.id_repartidor,
                r.nombres,
                r.apellidos
            ORDER BY cantidad_envios DESC
        """

        cursor.execute(sql)
        repartidores = cursor.fetchall()

        return jsonify({
            "total_repartidores": len(repartidores),
            "repartidores": repartidores
        }), 200

    finally:
        cursor.close()
        conexion.close()
