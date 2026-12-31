"""
SmartStock AI — FastAPI Backend Server
"""
import io
import json
import sqlite3
from datetime import datetime
from fastapi import FastAPI, UploadFile, File, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import pandas as pd
import numpy as np

from ml_engine import (
    DemandForecaster, generate_demo_data,
    optimize_inventory, festival_demand, generate_recommendations
)

app = FastAPI(title="SmartStock AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global state
forecaster = DemandForecaster()
current_data: pd.DataFrame = pd.DataFrame()
current_forecasts: list = []
current_inventory: list = []
DB_PATH = "smartstock.db"


def init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS sales_data (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT, product_name TEXT, sales REAL,
        price REAL, discount REAL, current_stock REAL
    )''')
    conn.commit()
    conn.close()

init_db()


def save_to_db(df: pd.DataFrame):
    conn = sqlite3.connect(DB_PATH)
    df_db = df.rename(columns={
        'Date': 'date', 'Product_Name': 'product_name', 'Sales': 'sales',
        'Price': 'price', 'Discount': 'discount', 'Current_Stock': 'current_stock'
    })
    # Clear existing data
    conn.execute("DELETE FROM sales_data")
    df_db.to_sql('sales_data', conn, if_exists='append', index=False)
    conn.commit()
    conn.close()


def load_from_db() -> pd.DataFrame:
    conn = sqlite3.connect(DB_PATH)
    df = pd.read_sql("SELECT * FROM sales_data", conn)
    conn.close()
    if len(df) > 0:
        df = df.rename(columns={
            'date': 'Date', 'product_name': 'Product_Name', 'sales': 'Sales',
            'price': 'Price', 'discount': 'Discount', 'current_stock': 'Current_Stock'
        })
        df = df.drop(columns=['id'], errors='ignore')
    return df


def ensure_loaded():
    """Load persisted data from SQLite and train the Hybrid Ensemble if not yet in memory."""
    global current_data, current_forecasts, current_inventory
    if current_data.empty:
        current_data = load_from_db()
    if not current_data.empty and not forecaster.is_trained:
        forecaster.train(current_data)
        current_forecasts = forecaster.predict_demand(current_data)
        current_inventory = optimize_inventory(current_forecasts)


@app.get("/api/health")
def health():
    return {"status": "ok", "version": "2.0.0", "engine": "Hybrid Ensemble (XGBoost + LSTM + Random Forest)"}


@app.post("/api/generate-demo")
def generate_demo():
    global current_data, current_forecasts, current_inventory
    df = generate_demo_data(1000)
    save_to_db(df)
    current_data = df

    # Auto-train & forecast
    train_result = forecaster.train(df)
    current_forecasts = forecaster.predict_demand(df)
    current_inventory = optimize_inventory(current_forecasts)

    return {
        "message": "Demo dataset generated with 1000 records",
        "rows": len(df),
        "columns": df.columns.tolist(),
        "products": df['Product_Name'].nunique(),
        "date_range": f"{df['Date'].min()} to {df['Date'].max()}",
        "preview": df.head(10).to_dict(orient='records'),
        "training": train_result
    }


@app.post("/api/upload")
async def upload_csv(file: UploadFile = File(...)):
    global current_data, current_forecasts, current_inventory
    contents = await file.read()
    df = pd.read_csv(io.BytesIO(contents))

    # Data cleaning
    missing_before = df.isnull().sum().sum()
    df = df.dropna(subset=['Sales']) if 'Sales' in df.columns else df
    df = df.fillna(0)
    missing_after = df.isnull().sum().sum()

    required = ['Date', 'Product_Name', 'Sales']
    missing_cols = [c for c in required if c not in df.columns]
    if missing_cols:
        return JSONResponse(
            status_code=400,
            content={"error": f"Missing required columns: {missing_cols}"}
        )

    save_to_db(df)
    current_data = df

    # Auto-train & forecast
    train_result = forecaster.train(df)
    current_forecasts = forecaster.predict_demand(df)
    current_inventory = optimize_inventory(current_forecasts)

    return {
        "message": f"Uploaded {file.filename} successfully",
        "rows": len(df),
        "columns": df.columns.tolist(),
        "products": df['Product_Name'].nunique() if 'Product_Name' in df.columns else 0,
        "missing_values_cleaned": int(missing_before - missing_after),
        "date_range": f"{df['Date'].min()} to {df['Date'].max()}" if 'Date' in df.columns else "N/A",
        "preview": df.head(10).to_dict(orient='records'),
        "training": train_result
    }


@app.get("/api/dashboard")
def get_dashboard():
    ensure_loaded()

    if current_data.empty:
        return {
            "has_data": False,
            "total_products": 0,
            "current_inventory": 0,
            "predicted_demand": 0,
            "cost_saved": 0,
            "stockout_risk": "N/A",
            "forecast_accuracy": 0,
            "recommended_action": "Upload data or generate demo"
        }

    total_products = current_data['Product_Name'].nunique() if 'Product_Name' in current_data.columns else 0
    
    if 'Current_Stock' in current_data.columns and 'Product_Name' in current_data.columns and 'Date' in current_data.columns:
        latest_stock = current_data.sort_values('Date').groupby('Product_Name').tail(1)
        current_inv = int(latest_stock['Current_Stock'].sum())
    elif 'Current_Stock' in current_data.columns:
        current_inv = int(current_data['Current_Stock'].sum())
    else:
        current_inv = 0
        
    predicted = sum(f['next_month'] for f in current_forecasts) if current_forecasts else 0
    cost_saved = sum(i['cost_saved'] for i in current_inventory) if current_inventory else 0

    # Stockout risk
    critical = sum(1 for i in current_inventory if i['risk_level'] in ['Critical', 'High'])
    if critical > len(current_inventory) * 0.3:
        risk = "High"
    elif critical > 0:
        risk = "Medium"
    else:
        risk = "Low"

    if risk == "High":
        action = "Restock Urgently"
    elif risk == "Medium":
        action = "Restock Soon"
    else:
        action = "Stock Healthy"

    return {
        "has_data": True,
        "total_products": total_products,
        "current_inventory": current_inv,
        "predicted_demand": predicted,
        "cost_saved": cost_saved,
        "stockout_risk": risk,
        "forecast_accuracy": forecaster.accuracy,
        "recommended_action": action
    }


@app.get("/api/forecast")
def get_forecast():
    ensure_loaded()
    if not forecaster.is_trained:
        return {"error": "No model trained. Upload data or generate demo first."}

    forecast_series = forecaster.get_forecast_series(current_data, days=30)

    return {
        "forecasts": current_forecasts,
        "accuracy": forecaster.accuracy,
        "mae": forecaster.mae,
        "rmse": forecaster.rmse,
        "model_metrics": forecaster.model_metrics,
        "feature_importance": forecaster.feature_importance,
        "shap_global": forecaster.shap_global,
        "series": forecast_series
    }


@app.get("/api/explain")
def get_explainability(product: str = Query(default=None)):
    ensure_loaded()
    if not forecaster.is_trained or current_data.empty:
        return {"error": "No trained model available. Upload data or generate demo first."}

    products = current_data['Product_Name'].unique().tolist() if 'Product_Name' in current_data.columns else ['All Products']
    selected = product if (product and product in products) else products[0]
    local_exp = forecaster.explain_product(current_data, selected)

    return {
        "products": products,
        "selected_product": selected,
        "base_value": forecaster.shap_base_value,
        "shap_global": forecaster.shap_global,
        "model_metrics": forecaster.model_metrics,
        "local_explanation": local_exp,
    }


@app.get("/api/optimize")
def get_optimization(
    lead_time_days: int = Query(default=7, ge=1, le=60),
    service_level: float = Query(default=0.95, ge=0.90, le=0.99),
):
    ensure_loaded()
    if not current_forecasts:
        return {"error": "No inventory data. Upload data or generate demo first."}
    optimized = optimize_inventory(
        current_forecasts,
        lead_time_days=lead_time_days,
        service_level=service_level,
    )
    return {
        "inventory": optimized,
        "lead_time_days": lead_time_days,
        "service_level": service_level,
    }


@app.get("/api/festival")
def get_festival(festival: str = Query(default="Diwali")):
    ensure_loaded()
    if not current_forecasts:
        return {"error": "No forecasts available. Upload data or generate demo first."}
    result = festival_demand(current_forecasts, festival)
    return {"festival": festival, "predictions": result}


@app.get("/api/recommendations")
def get_recommendations():
    ensure_loaded()
    if not current_forecasts or not current_inventory:
        return {"error": "No data available. Upload data or generate demo first."}
    recs = generate_recommendations(current_forecasts, current_inventory)
    return {"recommendations": recs}


@app.get("/api/analytics")
def get_analytics():
    ensure_loaded()
    global current_data
    if current_data.empty:
        return {"error": "No data available."}

    df = current_data.copy()
    df['Date'] = pd.to_datetime(df['Date'], errors='coerce')

    # Monthly sales trend
    monthly = df.groupby(df['Date'].dt.to_period('M')).agg({'Sales': 'sum'}).reset_index()
    monthly['Date'] = monthly['Date'].astype(str)
    sales_trend = monthly.rename(columns={'Sales': 'sales', 'Date': 'month'}).to_dict(orient='records')

    # Product performance
    product_perf = df.groupby('Product_Name').agg(
        total_sales=('Sales', 'sum'),
        avg_price=('Price', 'mean'),
        avg_discount=('Discount', 'mean')
    ).reset_index().sort_values('total_sales', ascending=False)
    product_ranking = product_perf.rename(columns={'Product_Name': 'product'}).round(1).to_dict(orient='records')

    # Inventory status distribution
    risk_dist = {}
    for item in current_inventory:
        r = item['risk_level']
        risk_dist[r] = risk_dist.get(r, 0) + 1
    inventory_status = [{"name": k, "value": v} for k, v in risk_dist.items()]

    # Monthly demand heatmap data
    df['Month'] = df['Date'].dt.month
    df['DayOfWeek'] = df['Date'].dt.day_name()
    heatmap_data = df.groupby(['Month', 'Product_Name'])['Sales'].sum().reset_index()
    heatmap = heatmap_data.rename(
        columns={'Month': 'month', 'Product_Name': 'product', 'Sales': 'sales'}
    ).to_dict(orient='records')

    return {
        "sales_trend": sales_trend,
        "product_ranking": product_ranking,
        "inventory_status": inventory_status,
        "heatmap": heatmap,
        "total_revenue": round(float((df['Sales'] * df['Price']).sum()), 0) if 'Price' in df.columns else 0,
        "avg_discount": round(float(df['Discount'].mean()), 1) if 'Discount' in df.columns else 0
    }


@app.get("/api/export")
def export_report():
    ensure_loaded()
    if current_data.empty:
        return {"error": "No data to export"}

    report = {
        "generated_at": datetime.now().isoformat(),
        "summary": {
            "total_products": int(current_data['Product_Name'].nunique()),
            "total_records": len(current_data),
            "forecast_accuracy": forecaster.accuracy,
            "mae": forecaster.mae,
            "rmse": forecaster.rmse,
        },
        "model_metrics": forecaster.model_metrics,
        "shap_global": forecaster.shap_global,
        "forecasts": current_forecasts,
        "inventory": current_inventory,
        "recommendations": generate_recommendations(current_forecasts, current_inventory)
    }
    return report


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
