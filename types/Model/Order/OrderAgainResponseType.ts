type OrderAgainResponse = {
  order: Order;
  items: OrderAgainItem[];
  success_items?: {
    status: number;
    message: string;
  }[];
};

export type OrderAgainItem = {
  id: number;
  item_code: string;
  line_desc: string;
  quantity: number;
  unit_price: string;
  net_amount: string;
  discount_amount: string;
  tax_amount: string;
  charge_amount: string;
  item_discount: string;
  item_discount_code: string | null;
  modifiers: Modifier[];
  image_url: string;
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

export type Order = {
  id: number;
  order_ref_id: string;
  loc_code: string;
  loc_name: string;
  loc_address: string;
  order_type_code: string;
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
  total_amount: string;
  advcdo_earned_points: null;
  status_flag: string;
  created_at: Date;
};

export default OrderAgainResponse;
