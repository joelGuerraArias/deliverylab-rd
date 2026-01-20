"""Data storage and file management."""
import csv
import json
from pathlib import Path
from typing import List, Dict, Any, Optional
from datetime import datetime
import pandas as pd
from config import ORDERS_CSV, RESULTS_CSV, SEED_PARAMS_JSON, OUTPUT_DIR


def init_orders_csv():
    """Initialize orders CSV file with headers if it doesn't exist."""
    # Ensure data directory exists
    ORDERS_CSV.parent.mkdir(parents=True, exist_ok=True)
    if not ORDERS_CSV.exists():
        with open(ORDERS_CSV, 'w', newline='', encoding='utf-8') as f:
            writer = csv.writer(f)
            writer.writerow([
                'order_id', 'platform', 'base_subtotal_dop', 'delivery_fee',
                'service_fee', 'discount', 'final_price', 'commission_pct',
                'commission_amount', 'restaurant_net', 'location', 'timestamp'
            ])


def save_order(order_data: Dict[str, Any]) -> str:
    """Save an order to CSV and return order_id."""
    init_orders_csv()
    
    order_id = f"ORD-{datetime.now().strftime('%Y%m%d%H%M%S')}-{len(pd.read_csv(ORDERS_CSV)) if ORDERS_CSV.exists() else 0}"
    order_data['order_id'] = order_id
    order_data['timestamp'] = datetime.now().isoformat()
    
    with open(ORDERS_CSV, 'a', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=[
            'order_id', 'platform', 'base_subtotal_dop', 'delivery_fee',
            'service_fee', 'discount', 'final_price', 'commission_pct',
            'commission_amount', 'restaurant_net', 'location', 'timestamp'
        ])
        writer.writerow(order_data)
    
    return order_id


def get_recent_orders(limit: int = 10) -> List[Dict[str, Any]]:
    """Get recent orders from CSV."""
    if not ORDERS_CSV.exists():
        return []
    
    try:
        df = pd.read_csv(ORDERS_CSV)
        df = df.tail(limit)
        return df.to_dict('records')
    except Exception:
        return []


def save_simulation_results(results: List[Dict[str, Any]]):
    """Save simulation results to CSV."""
    # Flatten results for CSV
    rows = []
    for r in results:
        row = {
            'week': r['week'],
            'share_uber': r['shares']['uber_eats'],
            'share_pedidosya': r['shares']['pedidosya'],
            'orders_uber': r['orders']['uber_eats'],
            'orders_pedidosya': r['orders']['pedidosya'],
            'avg_price_uber': r['prices']['uber_eats'],
            'avg_price_pedidosya': r['prices']['pedidosya'],
            'avg_eta_uber': r['etas']['uber_eats'],
            'avg_eta_pedidosya': r['etas']['pedidosya'],
            'profit_uber': r['profits']['uber_eats'],
            'profit_pedidosya': r['profits']['pedidosya'],
            'welfare_proxy': r['welfare_proxy'],
            'n_restaurants_uber': r['n_restaurants']['uber_eats'],
            'n_restaurants_pedidosya': r['n_restaurants']['pedidosya']
        }
        rows.append(row)
    
    df = pd.DataFrame(rows)
    df.to_csv(RESULTS_CSV, index=False)


def get_seed_params() -> Dict[str, Any]:
    """Get seed parameters from JSON file or return defaults."""
    if SEED_PARAMS_JSON.exists():
        try:
            with open(SEED_PARAMS_JSON, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception:
            pass
    
    # Default parameters
    return {
        "base_orders": 1000.0,
        "base_price": 500.0,
        "alpha_eta": 0.5,
        "beta_u": 0.3,
        "beta_r": 0.4,
        "lambda_choice": 1.0,
        "switching_cost_s": 0.2,
        "epsilon_price": 1.5,
        "eta0": 30.0,
        "phi_congestion": 0.1,
        "riders_uber": 200.0,
        "riders_pedidosya": 150.0,
        "commission_uber": 0.25,
        "commission_pedidosya": 0.20,
        "delivery_fee_uber": 50.0,
        "delivery_fee_pedidosya": 45.0,
        "service_fee_uber": 0.10,
        "service_fee_pedidosya": 0.08,
        "fixed_fee_uber": 0.0,
        "fixed_fee_pedidosya": 0.0,
        "rider_pay_uber": 40.0,
        "rider_pay_pedidosya": 35.0,
        "V": 10.0,
        "A": 1.0,
        "N_r": 1000.0
    }
