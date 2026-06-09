type UpdateCartQuantityType = {
  message: string;
  cart: Cart;
};

export type Cart = {
  user_id: number;
  item_code: string;
  item_title: string;
  quantity: number;
  base_price: number;
  total_price: number;
  modifier_hash: string;
  updated_at: Date;
  created_at: Date;
  id: number;
  modifiers: Modifier[];
};

export type Modifier = {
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
  sub_modifiers: any[];
};

export default UpdateCartQuantityType;
