from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # Allows front-end browser requests

@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "message": "Back-end is running"}), 200

@app.route("/api/echo", methods=["POST"])
def echo():
    data = request.get_json() or {}
    return jsonify({"received": data}), 200

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)