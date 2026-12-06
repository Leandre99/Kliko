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
  order_items?: OrderItem[];
}

export interface CartLine {
  slug: string;
  name: string;
  price: number;
  color: string;
  qty: number;
}
