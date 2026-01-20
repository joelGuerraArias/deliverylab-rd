"""Pydantic schemas for API requests and responses."""
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field
from datetime import datetime


class OrderRequest(BaseModel):
    """Request schema for creating an order."""
    platform: str = Field(..., description="Platform: 'uber_eats' or 'pedidosya'")
    base_subtotal_dop: float = Field(..., gt=0, description="Base subtotal in DOP")
    location: str = Field(default="centro", description="Location: 'centro' or 'periferica'")


class OrderResponse(BaseModel):
    """Response schema for order creation."""
    order_id: str
    platform: str
    base_subtotal_dop: float
    delivery_fee: float
    service_fee: float
    discount: float
    final_price: float
    commission_pct: float
    commission_amount: float
    restaurant_net: float
    timestamp: datetime


class SimulateRequest(BaseModel):
    """Request schema for market simulation."""
    weeks: int = Field(default=52, ge=1, le=104, description="Number of weeks to simulate")
    base_orders: float = Field(default=1000.0, gt=0)
    base_price: float = Field(default=500.0, gt=0)
    alpha_eta: float = Field(default=0.5, ge=0)
    beta_u: float = Field(default=0.3, ge=0)
    beta_r: float = Field(default=0.4, ge=0)
    lambda_choice: float = Field(default=1.0, gt=0)
    switching_cost_s: float = Field(default=0.2, ge=0)
    epsilon_price: float = Field(default=1.5, gt=0)
    eta0: float = Field(default=30.0, gt=0)
    phi_congestion: float = Field(default=0.1, ge=0)
    riders_uber: float = Field(default=200.0, gt=0)
    riders_pedidosya: float = Field(default=150.0, gt=0)
    commission_uber: float = Field(default=0.25, ge=0, le=1)
    commission_pedidosya: float = Field(default=0.20, ge=0, le=1)
    delivery_fee_uber: float = Field(default=50.0, ge=0)
    delivery_fee_pedidosya: float = Field(default=45.0, ge=0)
    service_fee_uber: float = Field(default=0.10, ge=0, le=1)
    service_fee_pedidosya: float = Field(default=0.08, ge=0, le=1)
    fixed_fee_uber: float = Field(default=0.0, ge=0)
    fixed_fee_pedidosya: float = Field(default=0.0, ge=0)
    rider_pay_uber: float = Field(default=40.0, ge=0)
    rider_pay_pedidosya: float = Field(default=35.0, ge=0)


class PolicyRequest(BaseModel):
    """Request schema for policy scenario simulation."""
    scenario: str = Field(..., description="Policy scenario name")
    baseline_params: Dict[str, Any] = Field(..., description="Baseline parameters")
    weeks: int = Field(default=52, ge=1, le=104)


class WeeklyResult(BaseModel):
    """Schema for weekly simulation results."""
    week: int
    share_uber: float
    share_pedidosya: float
    orders_uber: float
    orders_pedidosya: float
    avg_price_uber: float
    avg_price_pedidosya: float
    avg_eta_uber: float
    avg_eta_pedidosya: float
    profit_uber: float
    profit_pedidosya: float
    welfare_proxy: float
    n_restaurants_uber: float
    n_restaurants_pedidosya: float


class SimulateResponse(BaseModel):
    """Response schema for simulation."""
    results: List[WeeklyResult]
    summary: Dict[str, Any]


class PolicyResponse(BaseModel):
    """Response schema for policy simulation."""
    baseline: SimulateResponse
    scenario: SimulateResponse
    delta: Dict[str, Any]


class HealthResponse(BaseModel):
    """Health check response."""
    status: str
    timestamp: datetime
