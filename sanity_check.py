import pandas as pd

df = pd.read_csv("/Users/zeelmodi/Desktop/Hackathon/TeamToba-Hackathon/Dataset/cleanedData.csv")
print(df.shape)
print(df.dtypes)
print(df.isnull().sum())
print(df.head())