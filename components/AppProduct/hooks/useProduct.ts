import useCart from "@/hooks/useCart";
import useCartStore from "@/store/cart.store";
import { Modifier, ModifierGroup } from "@/types/Model/ProductType";
import { router, useGlobalSearchParams, useSegments } from "expo-router";
import { Alert } from "react-native";

const useProduct = () => {
  const {
    setModifiersPayload,
    cartPayload,
    removeModifierByCodePayload,
    removeModifierByGrpCodePayload,
    setQuantityPayload,
    cart,
  } = useCartStore();
  const { removeItem } = useCart();
  const { Id } = useGlobalSearchParams();
  const segments: string[] = useSegments();

  const onPressModifierGrps = (
    modifierGrps: ModifierGroup,
    selectedModifier: Modifier
  ) => {
    const { status, title, max_selection, min_selection, code } = modifierGrps;
    const {
      status: selectedStatus,
      title: selectedTitle,
      price_adjustment,
      code: selectedCode,
    } = selectedModifier;

    if (status !== "A") return alert(`${title} is unavailable.`);
    if (selectedStatus !== "A")
      return alert(`${selectedTitle} is unavailable.`);

    const modifierGroupLength =
      cartPayload?.modifiers.filter(item => item.group_code === code).length ||
      0;
    const modifierSelected = cartPayload?.modifiers.find(
      item => item.code === selectedCode
    );

    const newModifier = {
      group_code: code,
      group_title: title,
      code: selectedCode,
      title: selectedTitle,
      price: Number(price_adjustment),
    };

    //if selectedModifier is already in the cart, remove it
    if (modifierSelected) {
      removeModifierByCodePayload(modifierSelected);
      return;
    }

    if ((max_selection > 0 && max_selection === 1) || max_selection === 0) {
      if (modifierGroupLength === 0) {
        setModifiersPayload([newModifier]);
      } else {
        removeModifierByGrpCodePayload(newModifier);
        setModifiersPayload([newModifier]);
      }
    } else if (max_selection > 1) {
      if (modifierGroupLength === 0 && modifierGroupLength < min_selection) {
        setModifiersPayload([newModifier]);
      } else {
        if (modifierSelected) {
          setModifiersPayload(
            cartPayload?.modifiers.filter(item => item.code !== selectedCode)
          );
        } else {
          if (modifierGroupLength >= max_selection) {
            return alert(`You can only select ${max_selection} ${title}`);
          }
          setModifiersPayload([...cartPayload?.modifiers, newModifier]);
        }
      }
    }
  };

  const onChangeQuantity = (
    type: "add" | "deduct",
    mode: "create" | "edit" = "create"
  ) => {
    const item = cart?.cart?.find(item => item.id === parseInt(Id as string));

    if (
      (segments.includes("(product-with-rewards)") ||
        item?.item_type === "redeem") &&
      type === "add"
    ) {
      return alert("This item is not allowed to add quantity");
    }
    if (mode === "create") {
      if (type === "add") {
        setQuantityPayload(cartPayload.quantity + 1);
      } else {
        if (cartPayload.quantity === 1) return alert("Minimum quantity is 1");
        setQuantityPayload(cartPayload.quantity - 1);
      }
    } else {
      if (type === "add") {
        setQuantityPayload(cartPayload.quantity + 1);
      } else {
        if (cartPayload.quantity <= 1) {
          Alert.alert("Remove this item?", "", [
            { text: "No", style: "cancel" },
            {
              text: "Yes",
              onPress: () => {
                if (!Boolean(Id))
                  return alert("Something went wrong. Please try again.");

                const controller = new AbortController();
                const { signal } = controller;

                removeItem(signal, parseInt(Id as string));

                router.back();

                return () => {
                  controller.abort();
                };
              },
            },
          ]);
          return;
        }
        setQuantityPayload(cartPayload.quantity - 1);
      }
    }
  };

  return {
    onPressModifierGrps,
    onChangeQuantity,
  };
};
export default useProduct;
