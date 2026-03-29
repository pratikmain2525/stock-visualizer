import pandas as pd
import sys
import os

# Django setup (only for environment, not DB insert)
sys.path.append('..')
os.environ['DJANGO_SETTINGS_MODULE'] = 'backend.settings'

import django
django.setup()

from clickhouse_driver import Client

# ✅ CONNECT (IMPORTANT FIX)
client = Client(
    host='localhost',
    port=9000,
    user='admin',
    password='admin123'
)

print("✅ Connected to ClickHouse")

# ✅ Create table
client.execute("""
CREATE TABLE IF NOT EXISTS ohlc_data (
    underlying String,
    starttimestamp Int64,
    endtimestamp Int64,
    open_price Float64,
    high Float64,
    low Float64,
    close Float64,
    volume UInt64
) ENGINE = MergeTree()
ORDER BY (starttimestamp, underlying)
""")

print("✅ Table ready")

# ✅ Load CSV
df = pd.read_csv(r"C:\Users\wdila\Downloads\JUL-SEP_1MIN_Candles.csv")

print("Columns:", df.columns)

# ✅ Fix column names
df = df.rename(columns={
    'start_timestamp': 'starttimestamp',
    'end_timestamp': 'endtimestamp'
})

# ✅ Ensure correct types
df['starttimestamp'] = df['starttimestamp'].astype('int64')
df['endtimestamp'] = df['endtimestamp'].astype('int64')

# ✅ Prepare data
data = list(zip(
    df['underlying'],
    df['starttimestamp'],
    df['endtimestamp'],
    df['open'],
    df['high'],
    df['low'],
    df['close'],
    df['volume']
))

print(f"✅ Prepared {len(data)} rows")

# ❗ CRITICAL FIX: no %s placeholders
client.execute(
    """
    INSERT INTO ohlc_data
    (underlying, starttimestamp, endtimestamp, open_price, high, low, close, volume)
    VALUES
    """,
    data
)

print(f"✅ Successfully inserted {len(data)} rows")