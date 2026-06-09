type Reward = {
  id: string;
  value: string;
  redeemPoint: number;
  type: string;
  description: string;
  sku: Sku[];
  item_is_used: number;
  image_url: string;
  campaign_description: string;
  expired_date: string;
};

export type Sku = {
  itemSku: string;
};

export default Reward;
