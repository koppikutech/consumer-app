type RedeemCodeResponseType = {
  status: string;
  message: string;
  data: Data;
};

export type Data = {
  discount_code: string;
  discount_desc: string;
  discount_method: string;
  discount_type: string;
  discount_value: string;
  total_discount: number;
  discount_summary: DiscountSummary;
  application_method: string;
  affected_items: AffectedItem[];
  eligibility_rules: EligibilityRules;
  updated_cart: UpdatedCart;
};

export type AffectedItem = {
  cart_id: number;
  item_code: string;
  item_title: string;
  original_price: string;
  discount_amount: number;
  final_price: number;
  discount_applied: boolean;
  discount_type: string;
  is_free: boolean;
  is_partial: boolean;
  quantity: number;
};

export type DiscountSummary = {
  original_total: number;
  discount_amount: number;
  final_total: number;
  discount_method: string;
  discount_description: string;
};

export type EligibilityRules = {
  has_product_rules: boolean;
  eligible_items: EligibleItem[];
  ineligible_items: IneligibleItem[];
};

export type EligibleItem = {
  cart_id: number;
  item_code: string;
  item_title: string;
  quantity: number;
  base_price: string;
  total_price: string;
  discount_amount: number;
  modifiers: EligibleItemModifier[];
};

export type EligibleItemModifier = {
  id: number;
  cart_id: number;
  modifier_group_code: string;
  modifier_group_title: string;
  modifier_code: string;
  modifier_title: string;
  price: string;
  created_at: Date;
  updated_at: Date;
  deleted_at: null;
};

export type IneligibleItem = {
  cart_id: number;
  item_code: string;
  item_title: string;
  modifiers: any[];
  reason: string;
};

export type UpdatedCart = {
  cart: Cart[];
  unavailable_items: any[];
  original_total: number;
  discount_total: number;
  total: number;
  has_unavailable_items: boolean;
  has_discount: boolean;
  discount_messages: any[];
  max_discount_applied: boolean;
  max_discount_amount: null;
};

export type Cart = {
  id: number;
  user_id: number;
  item_code: string;
  item_title: string;
  quantity: number;
  thumbnail: Thumbnail;
  base_price: string;
  original_total_price: string;
  total_price: string;
  modifier_hash: string;
  is_available: boolean;
  discount: Discount | null;
  modifiers: CartModifier[];
  product: Product;
};

export type Discount = {
  discount_code: string;
  discount_type: string;
  discount_amount: string;
  discounted_price: string;
  max_discount_applied: boolean;
  original_discount: null;
};

export type CartModifier = {
  id: number;
  cart_id: number;
  modifier_group_code: string;
  modifier_group_title: string;
  modifier_code: string;
  modifier_title: string;
  price: string;
};

export type Product = {
  id: number;
  name: string;
  description: string;
  code: string;
  thumbnail: string;
  price: string;
  modifier_groups: ModifierGroup[];
};

export type ModifierGroup = {
  id: number;
  code: string;
  title: string;
  min_selection: number;
  max_selection: number;
  sequence_number: number;
  status: string;
  modifiers: ModifierGroupModifier[];
};

export type ModifierGroupModifier = {
  id: number;
  code: string;
  title: string;
  price_adjustment: string;
  min_selection: number;
  max_selection: number;
  sequence_number: number;
  status: string;
  thumbnail: string;
  sub_modifier_groups: any[];
};

export type Thumbnail = {
  id: number;
  product_item_id: number;
  image_url: string;
  created_at: Date;
  updated_at: Date;
  deleted_at: null;
};

export default RedeemCodeResponseType;
