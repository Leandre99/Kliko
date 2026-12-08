export type DeliveryMode = "auto" | "manual";
export type PaymentMethod = "momo" | "fedapay" | "stripe" | "whatsapp";
export type OrderStatus = "pending" | "paid" | "delivered" | "cancelled";

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  tagline: string | null;
  description: string | null;
  price: number;
  compare_price: number | null;
  duration_label: string | null;
  includes: string[] | null;
  delivery_mode: DeliveryMode;
  color: string;
  badge: string | null;
  featured: boolean;
  active: boolean;
  sort: number;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  name: string;
  unit_price: number;
  quantity: number;
  delivery_mode: DeliveryMode;
  delivered: boolean;
  delivery_content: string | null;
}

export interface Order {
  id: string;
  ref: string;
  access_token: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  payment_method: PaymentMethod;
  payment_ref: string | null;
  status: OrderStatus;
  total: number;
  note: string | null;
  created_at: string;
  paid_at: string | null;
  delivered_at: string | null;
  installments: number;
  second_due: number;
  second_due_at: string | null;
  second_paid_at: string | null;
  order_items?: OrderItem[];
}

export interface PackService {
  id: string;
  name: string;
  detail: string | null;
  color: string;
  active: boolean;
  sort: number;
}

export interface PackDuration {
  id: string;
  months: number;
  label: string;
  price: number;
  compare_price: number | null;
  allow_two_installments: boolean;
  badge: string | null;
  active: boolean;
  sort: number;
}

export interface PackChoice {
  durationId: string;
  serviceIds: string[];
  installments: 1 | 2;
}

export interface CartLine {
  slug: string;
  name: string;
  price: number;
  color: string;
  qty: number;
  /** présent pour un pack composé : le serveur recalcule tout à partir de ces choix */
  pack?: PackChoice;
}
