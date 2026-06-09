type RemoveDiscountResponseType = {
  status: string;
  message: string;
  data: Data;
};

export type Data = {
  removed_voucher_code: string;
  total_discount_removed: number;
  updated_items: UpdatedItem[];
  redemptions_removed: number;
};

export type UpdatedItem = {
  cart_id: number;
  item_title: string;
  previous_discount_amount: string;
  previous_discounted_price: string;
  restored_price: string;
};

export default RemoveDiscountResponseType;
