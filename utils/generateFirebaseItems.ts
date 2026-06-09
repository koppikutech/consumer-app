import { CartDetailsType } from "@/types/Model/Cart";
import { Cart } from "@/types/Model/Cart/CartDetailsType";

function generateFirebaseItems(cartParams: CartDetailsType) {
  if (!cartParams?.cart || !Array.isArray(cartParams.cart)) {
    return [];
  }

  return cartParams?.cart?.map((cart: Cart) => {
    const basePrice = parseFloat(cart?.base_price) || 0;
    const modifierTotal = cart?.modifiers?.reduce(
      (sum, mod) => sum + (parseFloat(mod?.price) || 0),
      0
    );
    const totalPrice = basePrice + modifierTotal;

    return {
      item_list_id: cart?.id?.toString(),
      item_id: cart?.item_code,
      item_name: cart?.item_title,
      quantity: cart?.quantity,
      price: totalPrice,
      discount: cart?.item_discount ? parseFloat(cart?.item_discount) : 0,
      // ✅ Custom fields (remove if you want strict Firebase schema)
      transaction_discount_code: cartParams?.transaction_discount?.code,
      itemDiscount: cart?.item_discount ?? "",
      modifierTotal,
      basePrice,
      cartId: cart?.id,
      modifiers: JSON.stringify(cart?.modifiers),
      cart: JSON.stringify(cart),
    };
  });
}

export default generateFirebaseItems;
