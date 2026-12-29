
from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)

# Maximum audio upload size: 15 MB
app.config["MAX_CONTENT_LENGTH"] = 15 * 1024 * 1024

CORS(app)

@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "project": "AI VoiceGuard",
        "message": "VoiceGuard API is running",
        "version": "1.0"
    })

@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "online",
        "project": "AI VoiceGuard",
        "ai_model": "not_connected"
    })

@app.route("/detect", methods=["POST"])
def detect():

    if "audio" not in request.files:
        return jsonify({
            "error": "No audio file received",
            "message": "Upload an audio file using the audio field."
        }), 400

    audio = request.files["audio"]

    if not audio.filename:
        return jsonify({
            "error": "Empty filename"
        }), 400

    if not audio.mimetype.startswith("audio/"):
        return jsonify({
            "error": "Invalid file type"
        }), 400

    # AI model will be connected in a later milestone.
    # The uploaded audio is not saved or analysed yet.

    return jsonify({
        "status": "model_not_connected",
        "message": "Audio received. AI detection model is not connected yet.",
        "result": None
    }), 503


@app.errorhandler(413)
def file_too_large(error):
    return jsonify({
        "error": "File too large",
        "message": "Maximum upload size is 15 MB."
    }), 413


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)
