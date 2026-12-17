import { apiFetch } from "@/lib/api";

export type PaymentMethod = "stripe" | "sslcommerz";

export interface AvailablePaymentMethods {
  stripe: boolean;
  sslcommerz: boolean;
}

export interface PaymentInitResponse {
  gatewayUrl: string;
  transactionId: string;
  amount: number;
}

export function resolveDefaultPaymentMethod(
  methods: AvailablePaymentMethods,
): PaymentMethod {
  if (methods.stripe) return "stripe";
  if (methods.sslcommerz) return "sslcommerz";
  return "stripe";
}

export function getPaymentMethodLabel(method: PaymentMethod): string {
  return method === "stripe" ? "Stripe" : "SSLCommerz";
}

export async function fetchPaymentMethods(): Promise<AvailablePaymentMethods> {
  try {
    return await apiFetch<AvailablePaymentMethods>("/payments/methods");
  } catch {
    return { stripe: true, sslcommerz: false };
  }
}

export async function initiateOrderPayment(
  orderId: string,
  preferredMethod?: PaymentMethod,
): Promise<{ method: PaymentMethod; session: PaymentInitResponse }> {
  let method = preferredMethod;
  if (!method) {
    const methods = await fetchPaymentMethods();
    method = resolveDefaultPaymentMethod(methods);
  }

  const endpoint =
    method === "stripe" ? "/payments/stripe/init" : "/payments/sslcommerz/init";

  const session = await apiFetch<PaymentInitResponse>(endpoint, {
    method: "POST",
    authRequired: true,
    body: JSON.stringify({ orderId }),
  });

  return { method, session };
}
