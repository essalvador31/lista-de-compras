import os
import sys
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import json, datetime

# Detecta se está rodando como .exe ou em Python
if getattr(sys, 'frozen', False):
    base_path = sys._MEIPASS
else:
    base_path = os.path.abspath(os.path.dirname(__file__))

# Caminho para a pasta static
static_folder = os.path.join(base_path, 'static')

# Inicializa o Flask
app = Flask(__name__, static_folder=static_folder, static_url_path='')
CORS(app)

# Caminho para o arquivo listas.json
ARQUIVO_LISTAS = os.path.join(static_folder, 'listas.json')

# Função para carregar listas
def carregar_listas():
    if os.path.exists(ARQUIVO_LISTAS):
        with open(ARQUIVO_LISTAS, 'r', encoding='utf-8') as f:
            return json.load(f)
    return []

# Função para salvar listas
def salvar_listas(listas):
    with open(ARQUIVO_LISTAS, 'w', encoding='utf-8') as f:
        json.dump(listas, f, ensure_ascii=False, indent=4)

# Rota principal
@app.route('/')
def index():
    return send_from_directory(app.static_folder, 'index.html')

# Listar todas as listas
@app.route('/listas', methods=['GET'])
def listar_listas():
    return jsonify(carregar_listas())

# Criar uma nova lista
@app.route('/listas', methods=['POST'])
def criar_lista():
    data = request.get_json()
    listas = carregar_listas()
    lista_id = len(listas) + 1
    total = sum([i["quantidade"] * i["preco_unitario"] for i in data["itens"]])
    nova_lista = {
        "id": lista_id,
        "nome": data["nome"],
        "data": datetime.datetime.now().strftime("%d/%m/%Y %H:%M"),
        "itens": data["itens"],
        "total": total
    }
    listas.append(nova_lista)
    salvar_listas(listas)
    return jsonify({"ok": True})

# Excluir uma lista pelo id
@app.route('/listas/<int:id>', methods=['DELETE'])
def excluir_lista(id):
    listas = carregar_listas()
    novas = [l for l in listas if l["id"] != id]
    salvar_listas(novas)
    return jsonify({"ok": True})

# Rodar o app
if __name__ == '__main__':
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)
