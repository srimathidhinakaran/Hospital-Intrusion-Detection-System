import os
import joblib
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # Enable Cross-Origin Resource Sharing

# Paths to the trained model and label encoder
MODEL_PATH = os.path.join(os.path.dirname(__file__), 'trained_model', 'intrusion_model.pkl')
ENCODER_PATH = os.path.join(os.path.dirname(__file__), 'trained_model', 'label_encoder.pkl')

model = None
label_encoder = None

def load_ml_components():
    global model, label_encoder
    try:
        if os.path.exists(MODEL_PATH) and os.path.exists(ENCODER_PATH):
            model = joblib.load(MODEL_PATH)
            label_encoder = joblib.load(ENCODER_PATH)
            print("Successfully loaded trained ML model and label encoder.")
        else:
            print("Warning: Trained model files not found. Prediction will run in simulation mode.")
    except Exception as e:
        print(f"Error loading ML model: {str(e)}")

# Load model components on startup
load_ml_components()

@app.route('/')
def home():
    status = "Trained & Loaded" if model is not None else "Simulation Mode (Model not loaded)"
    return jsonify({
        "message": "Hospital IDS ML API Running",
        "status": status
    })

@app.route('/predict', methods=['POST'])
def predict():
    global model, label_encoder
    
    # Reload model if it wasn't loaded (e.g. if trained after app startup)
    if model is None:
        load_ml_components()

    try:
        data = request.json
        if not data or 'features' not in data:
            return jsonify({
                "error": "Missing 'features' in request payload."
            }), 400

        features = data['features']
        
        # We expect 3 features: [Flow Duration, Total Fwd Packets, Total Length of Fwd Packets]
        if len(features) != 3:
            return jsonify({
                "error": f"Invalid feature length. Expected 3 features, got {len(features)}."
            }), 400

        # Coerce values to floats
        try:
            flow_duration = float(features[0])
            total_fwd_packets = float(features[1])
            total_length_fwd_packets = float(features[2])
        except ValueError:
            return jsonify({
                "error": "Feature elements must be numeric."
            }), 400

        # If model is loaded, predict using Scikit-Learn
        if model is not None and label_encoder is not None:
            prediction_encoded = model.predict([[flow_duration, total_fwd_packets, total_length_fwd_packets]])
            prediction_label = label_encoder.inverse_transform(prediction_encoded)[0]
            print(f"Dynamic prediction: {prediction_label} for features {features}")
        else:
            # Fallback mock simulation mode if model files are missing
            print("Warning: Simulation prediction (model missing)")
            if flow_duration > 5000000 and total_length_fwd_packets > 100000:
                prediction_label = "DDoS-HTML"
            elif total_fwd_packets > 50:
                prediction_label = "Port Scan"
            else:
                prediction_label = "Normal Traffic"

        return jsonify({
            "prediction": prediction_label,
            "received": data
        })

    except Exception as e:
        print(f"Prediction error: {str(e)}")
        return jsonify({
            "error": "Internal prediction error.",
            "details": str(e)
        }), 500

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=10000)