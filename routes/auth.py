
from flask import Blueprint, jsonify, request, current_app
from flask_jwt_extended import create_access_token

auth_bp = Blueprint('auth', __name__)


# INICIAR SESION
@auth_bp.route('/login', methods=['POST'])
def iniciar_sesion():

    datos = request.get_json()

    if not datos:
        return jsonify({
            "mensaje": "Debe enviar los datos de acceso"
        }), 400

    usuario = datos.get('usuario')
    password = datos.get('password')

    admin_usuario = current_app.config['ADMIN_USER']
    admin_password = current_app.config['ADMIN_PASSWORD']

    if usuario != admin_usuario or password != admin_password:
        return jsonify({
            "mensaje": "Usuario o contrasena incorrectos"
        }), 401

    token = create_access_token(identity=usuario)

    return jsonify({
        "mensaje": "Inicio de sesion exitoso",
        "token": token
    }), 200
