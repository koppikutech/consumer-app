type OrderType = {
  id: number;
  user_id: number;
  order_ref_id: string;
  zeoniq_ref_id: string;
  razorpay_ref_id: string;
  loc_code: string;
  loc_name: string;
  loc_address: string;
  order_type_code: string;
  status_flag: string;
  order_time: Date;
  req_time: Date;
  remarks: string;
  customer_name: string;
  customer_mobile: string;
  customer_email: string;
  customer_address1: string;
  customer_address2: string;
  customer_city: string;
  customer_postal: string;
  subtotal: string;
  delivery_amount: string;
  adjustment_amount: string;
  discount_amount: string;
  tax_amount: string;
  total_amount: string;
  advcdo_earned_points: number;
  zeoniq_response: ZeoniqResponse;
  created_at: Date;
  updated_at: Date;
  deleted_at: null;
  items: Item[];
};

export type Item = {
  id: number;
  order_id: number;
  item_code: string;
  line_desc: string;
  quantity: number;
  unit_price: string;
  net_amount: string;
  discount_amount: string;
  tax_amount: string;
  charge_amount: string;
  modifiers: Modifier[];
  created_at: Date;
  updated_at: Date;
  deleted_at: null;
};

export type Modifier = {
  id: number;
  price: string;
  cart_id: number;
  created_at: Date;
  deleted_at: null;
  updated_at: Date;
  modifier_code: string;
  modifier_title: string;
  modifier_group_code: string;
  modifier_group_title: string;
};

export type ZeoniqResponse = {
  POSId: string;
  OrderNo: string;
};

export default OrderType;
