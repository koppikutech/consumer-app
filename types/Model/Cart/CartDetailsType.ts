type CartDetailsType = {
  cart: Cart[];
  cart_total_quantity: number;
  unavailable_items: any[];
  original_total: number;
  discount_total: number;
  total: number;
  has_unavailable_items: boolean;
  has_discount: boolean;
  transaction_discount: TransactionDiscount;
  has_item_discount: boolean;
  item_discount: {
    data: ItemDiscount[];
  };
  item_discount_total: number;
};

export type Cart = {
  id: number;
  line_id: number;
  user_id: number;
  item_code: string;
  item_title: string;
  quantity: number;
  thumbnail: Thumbnail;
  base_price: string;
  original_total_price: string;
  total_price: string;
  modifier_hash: string;
  item_unavailable: number;
  transaction_discount: null;
  item_discount: null | string;
  item_type: string;
  modifiers: CartModifier[];
  product: Product;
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
  status: Status;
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
  status: Status;
  thumbnail: string;
  sub_modifier_groups: any[];
};

export enum Status {
  A = "A",
}

export type Thumbnail = {
  id: number;
  product_item_id: number;
  image_url: string;
  created_at: Date;
  updated_at: Date;
  deleted_at: null;
};

export type ItemDiscount = {
  cart_id: number;
  item_code: string;
  item_discount_code: string;
  item_discount_amount: string;
};

export type TransactionDiscount = {
  code: string;
  description: string;
};

export default CartDetailsType;
