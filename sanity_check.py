import pandas as pd
from pathlib import Path

dataset_path = Path(__file__).resolve().parent / "Dataset" / "cleanedData.csv"
df = pd.read_csv(dataset_path)
print(df.shape)
print(df.dtypes)
print(df.isnull().sum())
print(df.head())
