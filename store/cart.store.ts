import { AddCartRequestPayloadType, AddCartType } from "@/types/Model/Cart";
import { Modifier } from "@/types/Model/Cart/AddCartRequestPayloadType";
import CartDetailsType, { Cart } from "@/types/Model/Cart/CartDetailsType";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type CartStore = {
  cart: CartDetailsType;
  setCart: (cart: CartDetailsType) => void;
  addCart: (cart: any) => void;
  resetCart: () => void;
  cartPayload: AddCartRequestPayloadType;
  setUserId: (userId: number) => void;
  setItemCode: (itemCode: string) => void;
  setItemTitle: (itemTitle: string) => void;
  setQuantityPayload: (quantity: number) => void;
  updateCartItem: (cartId: number, updates: Partial<any>) => void;
  setBasePrice: (basePrice: number) => void;
  setModifiersPayload: (modifiers: Modifier[]) => void;
  removeModifierByGrpCodePayload: (modifier: Modifier) => void;
  removeModifierByCodePayload: (modifier: Modifier) => void;
  clearModifiersPayload: () => void;
  resetCartPayload: () => void;
  getTotalPrice: () => string;
  modifierGroupThatIsRequired: string[];
  setModifierGroupThatIsRequired: (values: string[]) => void;
  recalculateTotals: () => void;
};

const initialCart: CartDetailsType = {
  cart: [],
  cart_total_quantity: 0,
  unavailable_items: [],
  original_total: 0,
  discount_total: 0,
  total: 0,
  has_unavailable_items: false,
  has_discount: false,
  transaction_discount: {
    code: "",
    description: "",
  },
  has_item_discount: false,
  item_discount: {
    data: [
      {
        cart_id: 0,
        item_code: "",
        item_discount_code: "",
        item_discount_amount: "",
      },
    ],
  },
  item_discount_total: 0,
};

const DEFAULT_CART_ITEM_VALUES = {
  user_id: 0,
  item_code: "",
  item_title: "",
  quantity: 1,
  base_price: 0,
  modifiers: [],
  item_discount: "",
  item_discount_amount: "",
  transaction_discount: "",
  transaction_discount_amount: "",
};

const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      cart: initialCart,
      setCart: cart => set({ cart }),
      addCart: cart =>
        set({
          cart: {
            ...get().cart,
            cart: [cart, ...get().cart?.cart],
          },
        }),
      resetCart: () => set({ cart: initialCart }),
      cartPayload: DEFAULT_CART_ITEM_VALUES,
      setUserId: userId =>
        set(state => ({
          cartPayload: {
            ...state.cartPayload,
            user_id: userId,
          },
        })),
      setItemCode: itemCode =>
        set(state => ({
          cartPayload: {
            ...state.cartPayload,
            item_code: itemCode,
          },
        })),
      setItemTitle: itemTitle =>
        set(state => ({
          cartPayload: {
            ...state.cartPayload,
            item_title: itemTitle,
          },
        })),
      setBasePrice: basePrice =>
        set(state => ({
          cartPayload: {
            ...state.cartPayload,
            base_price: basePrice,
          },
        })),
      setQuantityPayload: quantity =>
        set(state => ({
          cartPayload: {
            ...state.cartPayload,
            quantity,
          },
        })),
      setModifiersPayload: modifiers =>
        set(state => ({
          cartPayload: {
            ...state.cartPayload,
            modifiers: [...state.cartPayload.modifiers, ...modifiers],
          },
        })),
      removeModifierByGrpCodePayload: modifier =>
        set(state => ({
          cartPayload: {
            ...state.cartPayload,
            modifiers: state.cartPayload.modifiers.filter(
              item => item.group_code !== modifier.group_code,
            ),
          },
        })),
      removeModifierByCodePayload: modifier =>
        set(state => ({
          cartPayload: {
            ...state.cartPayload,
            modifiers: state.cartPayload.modifiers.filter(
              item => item.code !== modifier.code,
            ),
          },
        })),
      clearModifiersPayload: () =>
        set(state => ({
          cartPayload: {
            ...state.cartPayload,
            modifiers: [],
          },
        })),
      resetCartPayload: () =>
        set(() => ({
          cartPayload: DEFAULT_CART_ITEM_VALUES,
        })),
      getTotalPrice: () => {
        const { base_price, quantity, modifiers } = get().cartPayload;

        let modifierPrice = modifiers.reduce(
          (total, modifier) => total + modifier.price,
          0,
        );

        return ((base_price + modifierPrice) * quantity || 0).toFixed(2);
      },
      modifierGroupThatIsRequired: [],
      setModifierGroupThatIsRequired: values =>
        set(() => ({
          modifierGroupThatIsRequired: values,
        })),
      updateCartItem: (cartId, updates) =>
        set(state => {
          const updatedCart = state.cart.cart.map(item =>
            item.id === cartId ? { ...item, ...updates } : item,
          );

          const totalQty = updatedCart.reduce(
            (sum, item) => sum + item.quantity,
            0,
          );

          return {
            cart: {
              ...state.cart,
              cart: updatedCart,
              cart_total_quantity: totalQty,
            },
          };
        }),
      recalculateTotals: () =>
        set(state => {
          const cartItems = state.cart.cart;

          let originalTotal = 0;

          const itemsWithCalculatedTotals = cartItems.map(item => {
            const itemBasePrice = Number(item.base_price) || 0;
            const itemModifiersTotal = (item.modifiers || []).reduce(
              (sum: number, mod: any) => sum + (Number(mod.price) || 0),
              0,
            );
            const itemUnitPrice = itemBasePrice + itemModifiersTotal;
            const itemTotal = itemUnitPrice * item.quantity;

            originalTotal += itemTotal;

            return {
              ...item,
              item_total: itemTotal,
            };
          });

          const discountTotal = Number(state.cart.discount_total) || 0;
          const itemDiscountTotal = Number(state.cart.item_discount_total) || 0;
          const transactionDiscountAmount =
            parseFloat(state.cart.transaction_discount?.description || "0") ||
            0;

          const totalDiscount =
            discountTotal + itemDiscountTotal + transactionDiscountAmount;
          const total = Math.max(0, originalTotal - totalDiscount);

          return {
            cart: {
              ...state.cart,
              cart: itemsWithCalculatedTotals,
              cart_total_quantity: cartItems.reduce(
                (sum, item) => sum + item.quantity,
                0,
              ),
              original_total: originalTotal,
              discount_total: totalDiscount,
              total: total,
            },
          };
        }),
    }),
    {
      name: "cart-storage",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

export default useCartStore;
