import joblib
import os
import sys
import pandas as pd

model_path = os.path.join(os.path.dirname(__file__), 'trained_model', 'intrusion_model.pkl')
encoder_path = os.path.join(os.path.dirname(__file__), 'trained_model', 'label_encoder.pkl')
model = joblib.load(model_path)
label_encoder = joblib.load(encoder_path) if os.path.exists(encoder_path) else None

if len(sys.argv) < 4:
    raise SystemExit('Usage: python login_detector.py <flow_duration> <total_fwd_packets> <total_length_fwd_packets>')

flow_duration = float(sys.argv[1])
total_fwd_packets = float(sys.argv[2])
total_length_fwd_packets = float(sys.argv[3])

features = ['Flow Duration', 'Total Fwd Packets', 'Total Length of Fwd Packets']
values = pd.DataFrame(
    [[flow_duration, total_fwd_packets, total_length_fwd_packets]],
    columns=features
)
prediction = model.predict(values)
if label_encoder is not None:
    print(label_encoder.inverse_transform(prediction)[0])
else:
    print(int(prediction[0]))
