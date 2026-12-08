from flask import Flask, redirect, session
from flask_talisman import Talisman
from flask_wtf.csrf import CSRFProtect, generate_csrf
import config
from controllers.piloto_controller import pilotos_bp
from controllers.sessao_controller import sessao_bp
from controllers.usuario_controller import usuarios_bp
from models.conexao import close_connection
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address

app = Flask(__name__)

app.secret_key = config.SECRET_KEY

csrf = CSRFProtect(app)

#reforço de segurança de sessao
app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SECURE=True,
    SESSION_COOKIE_SAMESITE="Lax"
)

limiter = Limiter(
    get_remote_address,
    app=app,
    default_limits=["100 per minute"],
    storage_uri="memory://"
)

# desativa cabeçalho CSP
Talisman(app, content_security_policy=None)

app.register_blueprint(pilotos_bp, url_prefix="/api/pilotos")
app.register_blueprint(usuarios_bp, url_prefix="/api/usuarios")
app.register_blueprint(sessao_bp, url_prefix="/api/sessao")

app.teardown_appcontext(close_connection)

#csrf
@app.get("/csrf-token")
def csrf_token():
    return {"token": generate_csrf()}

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
