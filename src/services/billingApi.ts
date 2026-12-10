import { handleApiResponse } from "@/services/authApi";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export type BillingCurrency = "INR" | "USD";

export interface BillingCheckoutResponse {
  checkout_url: string;
  session_id: string;
  order_id: string;
}

export interface BillingStatusResponse {
  plan: "free" | "pro";
  subscription_status?: string | null;
  active_subscription_id?: string | null;
  current_period_end?: number | null;
  cancel_at_period_end: boolean;
}

export interface OrderStatusResponse extends BillingStatusResponse {
  order_id: string;
  status: "pending" | "completed" | "abandoned" | "refunded" | string;
  currency: string;
  amount: number;
  failure_reason?: string | null;
}

export async function startBillingCheckout(
  currency: BillingCurrency,
  token: string,
): Promise<BillingCheckoutResponse> {
  const response = await fetch(`${API_BASE_URL}/api/billing/checkout`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ currency }),
  });

  return handleApiResponse<BillingCheckoutResponse>(
    response,
    `Checkout failed with status: ${response.status}`,
  );
}

export async function getBillingStatus(
  token: string,
): Promise<BillingStatusResponse> {
  const response = await fetch(`${API_BASE_URL}/api/billing/status`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  return handleApiResponse<BillingStatusResponse>(
    response,
    `Failed to fetch billing status: ${response.status}`,
  );
}

export async function getOrderStatus(
  orderId: string,
  token: string,
): Promise<OrderStatusResponse> {
  const response = await fetch(
    `${API_BASE_URL}/api/billing/orders/${encodeURIComponent(orderId)}/status`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );

  return handleApiResponse<OrderStatusResponse>(
    response,
    `Failed to fetch order status: ${response.status}`,
  );
}
