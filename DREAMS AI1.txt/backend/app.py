"""FastAPI application for DeliveryLab RD."""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from datetime import datetime
import os
from typing import List, Dict, Any
import matplotlib
matplotlib.use('Agg')  # Non-interactive backend
import matplotlib.pyplot as plt
import pandas as pd
import numpy as np

from config import OUTPUT_DIR, RESULTS_CSV, ORDERS_CSV, DATA_DIR
from schemas import (
    OrderRequest, OrderResponse, SimulateRequest, SimulateResponse,
    PolicyRequest, PolicyResponse, HealthResponse, WeeklyResult
)
from model import DeliveryMarketModel
from storage import (
    save_order, get_recent_orders, save_simulation_results, get_seed_params
)

app = FastAPI(
    title="DeliveryLab RD API",
    description="API for two-sided delivery platform market simulation",
    version="1.0.0"
)

# Ensure directories exist on startup
DATA_DIR.mkdir(exist_ok=True)
OUTPUT_DIR.mkdir(exist_ok=True)

# CORS middleware - Read allowed origins from environment
# In production, set FRONTEND_ORIGIN env var (comma-separated URLs)
# Example: FRONTEND_ORIGIN=https://mysite.netlify.app,https://www.mysite.com
frontend_origin_env = os.getenv("FRONTEND_ORIGIN", "")
if frontend_origin_env:
    # Parse comma-separated origins from env var
    allowed_origins = [origin.strip() for origin in frontend_origin_env.split(",") if origin.strip()]
else:
    # Default to localhost origins for development
    allowed_origins = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve static files from output directory
app.mount("/output", StaticFiles(directory=str(OUTPUT_DIR)), name="output")


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"ok": True, "status": "healthy", "timestamp": datetime.now().isoformat()}


@app.post("/api/order", response_model=OrderResponse)
async def create_order(order: OrderRequest):
    """Create a new order and calculate breakdown."""
    # Platform parameters
    platform_params = {
        "uber_eats": {
            "commission_pct": 0.25,
            "delivery_fee": 50.0,
            "service_fee_pct": 0.10,
            "fixed_fee": 0.0
        },
        "pedidosya": {
            "commission_pct": 0.20,
            "delivery_fee": 45.0,
            "service_fee_pct": 0.08,
            "fixed_fee": 0.0
        }
    }
    
    if order.platform not in platform_params:
        raise HTTPException(status_code=400, detail="Invalid platform")
    
    params = platform_params[order.platform]
    
    # Calculate fees
    service_fee = order.base_subtotal_dop * params["service_fee_pct"]
    delivery_fee = params["delivery_fee"]
    discount = 0.0  # Default no discount
    
    # Location-based adjustments
    if order.location == "periferica":
        delivery_fee = delivery_fee * 0.8  # 20% discount for peripheral areas
    
    # Calculate final price
    final_price = order.base_subtotal_dop + delivery_fee + service_fee - discount
    
    # Commission
    commission_amount = order.base_subtotal_dop * params["commission_pct"]
    
    # Restaurant net
    restaurant_net = order.base_subtotal_dop - commission_amount - params["fixed_fee"]
    
    # Save order
    order_data = {
        "platform": order.platform,
        "base_subtotal_dop": order.base_subtotal_dop,
        "delivery_fee": delivery_fee,
        "service_fee": service_fee,
        "discount": discount,
        "final_price": final_price,
        "commission_pct": params["commission_pct"],
        "commission_amount": commission_amount,
        "restaurant_net": restaurant_net,
        "location": order.location
    }
    
    order_id = save_order(order_data)
    
    return OrderResponse(
        order_id=order_id,
        platform=order.platform,
        base_subtotal_dop=order.base_subtotal_dop,
        delivery_fee=delivery_fee,
        service_fee=service_fee,
        discount=discount,
        final_price=final_price,
        commission_pct=params["commission_pct"],
        commission_amount=commission_amount,
        restaurant_net=restaurant_net,
        timestamp=datetime.now()
    )


@app.post("/api/simulate", response_model=SimulateResponse)
async def simulate_market(sim_request: SimulateRequest):
    """Run market simulation."""
    # Convert request to model parameters
    params = sim_request.dict()
    params.update(get_seed_params())  # Merge with seed params
    
    # Create model
    model = DeliveryMarketModel(params)
    
    # Run simulation
    results = model.simulate(weeks=sim_request.weeks, strategy="balanced")
    
    # Save results
    save_simulation_results(results)
    
    # Generate charts
    generate_charts(results)
    
    # Convert to response format
    weekly_results = [
        WeeklyResult(
            week=r["week"],
            share_uber=r["shares"]["uber_eats"],
            share_pedidosya=r["shares"]["pedidosya"],
            orders_uber=r["orders"]["uber_eats"],
            orders_pedidosya=r["orders"]["pedidosya"],
            avg_price_uber=r["prices"]["uber_eats"],
            avg_price_pedidosya=r["prices"]["pedidosya"],
            avg_eta_uber=r["etas"]["uber_eats"],
            avg_eta_pedidosya=r["etas"]["pedidosya"],
            profit_uber=r["profits"]["uber_eats"],
            profit_pedidosya=r["profits"]["pedidosya"],
            welfare_proxy=r["welfare_proxy"],
            n_restaurants_uber=r["n_restaurants"]["uber_eats"],
            n_restaurants_pedidosya=r["n_restaurants"]["pedidosya"]
        )
        for r in results
    ]
    
    # Calculate summary
    last_week = results[-1] if results else {}
    summary = {
        "final_share_uber": last_week.get("shares", {}).get("uber_eats", 0.0),
        "final_share_pedidosya": last_week.get("shares", {}).get("pedidosya", 0.0),
        "avg_welfare": np.mean([r["welfare_proxy"] for r in results]) if results else 0.0,
        "total_orders": sum(r["orders"]["uber_eats"] + r["orders"]["pedidosya"] for r in results),
        "total_profit_uber": sum(r["profits"]["uber_eats"] for r in results),
        "total_profit_pedidosya": sum(r["profits"]["pedidosya"] for r in results)
    }
    
    return SimulateResponse(
        results=weekly_results,
        summary=summary
    )


@app.post("/api/policy", response_model=PolicyResponse)
async def simulate_policy(policy_request: PolicyRequest):
    """Simulate policy scenario vs baseline."""
    # Run baseline
    baseline_params = policy_request.baseline_params.copy()
    baseline_params.update(get_seed_params())
    baseline_model = DeliveryMarketModel(baseline_params)
    baseline_results = baseline_model.simulate(weeks=policy_request.weeks, strategy="balanced")
    
    # Apply policy scenario
    scenario_params = baseline_params.copy()
    
    if policy_request.scenario == "cap_commission_20":
        scenario_params["commission_uber"] = min(0.20, scenario_params.get("commission_uber", 0.25))
        scenario_params["commission_pedidosya"] = min(0.20, scenario_params.get("commission_pedidosya", 0.20))
    elif policy_request.scenario == "fee_transparency":
        scenario_params["lambda_choice"] = scenario_params.get("lambda_choice", 1.0) * 1.2
    elif policy_request.scenario == "data_portability":
        scenario_params["switching_cost_s"] = scenario_params.get("switching_cost_s", 0.2) * 0.6
    elif policy_request.scenario == "no_exclusivity":
        # Force multihoming (restaurants can be on both platforms)
        # This is handled in the model by allowing restaurants to appear on both
        scenario_params["multihoming"] = True
    elif policy_request.scenario == "peripheral_subsidy":
        # Reduce delivery fee in peripheral areas (handled in order creation)
        scenario_params["peripheral_subsidy"] = True
    
    scenario_model = DeliveryMarketModel(scenario_params)
    scenario_results = scenario_model.simulate(weeks=policy_request.weeks, strategy="balanced")
    
    # Calculate deltas
    baseline_last = baseline_results[-1] if baseline_results else {}
    scenario_last = scenario_results[-1] if scenario_results else {}
    
    delta = {
        "share_uber_delta": (
            scenario_last.get("shares", {}).get("uber_eats", 0.0) -
            baseline_last.get("shares", {}).get("uber_eats", 0.0)
        ),
        "share_pedidosya_delta": (
            scenario_last.get("shares", {}).get("pedidosya", 0.0) -
            baseline_last.get("shares", {}).get("pedidosya", 0.0)
        ),
        "welfare_delta": (
            scenario_last.get("welfare_proxy", 0.0) -
            baseline_last.get("welfare_proxy", 0.0)
        ),
        "avg_price_delta": (
            (scenario_last.get("prices", {}).get("uber_eats", 0.0) +
             scenario_last.get("prices", {}).get("pedidosya", 0.0)) / 2 -
            (baseline_last.get("prices", {}).get("uber_eats", 0.0) +
             baseline_last.get("prices", {}).get("pedidosya", 0.0)) / 2
        )
    }
    
    # Convert to response format
    baseline_weekly = [
        WeeklyResult(
            week=r["week"],
            share_uber=r["shares"]["uber_eats"],
            share_pedidosya=r["shares"]["pedidosya"],
            orders_uber=r["orders"]["uber_eats"],
            orders_pedidosya=r["orders"]["pedidosya"],
            avg_price_uber=r["prices"]["uber_eats"],
            avg_price_pedidosya=r["prices"]["pedidosya"],
            avg_eta_uber=r["etas"]["uber_eats"],
            avg_eta_pedidosya=r["etas"]["pedidosya"],
            profit_uber=r["profits"]["uber_eats"],
            profit_pedidosya=r["profits"]["pedidosya"],
            welfare_proxy=r["welfare_proxy"],
            n_restaurants_uber=r["n_restaurants"]["uber_eats"],
            n_restaurants_pedidosya=r["n_restaurants"]["pedidosya"]
        )
        for r in baseline_results
    ]
    
    scenario_weekly = [
        WeeklyResult(
            week=r["week"],
            share_uber=r["shares"]["uber_eats"],
            share_pedidosya=r["shares"]["pedidosya"],
            orders_uber=r["orders"]["uber_eats"],
            orders_pedidosya=r["orders"]["pedidosya"],
            avg_price_uber=r["prices"]["uber_eats"],
            avg_price_pedidosya=r["prices"]["pedidosya"],
            avg_eta_uber=r["etas"]["uber_eats"],
            avg_eta_pedidosya=r["etas"]["pedidosya"],
            profit_uber=r["profits"]["uber_eats"],
            profit_pedidosya=r["profits"]["pedidosya"],
            welfare_proxy=r["welfare_proxy"],
            n_restaurants_uber=r["n_restaurants"]["uber_eats"],
            n_restaurants_pedidosya=r["n_restaurants"]["pedidosya"]
        )
        for r in scenario_results
    ]
    
    baseline_summary = {
        "final_share_uber": baseline_last.get("shares", {}).get("uber_eats", 0.0),
        "final_share_pedidosya": baseline_last.get("shares", {}).get("pedidosya", 0.0),
        "avg_welfare": np.mean([r["welfare_proxy"] for r in baseline_results]) if baseline_results else 0.0
    }
    
    scenario_summary = {
        "final_share_uber": scenario_last.get("shares", {}).get("uber_eats", 0.0),
        "final_share_pedidosya": scenario_last.get("shares", {}).get("pedidosya", 0.0),
        "avg_welfare": np.mean([r["welfare_proxy"] for r in scenario_results]) if scenario_results else 0.0
    }
    
    return PolicyResponse(
        baseline=SimulateResponse(results=baseline_weekly, summary=baseline_summary),
        scenario=SimulateResponse(results=scenario_weekly, summary=scenario_summary),
        delta=delta
    )


@app.get("/api/export/orders")
async def export_orders():
    """Export orders CSV."""
    if not ORDERS_CSV.exists():
        raise HTTPException(status_code=404, detail="No orders found")
    return FileResponse(
        ORDERS_CSV,
        media_type="text/csv",
        filename="orders.csv"
    )


@app.get("/api/export/results")
async def export_results():
    """Export simulation results CSV."""
    if not RESULTS_CSV.exists():
        raise HTTPException(status_code=404, detail="No results found. Run a simulation first.")
    return FileResponse(
        RESULTS_CSV,
        media_type="text/csv",
        filename="results.csv"
    )


def generate_charts(results: List[Dict[str, Any]]):
    """Generate charts from simulation results."""
    if not results:
        return
    
    weeks = [r["week"] for r in results]
    
    # Market Share Chart
    plt.figure(figsize=(10, 6))
    plt.plot(weeks, [r["shares"]["uber_eats"] for r in results], label="Uber Eats", linewidth=2)
    plt.plot(weeks, [r["shares"]["pedidosya"] for r in results], label="PedidosYa", linewidth=2)
    plt.xlabel("Semana", fontsize=12)
    plt.ylabel("Participación de Mercado", fontsize=12)
    plt.title("Participación de Mercado por Plataforma", fontsize=14, fontweight="bold")
    plt.legend()
    plt.grid(True, alpha=0.3)
    plt.tight_layout()
    plt.savefig(OUTPUT_DIR / "market_share.png", dpi=150, bbox_inches="tight")
    plt.close()
    
    # Average Price Chart
    plt.figure(figsize=(10, 6))
    plt.plot(weeks, [r["prices"]["uber_eats"] for r in results], label="Uber Eats", linewidth=2)
    plt.plot(weeks, [r["prices"]["pedidosya"] for r in results], label="PedidosYa", linewidth=2)
    plt.xlabel("Semana", fontsize=12)
    plt.ylabel("Precio Promedio (DOP)", fontsize=12)
    plt.title("Precio Promedio por Plataforma", fontsize=14, fontweight="bold")
    plt.legend()
    plt.grid(True, alpha=0.3)
    plt.tight_layout()
    plt.savefig(OUTPUT_DIR / "avg_price.png", dpi=150, bbox_inches="tight")
    plt.close()
    
    # Average ETA Chart
    plt.figure(figsize=(10, 6))
    plt.plot(weeks, [r["etas"]["uber_eats"] for r in results], label="Uber Eats", linewidth=2)
    plt.plot(weeks, [r["etas"]["pedidosya"] for r in results], label="PedidosYa", linewidth=2)
    plt.xlabel("Semana", fontsize=12)
    plt.ylabel("ETA Promedio (minutos)", fontsize=12)
    plt.title("Tiempo de Entrega Promedio (ETA)", fontsize=14, fontweight="bold")
    plt.legend()
    plt.grid(True, alpha=0.3)
    plt.tight_layout()
    plt.savefig(OUTPUT_DIR / "avg_eta.png", dpi=150, bbox_inches="tight")
    plt.close()
    
    # Welfare Proxy Chart
    plt.figure(figsize=(10, 6))
    plt.plot(weeks, [r["welfare_proxy"] for r in results], label="Bienestar Proxy", linewidth=2, color="green")
    plt.xlabel("Semana", fontsize=12)
    plt.ylabel("Bienestar Proxy", fontsize=12)
    plt.title("Evolución del Bienestar del Consumidor", fontsize=14, fontweight="bold")
    plt.legend()
    plt.grid(True, alpha=0.3)
    plt.tight_layout()
    plt.savefig(OUTPUT_DIR / "welfare_proxy.png", dpi=150, bbox_inches="tight")
    plt.close()


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
