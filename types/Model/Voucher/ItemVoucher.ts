import { Cart } from "../Cart/CartDetailsType";

export type ItemVoucherResponse = {
  uuid: string;
  product: Cart;
  vouchers: ItemVoucher[];
};

type ItemVoucher = {
  id: number;
  line_id: number;
  code: string;
  description: string;
  discount_type: string;
  codediscount_value: string;
  max_discount_amount: string;
  min_discount_amount: string;
  is_stackable: number;
  usage_limit: null;
  start_date: Date;
  end_date: Date;
  status: string;
  apply_order: string;
  source_flag: number;
  apply_method: string;
  disc_method: string;
  base_flag: string;
  member_flag: number;
  deleted_at: null;
  created_at: Date;
  updated_at: Date;
  applicable: boolean;
  count: number;
};

export type ItemVoucherPayload = {
  uuid: string;
  discount_code: string;
  cart_item_id: number;
  product_line_id: number;
  voucher_line_id: number;
  cart_item_code: string;
  disabledVouchers?: ItemVoucher[];
  get_cart_type: "apply" | "remove" | null;
  type: "apply" | "remove";
};

export type AppliedItemVoucherPayload = {
  uuid: string;
  discount_code: string;
  cart_item_id: number;
  cart_item_code: string;
  product_line_id?: number;
  voucher_line_id?: number;
  get_cart_type: "apply" | "remove" | null;
  disabledVouchers?: ItemVoucher[];
};

export type PlatformVoucherPayload = {
  discount_code: string;
  campaignId: string;
  type: "apply" | "remove";
};

export default ItemVoucher;
