"""Economic model for two-sided delivery platform market."""
import numpy as np
from typing import Dict, List, Tuple, Any
import math


def sigmoid(x: float) -> float:
    """Sigmoid function for restaurant adoption."""
    return 1.0 / (1.0 + math.exp(-x))


def logit_share(utilities: Dict[str, float], lambda_choice: float) -> Dict[str, float]:
    """Calculate market shares using logit model."""
    exp_utils = {k: math.exp(lambda_choice * v) for k, v in utilities.items()}
    total = sum(exp_utils.values())
    return {k: v / total for k, v in exp_utils.items()}


def demand_adjustment(price: float, base_price: float, epsilon_price: float) -> float:
    """Price elasticity adjustment for demand."""
    if base_price <= 0:
        return 1.0
    return (price / base_price) ** (-epsilon_price)


def calculate_eta(
    orders: float,
    riders: float,
    eta0: float,
    phi_congestion: float
) -> float:
    """Calculate ETA with congestion effects."""
    if riders <= 0:
        return eta0 * 2.0  # Very high ETA if no riders
    utilization = orders / riders
    return eta0 + phi_congestion * utilization


def calculate_welfare_proxy(
    utilities: Dict[str, float],
    lambda_choice: float,
    shares: Dict[str, float]
) -> float:
    """Calculate consumer welfare proxy using log-sum formula."""
    # Log-sum of utilities (consumer surplus proxy)
    exp_utils = {k: math.exp(lambda_choice * v) for k, v in utilities.items()}
    total = sum(exp_utils.values())
    if total <= 0:
        return 0.0
    # Log-sum formula: (1/lambda) * ln(sum(exp(lambda * U)))
    log_sum = (1.0 / lambda_choice) * math.log(total)
    return log_sum


class DeliveryMarketModel:
    """Two-sided market model for delivery platforms."""
    
    def __init__(self, params: Dict[str, Any]):
        """Initialize model with parameters."""
        self.params = params
        self.platforms = ["uber_eats", "pedidosya"]
        
    def calculate_week(
        self,
        week: int,
        prev_shares: Dict[str, float] = None,
        prev_platform_choice: str = None
    ) -> Dict[str, Any]:
        """Calculate market equilibrium for one week."""
        if prev_shares is None:
            prev_shares = {"uber_eats": 0.5, "pedidosya": 0.5}
        
        # Extract parameters
        base_orders = self.params.get("base_orders", 1000.0)
        base_price = self.params.get("base_price", 500.0)
        alpha_eta = self.params.get("alpha_eta", 0.5)
        beta_u = self.params.get("beta_u", 0.3)
        beta_r = self.params.get("beta_r", 0.4)
        lambda_choice = self.params.get("lambda_choice", 1.0)
        switching_cost_s = self.params.get("switching_cost_s", 0.2)
        epsilon_price = self.params.get("epsilon_price", 1.5)
        eta0 = self.params.get("eta0", 30.0)
        phi_congestion = self.params.get("phi_congestion", 0.1)
        
        # Platform-specific parameters
        riders = {
            "uber_eats": self.params.get("riders_uber", 200.0),
            "pedidosya": self.params.get("riders_pedidosya", 150.0)
        }
        commission_pct = {
            "uber_eats": self.params.get("commission_uber", 0.25),
            "pedidosya": self.params.get("commission_pedidosya", 0.20)
        }
        delivery_fee_base = {
            "uber_eats": self.params.get("delivery_fee_uber", 50.0),
            "pedidosya": self.params.get("delivery_fee_pedidosya", 45.0)
        }
        service_fee_pct = {
            "uber_eats": self.params.get("service_fee_uber", 0.10),
            "pedidosya": self.params.get("service_fee_pedidosya", 0.08)
        }
        fixed_fee = {
            "uber_eats": self.params.get("fixed_fee_uber", 0.0),
            "pedidosya": self.params.get("fixed_fee_pedidosya", 0.0)
        }
        rider_pay = {
            "uber_eats": self.params.get("rider_pay_uber", 40.0),
            "pedidosya": self.params.get("rider_pay_pedidosya", 35.0)
        }
        
        # Strategy adjustments (if any)
        discount = {
            "uber_eats": self.params.get("discount_uber", 0.0),
            "pedidosya": self.params.get("discount_pedidosya", 0.0)
        }
        
        # Initial guess for shares (use previous if available)
        shares = prev_shares.copy()
        n_restaurants = {}
        orders = {}
        prices = {}
        etas = {}
        
        # Iterate to find equilibrium (simple fixed-point iteration)
        for iteration in range(20):  # Max 20 iterations
            # Calculate restaurant adoption
            for platform in self.platforms:
                # Restaurant utility
                n_users = shares[platform] * base_orders  # Approximate users
                U_rest = (
                    self.params.get("A", 1.0) +
                    beta_r * n_users -
                    commission_pct[platform]
                )
                n_restaurants[platform] = (
                    self.params.get("N_r", 1000.0) *
                    sigmoid(U_rest)
                )
            
            # Calculate user utilities and shares
            utilities = {}
            for platform in self.platforms:
                # Price calculation
                price = (
                    base_price +
                    delivery_fee_base[platform] +
                    service_fee_pct[platform] * base_price -
                    discount[platform]
                )
                prices[platform] = price
                
                # ETA calculation (needs orders, so use previous iteration)
                if iteration == 0:
                    orders_guess = shares[platform] * base_orders
                else:
                    orders_guess = orders[platform]
                
                eta = calculate_eta(
                    orders_guess,
                    riders[platform],
                    eta0,
                    phi_congestion
                )
                etas[platform] = eta
                
                # User utility
                switching_cost = (
                    switching_cost_s if (
                        prev_platform_choice and
                        prev_platform_choice != platform
                    ) else 0.0
                )
                
                U_user = (
                    self.params.get("V", 10.0) -
                    price -
                    alpha_eta * eta +
                    beta_u * n_restaurants[platform] -
                    switching_cost
                )
                utilities[platform] = U_user
            
            # Calculate new shares
            new_shares = logit_share(utilities, lambda_choice)
            
            # Check convergence
            max_diff = max(
                abs(new_shares[p] - shares[p])
                for p in self.platforms
            )
            if max_diff < 0.001:
                shares = new_shares
                break
            
            shares = new_shares
        
        # Calculate final orders with price elasticity
        for platform in self.platforms:
            demand_adj = demand_adjustment(
                prices[platform],
                base_price,
                epsilon_price
            )
            orders[platform] = base_orders * shares[platform] * demand_adj
        
        # Recalculate ETA with final orders
        for platform in self.platforms:
            etas[platform] = calculate_eta(
                orders[platform],
                riders[platform],
                eta0,
                phi_congestion
            )
        
        # Calculate profits
        profits = {}
        for platform in self.platforms:
            revenue = (
                service_fee_pct[platform] * base_price * orders[platform] +
                delivery_fee_base[platform] * orders[platform] +
                commission_pct[platform] * base_price * orders[platform] +
                fixed_fee[platform] * n_restaurants[platform]
            )
            costs = (
                discount[platform] * orders[platform] +  # Subsidies
                rider_pay[platform] * orders[platform]  # Rider costs
            )
            profits[platform] = revenue - costs
        
        # Calculate welfare proxy
        welfare = calculate_welfare_proxy(utilities, lambda_choice, shares)
        
        return {
            "week": week,
            "shares": shares,
            "orders": orders,
            "prices": prices,
            "etas": etas,
            "profits": profits,
            "n_restaurants": n_restaurants,
            "welfare_proxy": welfare
        }
    
    def simulate(
        self,
        weeks: int,
        strategy: str = "balanced"
    ) -> List[Dict[str, Any]]:
        """Simulate market over multiple weeks."""
        # Apply strategy
        if strategy == "high_coupons":
            self.params["discount_uber"] = 20.0
            self.params["discount_pedidosya"] = 15.0
        elif strategy == "high_commission":
            self.params["commission_uber"] = min(0.30, self.params.get("commission_uber", 0.25) + 0.05)
            self.params["commission_pedidosya"] = min(0.25, self.params.get("commission_pedidosya", 0.20) + 0.05)
            self.params["discount_uber"] = 0.0
            self.params["discount_pedidosya"] = 0.0
        else:  # balanced
            self.params["discount_uber"] = 5.0
            self.params["discount_pedidosya"] = 5.0
        
        results = []
        prev_shares = {"uber_eats": 0.5, "pedidosya": 0.5}
        prev_platform = None
        
        for week in range(1, weeks + 1):
            result = self.calculate_week(week, prev_shares, prev_platform)
            results.append(result)
            prev_shares = result["shares"]
            # Simple platform choice (user picks platform with higher share)
            prev_platform = max(result["shares"], key=result["shares"].get)
        
        return results
