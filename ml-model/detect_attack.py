import joblib
import json
from datetime import datetime
import os
import random
import pandas as pd

model_path = os.path.join(os.path.dirname(__file__), 'trained_model', 'intrusion_model.pkl')
encoder_path = os.path.join(os.path.dirname(__file__), 'trained_model', 'label_encoder.pkl')
log_path = os.path.join(os.path.dirname(__file__), 'logs', 'attacks.json')

model = joblib.load(model_path)
label_encoder = joblib.load(encoder_path) if os.path.exists(encoder_path) else None

def detect_traffic(flow_duration, total_fwd_packets, total_length_fwd_packets, src_ip=None):
    prediction_encoded = model.predict([[flow_duration, total_fwd_packets, total_length_fwd_packets]])
    
    if label_encoder is not None:
        prediction_label = label_encoder.inverse_transform(prediction_encoded)[0]
    else:
        # Fallback if label encoder is missing
        prediction_label = 'Suspicious Traffic Detected' if prediction_encoded[0] != 0 else 'Normal Traffic'

    if prediction_label != 'Normal Traffic':
        severity = 'critical' if 'ddos' in prediction_label.lower() or 'scan' in prediction_label.lower() or 'brute' in prediction_label.lower() else 'warning'
        attack = {
            'attack': prediction_label,
            'ip': src_ip if src_ip else f'192.168.1.{random.randint(2, 254)}',
            'time': datetime.now().isoformat(),
            'source': 'IDS Sensor',
            'severity': severity
        }

        try:
            os.makedirs(os.path.dirname(log_path), exist_ok=True)
            if os.path.exists(log_path):
                with open(log_path, 'r', encoding='utf-8') as file:
                    logs = json.load(file)
            else:
                logs = []
        except (FileNotFoundError, json.JSONDecodeError):
            logs = []

        logs.unshift(attack) if hasattr(logs, 'unshift') else logs.insert(0, attack)

        with open(log_path, 'w', encoding='utf-8') as file:
            json.dump(logs[:200], file, indent=4)

        print(f'Attack Detected: {prediction_label} (Severity: {severity})')
        return attack

    print('Normal Traffic')
    return None
