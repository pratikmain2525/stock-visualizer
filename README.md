# 📊 Stock Visualizer & Screener

A full-stack stock data visualization system that provides:

* 📈 OHLC Candlestick Chart
* 🔍 Screener with advanced filters
* ⚡ High-performance backend using ClickHouse

---

## 🚀 Features

### 📊 OHLC Chart

* Supports instruments: `NIFTY`, `BANKNIFTY`, `FINNIFTY`
* Custom candle intervals (1, 3, 5 minutes)
* Latest data using limit-based API
* Optimized aggregation using ClickHouse

---

### 🔍 Screener

Provides one row per instrument with:

* Start Price
* End Price
* % Change
* Highest Price
* Lowest Price
* Total Volume
* Average Volume

#### ✅ Filters (AND logic)

* % Change > X
* End Price > X
* Total Volume > X

---

## 🛠 Tech Stack

### Backend

* Python
* Django / Django REST Framework
* ClickHouse (analytics database)

### Frontend

* React (TypeScript)
* Axios
* Nivo (Candlestick Chart)

---

## 📁 Project Structure

```
stock-visualizer/
│
├── backend/
│   ├── manage.py
│   ├── app/
│   └── requirements.txt
│
├── frontend/
│   ├── package.json
│   ├── src/
│   └── public/
│
└── README.md
```

---

# ⚙️ Setup Instructions

---

## 🔧 Backend Setup

### 1. Go to backend

```
cd backend
```

---

### 2. Create virtual environment

```
python -m venv venv
```

Activate:

```
venv\Scripts\activate   (Windows)
```

---

### 3. Install dependencies

```
pip install -r requirements.txt
```

---

### 4. Run server

```
python manage.py runserver
```

👉 Backend runs on:

```
http://localhost:8000
```

---

## 🌐 Frontend Setup

### 1. Go to frontend

```
cd frontend
```

---

### 2. Install packages

```
npm install
```

---

### 3. Start app

```
npm start
```

👉 Frontend runs on:

```
http://localhost:3000
```

---

# 📡 API Endpoints

---

## 📊 OHLC API

```
GET /api/ohlc/?instrument=BANKNIFTY&interval=1&limit=200
```

### Params:

* `instrument` → NIFTY / BANKNIFTY / FINNIFTY
* `interval` → candle size (minutes)
* `limit` → number of candles

---

## 🔍 Screener API

```
GET /api/screener/?start_ts=...&end_ts=...&change_gt=0&end_price_gt=0&total_vol_gt=0
```

### Filters:

* `change_gt` → % change greater than
* `end_price_gt` → end price greater than
* `total_vol_gt` → volume greater than

---

# 🧠 Key Concepts

* ClickHouse aggregation (`argMin`, `argMax`)
* Time bucketing using `intDiv`
* Efficient query design for large datasets
* Real-time chart rendering

---

# 📸 Screenshots (Add Later)

> Add images here for better presentation

---

# 👨‍💻 Author

Pratik Main

---

# ⭐ If you like this project, give it a star!
