type CheckPaymentStatusResponse = {
  data: Data;
  message?: string;
};
export type Data = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  result: Result;
  checkout_processed: boolean;
  razorpay_signature: string;
};

export type Result = {
  status: number;
  has_payment: boolean;
  is_fallback: boolean;
  order_id: string;
  payment_id: string;
  payment_data: PaymentData;
};

export type PaymentData = {
  id: string;
  amount: string;
  currency: string;
  status: "failed" | "captured";
  method: string;
  notes: Notes;
  created_at: number;
};

export type Notes = {
  total: number;
  quantity: number;
  cart_items: number;
  product_codes: string;
  product_title: string;
  payment_method: string;
  transaction_id: number;
};

export default CheckPaymentStatusResponse;
