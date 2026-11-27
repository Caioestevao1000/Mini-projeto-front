from flask import Flask, redirect, session

import config
from controllers.piloto_controller import pilotos_bp
from controllers.sessao_controller import sessao_bp
from controllers.usuario_controller import usuarios_bp
from models.conexao import close_connection

app = Flask(__name__)
app.secret_key = config.SECRET_KEY

app.register_blueprint(pilotos_bp, url_prefix="/api/pilotos")
app.register_blueprint(usuarios_bp, url_prefix="/api/usuarios")
app.register_blueprint(sessao_bp, url_prefix="/api/sessao")

app.teardown_appcontext(close_connection)

# Página dos pilotos: só entra quem está logado
@app.route("/")
def index():
    if "usuario_id" not in session:
        return redirect("/login")
    return app.send_static_file("index.html")

# Primeira página do site. Quem já está logado vai direto para os pilotos.
@app.route("/login")
def login():
    if "usuario_id" in session:
        return redirect("/")
    return app.send_static_file("login.html")
