import { Cart } from "@/types/Model/Cart/CartDetailsType";
import { AddCartRequestPayloadType } from "@/types/Model/Cart";

function generateFirebaseItem(
  cartParams?: AddCartRequestPayloadType | Cart // optional if you want to include transaction_discount
) {
  const basePrice = Number(cartParams?.base_price) || 0;
  const modifierTotal =
    cartParams?.modifiers?.reduce(
      (sum, mod) => sum + (Number(mod?.price) || 0),
      0
    ) || 0;
  const totalPrice = basePrice + modifierTotal;

  return {
    item_id: cartParams?.item_code || "",
    item_name: cartParams?.item_title || "",
    quantity: cartParams?.quantity || 1,
    price: totalPrice,
    discount: cartParams?.item_discount
      ? parseFloat(cartParams?.item_discount)
      : 0,
    // ✅ Custom fields (remove if you want strict Firebase schema)
    itemDiscount: cartParams?.item_discount ?? "",
    modifierTotal,
    basePrice,
    modifiers: JSON.stringify(cartParams?.modifiers),
    cart: JSON.stringify(cartParams),
  };
}

export default generateFirebaseItem;
