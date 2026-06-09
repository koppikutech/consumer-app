type AddCartRequestPayloadType = {
  user_id: number;
  item_code: string;
  item_title: string;
  transaction_discount: string;
  transaction_discount_amount: string;
  item_discount: string;
  item_discount_amount: string;
  quantity: number;
  base_price: number;
  modifiers: Modifier[];
};

export type Modifier = {
  group_code: string;
  group_title: string;
  code: string;
  title: string;
  price: number;
};

export default AddCartRequestPayloadType;
