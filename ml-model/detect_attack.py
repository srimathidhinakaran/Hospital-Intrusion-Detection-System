import joblib
import json
from datetime import datetime
import os
import pandas as pd

model_path = os.path.join(os.path.dirname(__file__), 'trained_model', 'intrusion_model.pkl')
encoder_path = os.path.join(os.path.dirname(__file__), 'trained_model', 'label_encoder.pkl')
log_path = os.path.join(os.path.dirname(__file__), 'logs', 'attacks.json')

model = joblib.load(model_path)
label_encoder = joblib.load(encoder_path) if os.path.exists(encoder_path) else None


def detect_traffic(flow_duration, total_fwd_packets, total_length_fwd_packets):
    prediction = model.predict([[flow_duration, total_fwd_packets, total_length_fwd_packets]])

    if prediction[0] == 1:
        attack = {
            'attack': 'Suspicious Traffic Detected',
            'ip': '192.168.1.10',
            'time': str(datetime.now()),
            'source': 'IDS Sensor'
        }

        try:
            with open(log_path, 'r', encoding='utf-8') as file:
                logs = json.load(file)
        except (FileNotFoundError, json.JSONDecodeError):
            logs = []

        logs.append(attack)

        with open(log_path, 'w', encoding='utf-8') as file:
            json.dump(logs, file, indent=4)

        print('Attack Detected')
        return attack

    print('Normal Traffic')
    return None
