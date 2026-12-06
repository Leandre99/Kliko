import "server-only";

// API REST FedaPay : https://docs.fedapay.com
function base() {
  return process.env.FEDAPAY_ENV === "live" ? "https://api.fedapay.com/v1" : "https://sandbox-api.fedapay.com/v1";
}

async function call<T = any>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(base() + path, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.FEDAPAY_SECRET_KEY}`,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
    cache: "no-store",
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`FedaPay ${res.status}: ${JSON.stringify(json)}`);
  return json as T;
}

export function hasFedapay() {
  return Boolean(process.env.FEDAPAY_SECRET_KEY);
}

export async function createFedapayPayment(opts: {
  amount: number;
  description: string;
  callbackUrl: string;
  name: string;
  email: string;
  phone?: string;
  orderId: string;
}): Promise<{ id: string; url: string }> {
  const [firstname, ...rest] = opts.name.trim().split(/\s+/);
  const created = await call("/transactions", {
    method: "POST",
    body: JSON.stringify({
      description: opts.description,
      amount: opts.amount,
      currency: { iso: "XOF" },
      callback_url: opts.callbackUrl,
      custom_metadata: { order_id: opts.orderId },
      customer: {
        firstname: firstname || "Client",
        lastname: rest.join(" ") || "Kliko",
        email: opts.email,
        ...(opts.phone ? { phone_number: { number: opts.phone.replace(/\D/g, ""), country: "bj" } } : {}),
      },
    }),
  });
  const tx = created["v1/transaction"] ?? created.transaction ?? created;
  const token = await call(`/transactions/${tx.id}/token`, { method: "POST" });
  return { id: String(tx.id), url: token.url };
}

export async function getFedapayStatus(id: string): Promise<string | null> {
  try {
    const json = await call(`/transactions/${encodeURIComponent(id)}`);
    const tx = json["v1/transaction"] ?? json.transaction ?? json;
    return tx?.status ?? null; // "approved" quand c'est payé
  } catch {
    return null;
  }
}
