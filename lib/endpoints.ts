const OTP = {
  generateWhatsapp: "/api/whatsapp/generate/otp",
  generateSMS: "/api/pinpoint/generate/otp",
  validate: "/api/whatsapp/validate/otp",
};

const PRODUCT = {
  details: (id: string) => `/api/zeoniq/app/product/${id}`,
};

const CART = {
  details: "/api/zeoniq/app/cart",
  add: "/api/zeoniq/app/cart/add",
  updateQuantity: (cartId: number) => `/api/zeoniq/app/cart/${cartId}/quantity`,
  removeItem: (cartId: number) => `/api/zeoniq/app/cart/${cartId}`,
  remove: "/api/zeoniq/app/cart",
  updateModifier: (cartId: number) =>
    `/api/zeoniq/app/cart/${cartId}/modifiers`,
};

const RAZORPAY = {
  order: "/api/razorpay/orders",
  payments_verify: "/api/razorpay/payments/verify",
  free_order: "/api/razorpay/free-order",
  checkPaymentStatus: "/api/curlec/payments/status",
};

const REWARDS = {
  points: (phoneNumber: string) => `/api/avocado/reward/points/${phoneNumber}`,
  getAll: (customerId: number) =>
    `/api/avocado/obtain/redeem/items/${customerId}`,
  getOneItem: (customerId: number, redeem_id: string) =>
    `/api/avocado/obtain/single/redeem/item/${customerId}?id=${redeem_id}`,
  redeem: "/api/avocado/redeem/item",
  checkWelcomeVoucher: (customerId: number) =>
    `/api/avocado/check/customer/welcome/voucher/${customerId}`,
};

const CUSTOMER = {
  updateCustomerLocation: "/api/zeoniq/app/update-customer-location",
  profile: "/api/zeoniq/app/customer",
};

const OUTLET = {
  getOutlets: "/api/zeoniq/app/outlets",
  getStates: "/api/zeoniq/app/states",
  getOutletsByState: (state: string) => `/api/zeoniq/app/outlet/${state}`,
};

const MENUS = {
  getMenus: (outletCode: string) => `/api/zeoniq/app/menu/${outletCode}`,
  getNearLocationMenus: "/api/zeoniq/app/nearest-location",
};

const ORDER = {
  reOrderAgain: "/api/zeoniq/app/reorder-again",
  history: "/api/zeoniq/app/order-history",
  details: "/api/zeoniq/app/order-details",
};

const VOUCHER = {
  getVouchers: (customerId: number) =>
    `/api/avocado/obtain/vouchers/list/${customerId}`,
  activate: "/api/avocado/activate/voucher",
  itemVoucherLists: (customerId: number, method: "I" | "T" = "I") =>
    `/api/zeoniq/app/discounts?user_id=${customerId}&method=${method}`,
  redeemItemVoucher: "/api/zeoniq/app/discount/itemized-redeem",
  removeItemVoucher: "/api/zeoniq/app/discount/remove-itemized",
};

const PROMO_CODE = {
  redeem: "/api/zeoniq/app/discount/redeem",
  remove: "/api/zeoniq/app/discount/remove",
};

const ENDPOINTS = {
  OTP,
  PRODUCT,
  CART,
  carousel: "/api/bannerimages",
  RAZORPAY,
  REWARDS,
  CUSTOMER,
  OUTLET,
  orderAgain: "/api/zeoniq/app/order-again",
  MENUS,
  ORDER,
  VOUCHER,
  PROMO_CODE,
  refreshToken: "/api/refresh-token",
};

export default ENDPOINTS;

export {
  OTP,
  PRODUCT,
  CART,
  RAZORPAY,
  REWARDS,
  CUSTOMER,
  OUTLET,
  MENUS,
  ORDER,
  VOUCHER,
  PROMO_CODE,
};
