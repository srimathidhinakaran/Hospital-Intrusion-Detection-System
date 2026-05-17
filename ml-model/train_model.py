import glob
import os
import pandas as pd
import joblib
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score
from sklearn.preprocessing import LabelEncoder

os.makedirs('trained_model', exist_ok=True)

print('Loading dataset...')

csv_paths = glob.glob(os.path.join('dataset', '*.csv'))

if csv_paths:
    frames = []
    for csv_file in csv_paths:
        try:
            frames.append(pd.read_csv(csv_file, low_memory=False))
            print(f'Loaded dataset: {csv_file}')
        except Exception as error:
            print(f'Could not load {csv_file}: {error}')
    if frames:
        df = pd.concat(frames, ignore_index=True)
    else:
        df = pd.DataFrame()
else:
    df = pd.DataFrame()

if df.empty:
    print('No dataset found, using fallback sample data...')
    data = {
        'Flow Duration': [10, 20, 5, 50, 60, 70],
        'Total Fwd Packets': [100, 150, 80, 500, 600, 700],
        'Total Length of Fwd Packets': [1000, 1500, 800, 9000, 10000, 12000],
        'Attack Type': [0, 0, 0, 1, 1, 1]
    }
    df = pd.DataFrame(data)

label_candidates = ['label', 'Label', 'class', 'LabelName', 'Attack', 'Attack Type']
label_column = next((candidate for candidate in label_candidates if candidate in df.columns), None)
if label_column is None:
    label_column = df.columns[-1]
    print(f'Using last column as label: {label_column}')
else:
    print(f'Using label column: {label_column}')

preferred_features = ['Flow Duration', 'Total Fwd Packets', 'Total Length of Fwd Packets']
features = [col for col in preferred_features if col in df.columns]
if not features:
    features = [col for col in df.columns if col != label_column and pd.api.types.is_numeric_dtype(df[col])]

if not features:
    raise ValueError('No numeric feature columns available for training.')

print(f'Using feature columns: {features}')

X = df[features].copy()
y = df[label_column].copy()

X = X.apply(pd.to_numeric, errors='coerce')
X = X.dropna(axis=0, how='any')

# Keep labels aligned with the filtered feature rows
y = y.loc[X.index]

label_encoder = None
if pd.api.types.is_string_dtype(y) or y.dtype.name == 'category':
    label_encoder = LabelEncoder()
    y = label_encoder.fit_transform(y)
else:
    y = pd.to_numeric(y, errors='coerce')
    valid_rows = y.notna()
    X = X.loc[valid_rows]
    y = y.loc[valid_rows].astype(int)

if X.empty:
    raise ValueError('No feature columns available for training.')

if len(y.unique()) == 1:
    stratify = None
    print('Warning: dataset contains only one class. Training without stratify.')
else:
    stratify = y

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=stratify
)

model = HistGradientBoostingClassifier(max_iter=200)
model.fit(X_train, y_train)

predictions = model.predict(X_test)
accuracy = accuracy_score(y_test, predictions)
print('Accuracy:', accuracy)

joblib.dump(model, 'trained_model/intrusion_model.pkl')
if label_encoder is not None:
    joblib.dump(label_encoder, 'trained_model/label_encoder.pkl')
    print('Label encoder saved: trained_model/label_encoder.pkl')
print('Model saved successfully: trained_model/intrusion_model.pkl')
