type RewardRedeemResponseType = {
  status: number;
  message: string;
  description: string;
  data: Data;
  points_deducted: number;
  remaining_points: number;
  product_details: ProductDetails;
};

export type Data = {
  id: string;
  value: string;
  redeemPoint: number;
  type: string;
  description: string;
  sku: Sku[];
};

export type Sku = {
  itemSku: string;
};

export type ProductDetails = {
  id: number;
  name: string;
  description: string;
  code: string;
  thumbnail: string;
  price: string;
  modifier_groups: ModifierGroup[];
  item_type: string;
  redeem_id: string;
};

export type ModifierGroup = {
  id: number;
  code: string;
  title: string;
  min_selection: number;
  max_selection: number;
  sequence_number: number;
  status: "A" | "U";
  modifiers: Modifier[];
};

export type Modifier = {
  id: number;
  code: string;
  title: string;
  price_adjustment: string;
  min_selection: number;
  max_selection: number;
  sequence_number: number;
  status: "A" | "U";
  thumbnail: string;
  sub_modifier_groups: any[];
};

export default RewardRedeemResponseType;
