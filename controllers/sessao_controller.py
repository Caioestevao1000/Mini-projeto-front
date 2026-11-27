from flask import Blueprint, jsonify, request, session
from werkzeug.security import check_password_hash

from models.conexao import get_connection
from models.usuario import Usuarios

# A "sessão" é tratada como um recurso REST:
#   POST   /api/sessao  -> cria a sessão (login)
#   GET    /api/sessao  -> mostra quem está logado
#   DELETE /api/sessao  -> apaga a sessão (logout)
sessao_bp = Blueprint("sessao", __name__)


# POST /api/sessao   corpo JSON: {"username": "caio", "senha": "123456"}
@sessao_bp.route("", methods=["POST"])
def login():
    dados = request.get_json(silent=True) or {}
    username = str(dados.get("username", "")).strip()
    senha = str(dados.get("senha", ""))

    if not username or not senha:
        return jsonify({"erro": "Informe o usuário e a senha"}), 400

    usuario = Usuarios(get_connection().cursor(dictionary=True)).select_para_login(username)

    # A mesma mensagem para "usuário não existe" e "senha errada":
    # assim ninguém descobre quais usernames existem.
    if usuario is None or not check_password_hash(usuario["senha_hash"], senha):
        return jsonify({"erro": "Usuário ou senha inválidos"}), 401

    session.clear()
    session["usuario_id"] = usuario["id"]
    session["username"] = usuario["username"]
    session["nome"] = usuario["nome"]

    return jsonify({"username": usuario["username"], "nome": usuario["nome"]}), 201


# GET /api/sessao
@sessao_bp.route("", methods=["GET"])
def quem_esta_logado():
    if "usuario_id" not in session:
        return jsonify({"erro": "Ninguém logado"}), 401
    return jsonify({"username": session["username"], "nome": session["nome"]})


# DELETE /api/sessao
@sessao_bp.route("", methods=["DELETE"])
def logout():
    session.clear()
    return jsonify({"mensagem": "Logout feito"})
