import math
from flask import Flask, jsonify, request
try:
    from flask_cors import CORS
except ImportError:
    CORS = None
try:
    from backend.config import Config
except ImportError:
    from config import Config
try:
    from backend.data import HARDWARE_SPECS, GAMES, USERS
except ImportError:
    from data import HARDWARE_SPECS, GAMES, USERS

app = Flask(__name__)
if CORS:
    CORS(app, resources={r"/api/*": {"origins": Config.CORS_ORIGINS}})  # Configured via .env


def find_cpu(model_name: str):
    for item in HARDWARE_SPECS["cpus"]:
        if item["model_name"].lower() == (model_name or "").lower():
            return item
    return HARDWARE_SPECS["cpus"][1]  


def find_gpu(model_name: str):
    for item in HARDWARE_SPECS["gpus"]:
        if item["model_name"].lower() == (model_name or "").lower():
            return item
    return HARDWARE_SPECS["gpus"][2]  


def find_ram(model_name: str):
    for item in HARDWARE_SPECS["rams"]:
        if item["model_name"].lower() == (model_name or "").lower():
            return item
    return HARDWARE_SPECS["rams"][1]  


def evaluate_game(game: dict, cpu: dict, gpu: dict, ram: dict) -> dict:
    """Compare user hardware against a game's minimum & recommended specs."""
    u_cpu = cpu["benchmark_score"]
    u_gpu = gpu["benchmark_score"]
    u_ram = ram["gb"]

    meets_min = (
        u_cpu >= game["min_cpu_score"]
        and u_gpu >= game["min_gpu_score"]
        and u_ram >= game["min_ram_gb"]
    )
    meets_rec = (
        u_cpu >= game["rec_cpu_score"]
        and u_gpu >= game["rec_gpu_score"]
        and u_ram >= game["rec_ram_gb"]
    )

    if meets_rec:
        tier = "Recommended"
        preset = game["preset_rec"]
    elif meets_min:
        tier = "Minimum"
        preset = game["preset_min"]
    else:
        tier = "Unsupported"
        preset = "Low"

    # Scale FPS smoothly 
    gpu_ratio = u_gpu / 7820.0
    cpu_ratio = u_cpu / 8450.0
    perf_factor = min(2.4, max(0.25, 0.7 * gpu_ratio + 0.3 * cpu_ratio))
    estimated_fps = max(12, int(round(game["base_fps"] * perf_factor)))

    return {
        "game_id": game["game_id"],
        "title": game["title"],
        "genre": game["genre"],
        "release_year": game["release_year"],
        "min_gpu": game["min_gpu"],
        "rec_gpu": game["rec_gpu"],
        "tier": tier,
        "estimated_fps": estimated_fps,
        "preset": preset,
        "resolution": game["resolution"],
        "duration": game["duration"],
        "demo_url": game["demo_url"],
        "comparison": {
            "cpu": {
                "minimum": game["min_cpu_score"],
                "recommended": game["rec_cpu_score"],
                "user": u_cpu,
                "status": "rec" if u_cpu >= game["rec_cpu_score"] else ("min" if u_cpu >= game["min_cpu_score"] else "fail"),
            },
            "gpu": {
                "minimum": game["min_gpu_score"],
                "recommended": game["rec_gpu_score"],
                "user": u_gpu,
                "status": "rec" if u_gpu >= game["rec_gpu_score"] else ("min" if u_gpu >= game["min_gpu_score"] else "fail"),
            },
            "ram": {
                "minimum": game["min_ram_gb"],
                "recommended": game["rec_ram_gb"],
                "user": u_ram,
                "status": "rec" if u_ram >= game["rec_ram_gb"] else ("min" if u_ram >= game["min_ram_gb"] else "fail"),
            },
        },
    }


#Baseline endpoints
@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok",
        "message": "Back-end is running",
        "environment": Config.APP_ENV,
        "port": Config.FLASK_PORT,
    }), 200


@app.route("/api/echo", methods=["POST"])
def echo():
    data = request.get_json() or {}
    return jsonify({"received": data}), 200


# Hardware & Game Compatibility Endpoints
@app.route("/api/specs", methods=["GET"])
def get_specs():
    genres = sorted({g["genre"] for g in GAMES.values()})
    return jsonify({
        "cpus": HARDWARE_SPECS["cpus"],
        "gpus": HARDWARE_SPECS["gpus"],
        "rams": HARDWARE_SPECS["rams"],
        "genres": ["All"] + genres,
        "defaults": {
            "cpu": "Ryzen 3",
            "gpu": "GTX 1650",
            "ram": "8 GB",
            "genre": "All",
        },
    }), 200


@app.route("/api/games", methods=["GET"])
def get_games():
    cpu = find_cpu(request.args.get("cpu", "Ryzen 3"))
    gpu = find_gpu(request.args.get("gpu", "GTX 1650"))
    ram = find_ram(request.args.get("ram", "8 GB"))
    genre = request.args.get("genre", "All")
    page = max(1, int(request.args.get("page", 1)))
    limit = max(1, min(20, int(request.args.get("limit", Config.DEFAULT_PAGE_LIMIT))))
    include_unsupported = request.args.get("include_unsupported", "false").lower() == "true"

    evaluated = []
    for game in GAMES.values():
        if genre and genre.lower() != "all" and game["genre"].lower() != genre.lower():
            continue
        result = evaluate_game(game, cpu, gpu, ram)
        if include_unsupported or result["tier"] != "Unsupported":
            evaluated.append(result)

    total = len(evaluated)
    total_pages = max(1, math.ceil(total / limit))
    page = min(page, total_pages)
    start = (page - 1) * limit
    page_items = evaluated[start : start + limit]

    return jsonify({
        "selected_hardware": {
            "cpu": cpu["model_name"],
            "gpu": gpu["model_name"],
            "ram": ram["model_name"],
            "genre": genre,
        },
        "page": page,
        "limit": limit,
        "total": total,
        "total_pages": total_pages,
        "games": page_items,
    }), 200


@app.route("/api/games/<game_id>", methods=["GET"])
def get_game_detail(game_id):
    game = GAMES.get(game_id.upper())
    if not game:
        return jsonify({"error": f"Game {game_id} not found"}), 404

    cpu = find_cpu(request.args.get("cpu", "Ryzen 3"))
    gpu = find_gpu(request.args.get("gpu", "GTX 1650"))
    ram = find_ram(request.args.get("ram", "8 GB"))

    detail = evaluate_game(game, cpu, gpu, ram)
    return jsonify(detail), 200


#Auth Endpoints (In-Memory Users Dict) 
@app.route("/api/auth/login", methods=["POST"])
def login():
    body = request.get_json() or {}
    email = (body.get("email") or "").strip().lower()
    password = body.get("password") or ""

    user = USERS.get(email)
    if not user or user["password"] != password:
        return jsonify({"ok": False, "error": "Invalid email or password"}), 401

    return jsonify({
        "ok": True,
        "email": user["email"],
        "role": user["role"],
    }), 200


@app.route("/api/auth/register", methods=["POST"])
def register():
    body = request.get_json() or {}
    email = (body.get("email") or "").strip().lower()
    password = body.get("password") or ""
    confirm = body.get("confirm_password") or ""

    if not email or "@" not in email:
        return jsonify({"ok": False, "error": "Please enter a valid email address"}), 400
    if len(password) < 6:
        return jsonify({"ok": False, "error": "Password must be at least 6 characters"}), 400
    if password != confirm:
        return jsonify({"ok": False, "error": "Passwords do not match"}), 400
    if email in USERS:
        return jsonify({"ok": False, "error": "Email is already registered"}), 409

    USERS[email] = {"email": email, "password": password, "role": "user"}
    return jsonify({"ok": True, "email": email, "role": "user"}), 201


# CRUD Endpoints 
@app.route("/api/admin/games", methods=["GET"])
def admin_list_games():
    q = (request.args.get("q") or "").strip().lower()
    items = []
    for g in GAMES.values():
        if q and q not in g["title"].lower() and q not in g["genre"].lower() and q not in g["game_id"].lower():
            continue
        items.append(g)
    return jsonify({"games": items, "total": len(items)}), 200


@app.route("/api/admin/games", methods=["POST"])
def admin_create_game():
    body = request.get_json() or {}
    title = (body.get("title") or "").strip()
    if not title:
        return jsonify({"error": "Title is required"}), 400

    next_num = max((int(gid[1:]) for gid in GAMES if gid.startswith("G") and gid[1:].isdigit()), default=0) + 1
    new_id = f"G{next_num:02d}"

    new_game = {
        "game_id": new_id,
        "title": title,
        "genre": (body.get("genre") or "Action").strip(),
        "release_year": int(body.get("release_year") or 2025),
        "min_cpu_score": int(body.get("min_cpu_score") or 5000),
        "min_gpu_score": int(body.get("min_gpu_score") or 4500),
        "min_ram_gb": int(body.get("min_ram_gb") or 8),
        "rec_cpu_score": int(body.get("rec_cpu_score") or 9000),
        "rec_gpu_score": int(body.get("rec_gpu_score") or 8500),
        "rec_ram_gb": int(body.get("rec_ram_gb") or 16),
        "min_gpu": (body.get("min_gpu") or "GTX 1050").strip(),
        "rec_gpu": (body.get("rec_gpu") or "RTX 2060").strip(),
        "base_fps": int(body.get("base_fps") or 60),
        "resolution": "1080p",
        "preset_rec": "High",
        "preset_min": "Low",
        "demo_url": (body.get("demo_url") or "").strip(),
        "duration": "0:45",
    }
    GAMES[new_id] = new_game
    return jsonify(new_game), 201


@app.route("/api/admin/games/<game_id>", methods=["PUT"])
def admin_update_game(game_id):
    gid = game_id.upper()
    if gid not in GAMES:
        return jsonify({"error": f"Game {gid} not found"}), 404

    body = request.get_json() or {}
    game = GAMES[gid]
    for field in ["title", "genre", "min_gpu", "rec_gpu", "demo_url"]:
        if field in body and body[field] is not None:
            game[field] = str(body[field]).strip()
    for int_field in [
        "release_year",
        "min_cpu_score",
        "min_gpu_score",
        "min_ram_gb",
        "rec_cpu_score",
        "rec_gpu_score",
        "rec_ram_gb",
        "base_fps",
    ]:
        if int_field in body and body[int_field] not in (None, ""):
            game[int_field] = int(body[int_field])

    return jsonify(game), 200


@app.route("/api/admin/games/<game_id>", methods=["DELETE"])
def admin_delete_game(game_id):
    gid = game_id.upper()
    if gid not in GAMES:
        return jsonify({"error": f"Game {gid} not found"}), 404
    deleted = GAMES.pop(gid)
    return jsonify({"deleted": deleted["game_id"]}), 200


if __name__ == "__main__":
    app.run(host=Config.FLASK_HOST, port=Config.FLASK_PORT, debug=Config.FLASK_DEBUG)
