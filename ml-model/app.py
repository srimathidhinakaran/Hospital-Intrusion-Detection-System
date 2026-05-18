from flask import Flask, jsonify

app = Flask(__name__)

@app.route('/')
def home():
    return jsonify({
        "message": "Hospital IDS ML API Running"
    })

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=10000)


    from flask import request

@app.route('/predict', methods=['POST'])
def predict():

    data = request.json

    return jsonify({
        "prediction": "Attack Detected",
        "received": data
    })