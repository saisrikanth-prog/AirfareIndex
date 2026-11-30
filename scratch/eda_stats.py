import pandas as pd
import numpy as np

df = pd.read_csv(r'C:\Users\padal\.gemini\antigravity\scratch\airfareindex\backend\domestic_flights_dataset.csv')
print("--- DATASET DIMENSIONS ---")
print("Total records:", len(df))
print("Missing values:\n", df.isnull().sum())
print("Duplicates:", df.duplicated().sum())

print("\n--- TARGET VARIABLE (PRICE) ---")
print("Min:", df['price'].min(), "Max:", df['price'].max(), "Mean:", df['price'].mean(), "Median:", df['price'].median(), "Std:", df['price'].std())

print("\n--- CLASS BREAKDOWN ---")
print(df.groupby('class')['price'].agg(['count', 'mean', 'median', 'min', 'max']))

print("\n--- AIRLINE BREAKDOWN ---")
print(df.groupby('airline')['price'].agg(['count', 'mean', 'median', 'std']))

print("\n--- STOPS BREAKDOWN ---")
print(df.groupby('stops')['price'].agg(['count', 'mean', 'median']))

print("\n--- LEAD TIME (DAYS LEFT) CORRELATION ---")
print("Corr(days_left, price):", df['days_left'].corr(df['price']))
print("Corr(duration, price):", df['duration'].corr(df['price']))

print("\n--- DAYS LEFT GROUPS ---")
bins = [0, 5, 15, 30, 50]
labels = ['1-5 days', '6-15 days', '16-30 days', '31-50 days']
df['lead_group'] = pd.cut(df['days_left'], bins=bins, labels=labels)
print(df.groupby('lead_group')['price'].agg(['count', 'mean', 'median']))

print("\n--- ECONOMY VS BUSINESS DAYS LEFT ---")
print(df.groupby(['class', 'lead_group'])['price'].mean().unstack())
