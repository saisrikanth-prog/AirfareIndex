import os
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import joblib

dataset_path = r'C:\Users\padal\.gemini\antigravity\scratch\airfareindex\backend\domestic_flights_dataset.csv'
model_path = r'C:\Users\padal\.gemini\antigravity\scratch\airfareindex\backend\airfareindex_model.pkl'

print("Loading dataset...")
df = pd.read_csv(dataset_path)
print(f"Total rows: {len(df)}")
print(f"Columns: {list(df.columns)}")
print("Null counts:\n", df.isnull().sum())
print(f"Duplicates: {df.duplicated().sum()}")

# Features used by model
features = ['airline', 'source_city', 'departure_time', 'stops', 'arrival_time', 'destination_city', 'class', 'duration', 'days_left']
target = 'price'

X = df[features]
y = df[target]

print("\nTesting evaluation with random_state=42, test_size=0.2:")
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
print(f"Train size: {len(X_train)}, Test size: {len(X_test)}")

print("\nLoading saved model...")
model = joblib.load(model_path)

print("Predicting on test set...")
y_pred = model.predict(X_test)

mae = mean_absolute_error(y_test, y_pred)
rmse = np.sqrt(mean_squared_error(y_test, y_pred))
r2 = r2_score(y_test, y_pred)

print("=" * 50)
print(f"ACTUAL EVALUATION ON TEST SET (random_state=42):")
print(f"MAE:  ₹{mae:,.2f}")
print(f"RMSE: ₹{rmse:,.2f}")
print(f"R²:   {r2:.6f} ({r2*100:.2f}%)")
print("=" * 50)

# Check train performance as well
y_train_pred = model.predict(X_train)
train_mae = mean_absolute_error(y_train, y_train_pred)
train_rmse = np.sqrt(mean_squared_error(y_train, y_train_pred))
train_r2 = r2_score(y_train, y_train_pred)

print(f"ACTUAL EVALUATION ON TRAIN SET (random_state=42):")
print(f"Train MAE:  ₹{train_mae:,.2f}")
print(f"Train RMSE: ₹{train_rmse:,.2f}")
print(f"Train R²:   {train_r2:.6f}")
print("=" * 50)
