type VoucherType = {
  campaignId: string;
  campaignType: string;
  name: string;
  description: string;
  expireDate: null;
  vouchers: number;
  itemPrice: number;
  activated: boolean;
  discount_code: string;
};

export default VoucherType;
