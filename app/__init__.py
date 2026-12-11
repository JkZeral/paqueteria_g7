from flask import Flask, render_template
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from config import Config

# Registrar rutas
from app.routes.clientes import clientes_bp
from app.routes.auth import auth_bp
from app.routes.repartidores import repartidores_bp
from app.routes.envios import envios_bp
from app.routes.paquetes import paquetes_bp
from app.routes.reportes import reportes_bp

def create_app():

    app = Flask(__name__)

    # Configuracion de la aplicacion
    app.config.from_object(Config)

    # Habilitar CORS
    CORS(app)

    # Configurar JWT
    jwt = JWTManager(app)

    # Ruta principal
    @app.route('/')
    def inicio():
        return render_template('index.html')

    # PANEL PRINCIPAL
    @app.route('/dashboard')
    def dashboard():
        return render_template('dashboard.html')

    # Registrar rutas
    app.register_blueprint(clientes_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(repartidores_bp)
    app.register_blueprint(envios_bp)
    app.register_blueprint(paquetes_bp)
    app.register_blueprint(reportes_bp)

    return app
