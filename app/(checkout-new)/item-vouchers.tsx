import Icon from "@/components/Icon";
import useLoading from "@/context/LoadingContext";
import useColorPalette from "@/hooks/useColorPalette";
import useVoucher from "@/hooks/useVoucher";
import { Cart } from "@/types/Model/Cart/CartDetailsType";
import ItemVoucher from "@/types/Model/Voucher/ItemVoucher";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import moment from "moment";
import { useEffect } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  RefreshControl,
  Image,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

const ItemVouchersScreen = () => {
  const color = useColorPalette();
  const { bottom } = useSafeAreaInsets();
  const { isLoading } = useLoading();
  const {
    itemVouchers,
    getItemVouchers,
    onSelectItemVoucher,
    onItemVoucherProceed,
    appliedItemVouchers,
    isAvailableItemVoucher,
    voucherActions,
  } = useVoucher();

  // console.log(JSON.stringify(voucherActions, null, 2));
  // console.log(JSON.stringify(itemVouchers, null, 2));

  useEffect(() => {
    const controller = new AbortController();

    getItemVouchers(controller.signal);

    return () => {
      controller.abort();
    };
  }, []);

  /**
   * Counts how many times a specific discount code has been applied
   * across all item level vouchers.
   *
   * @param discountCode The discount code to count.
   * @param currentCount The current count of voucher.
   * @returns Number of vouchers that match the given discount code.
   */
  const getItemizedDiscountCount = (
    discountCode: string,
    currentCount: number = 0
  ) => {
    const selectedVoucherI = voucherActions?.filter(
      voucherI =>
        voucherI.discount_code === discountCode && voucherI.type === "apply"
    );
    const unselectedVoucherI = voucherActions?.filter(
      voucherI =>
        voucherI.discount_code === discountCode &&
        voucherI.get_cart_type === "remove"
    );

    return currentCount - selectedVoucherI.length + unselectedVoucherI.length;
  };

  /**
   * Checks if a specific cart item does not have any item level voucher applied.
   *
   * @param cartItemId The id of the cart item to check.
   * @returns True if the item has no vouchers applied, false otherwise.
   */
  const isItemNotApplied = (cartItemId: number) => {
    return !appliedItemVouchers.some(
      voucher => voucher.cart_item_id === cartItemId
    );
  };

  /**
   * Checks if a specific discount code is already applied to a specific cart item.
   *
   * @param discountCode The code to verify.
   * @param cartItemId The id of the cart item being checked.
   * @returns True if that discount code is applied to that cart item, false otherwise.
   */
  const isItemDiscountApplied = (discountCode: string, cartItemId: number) => {
    return appliedItemVouchers.some(
      voucher =>
        voucher.discount_code === discountCode &&
        voucher.cart_item_id === cartItemId
    );
  };

  /**
   * Determines if a voucher button should be disabled.
   *
   * @param voucher The voucher object.
   * @param product The product object the voucher applies to.
   * @returns True if the voucher should be disabled, false otherwise.
   */
  const isVoucherDisabled = (
    voucher: ItemVoucher,
    itemVoucherGroup: { uuid: string; product: Cart },
    currentVoucherLineId: number
  ) => {
    // Count how many times this discount code is currently applied
    const appliedCount = appliedItemVouchers.filter(
      v => v.discount_code === voucher.code
    ).length;

    // Check if discount count has reached zero (meaning no more allowed applications)
    const discountCountReached = voucher.count - appliedCount <= 0;

    // Check if current voucher is selected/applied
    const isCurrentlySelected = appliedItemVouchers.some(
      v => v.voucher_line_id === currentVoucherLineId
    );

    // Disable if voucher is not applicable or discount count reached (but exclude the currently selected voucher)
    const disableBecauseOfCount = discountCountReached && !isCurrentlySelected;

    // Disable if another voucher with same uuid or line_id is applied (excluding current)
    const appliedHasSameUuid = appliedItemVouchers.some(
      applied =>
        applied.uuid === itemVoucherGroup.uuid &&
        applied.voucher_line_id !== currentVoucherLineId
    );

    const appliedHasSameLineId = appliedItemVouchers.some(
      applied =>
        applied.voucher_line_id === voucher.line_id &&
        applied.voucher_line_id !== currentVoucherLineId
    );

    // Disable if conflicting voucher applied (excluding current)
    const disableBecauseOfConflict = appliedHasSameUuid || appliedHasSameLineId;

    // Base disable condition: not applicable voucher disables always
    const baseDisableCondition = !voucher.applicable;

    // Final disabled if any condition met except current selected stays enabled
    return (
      baseDisableCondition || disableBecauseOfCount || disableBecauseOfConflict
    );
  };

  // console.log(JSON.stringify(appliedItemVouchers, null, 2));

  return (
    <SafeAreaView
      className="flex-1 bg-primary-800"
      edges={["top", "bottom"]}
      style={{
        marginBottom: -bottom,
      }}>
      <StatusBar style="auto" />
      <View className="flex flex-row items-center justify-center px-container pt-4 pb-4 bg-primary-800">
        <Pressable
          className="flex flex-row items-center bg-primary-700 rounded-full p-2 absolute left-container top-3"
          onPress={() => {
            router.back();
          }}>
          <Icon name="ArrowLeft" size={20} color={color.primary.DEFAULT} />
        </Pressable>

        <View className="w-64  h-8 justify-center">
          <Text
            className="text-base text-primary font-jostMedium text-center"
            numberOfLines={1}
            ellipsizeMode="tail">
            Item Vouchers
          </Text>
        </View>
      </View>
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={async () => {
              const controller = new AbortController();
              await getItemVouchers(controller.signal);

              return () => {
                controller.abort();
              };
            }}
            tintColor={color.primary.DEFAULT}
            colors={[color.primary.DEFAULT]}
          />
        }
        contentContainerStyle={{
          flexGrow: 1,
        }}
        style={{
          backgroundColor: color.white.DEFAULT,
        }}
        overScrollMode="never"
        showsVerticalScrollIndicator={false}>
        {isAvailableItemVoucher ? (
          <View className="px-container py-4 flex-1">
            {itemVouchers
              .filter(itemVoucher => itemVoucher?.vouchers?.length > 0)
              .map((itemVoucher, itemVoucherIndex) => (
                <View
                  className="mb-4"
                  key={itemVoucher.product.id + itemVoucherIndex}>
                  <Text className="text-lg text-primary font-alfredinoSemirounded uppercase">
                    {itemVoucher.product.item_title}
                  </Text>

                  {itemVoucher.product.modifiers.length > 0 && (
                    <Text className="text-xs text-primary font-jostRegular mt-1 mb-4">
                      {itemVoucher.product.modifiers
                        .map(modifier => modifier.modifier_title)
                        .join(", ")}
                    </Text>
                  )}

                  {itemVoucher?.vouchers?.map((voucher, voucherIndex) => (
                    <Pressable
                      onPress={() => {
                        if (
                          appliedItemVouchers?.some(
                            item =>
                              item?.cart_item_code ===
                                itemVoucher?.product?.item_code &&
                              item?.cart_item_id === itemVoucher?.product?.id &&
                              item?.voucher_line_id === voucher?.line_id &&
                              item?.product_line_id ===
                                itemVoucher?.product?.line_id
                          )
                        ) {
                          onSelectItemVoucher({
                            uuid: itemVoucher.uuid,
                            discount_code: voucher?.code,
                            cart_item_id: itemVoucher?.product?.id,
                            product_line_id: itemVoucher?.product?.line_id,
                            voucher_line_id: voucher?.line_id,
                            cart_item_code: itemVoucher?.product?.item_code,
                            type: "remove",
                            get_cart_type: appliedItemVouchers?.some(
                              item =>
                                item?.cart_item_code ===
                                  itemVoucher?.product?.item_code &&
                                item?.cart_item_id ===
                                  itemVoucher?.product?.id &&
                                item?.voucher_line_id === voucher?.line_id &&
                                item?.product_line_id ===
                                  itemVoucher?.product?.line_id &&
                                item.get_cart_type === "apply"
                            )
                              ? "remove"
                              : null,
                          });
                        } else {
                          onSelectItemVoucher({
                            uuid: itemVoucher.uuid,
                            discount_code: voucher?.code,
                            cart_item_id: itemVoucher?.product?.id,
                            product_line_id: itemVoucher?.product?.line_id,
                            voucher_line_id: voucher?.line_id,
                            cart_item_code: itemVoucher?.product?.item_code,
                            type: "apply",
                            get_cart_type: null,
                          });
                        }
                      }}
                      disabled={isVoucherDisabled(
                        voucher,
                        itemVoucher,
                        voucher.line_id
                      )}
                      key={voucher.id + voucherIndex}>
                      <View
                        className={`bg-white border border-primary-200 rounded-xl p-4 mb-2 ${
                          isVoucherDisabled(
                            voucher,
                            itemVoucher,
                            voucher.line_id
                          )
                            ? "opacity-50"
                            : ""
                        }`}
                        style={{
                          shadowColor: "#000",
                          shadowOffset: {
                            width: 0,
                            height: 1,
                          },
                          shadowOpacity: 0.22,
                          shadowRadius: 2.22,
                          elevation: 3,
                        }}>
                        <View className="flex flex-row items-center justify-between">
                          {voucher?.applicable && (
                            <View className="absolute z-10 -top-6 -left-6 bg-[#B9D1A2] p-1 rounded-full w-6 h-6 flex justify-center items-center">
                              <Text className="text-xs text-white font-jostMedium">
                                {getItemizedDiscountCount(
                                  voucher?.code,
                                  voucher?.count
                                )}
                              </Text>
                            </View>
                          )}

                          <View className="flex flex-row items-center gap-2 flex-1">
                            <Image
                              source={require("@/assets/images/icons/item-voucher.png")}
                              className="w-12 h-12"
                              resizeMode="contain"
                            />

                            <View className="flex flex-col flex-1">
                              {/* <Text
                                className="text-xl text-primary font-alfredinoSemirounded uppercase"
                                numberOfLines={1}
                                ellipsizeMode="tail">
                                {getItemizedDiscountCount(voucher?.code)}
                              </Text> */}
                              <Text
                                className="text-xl text-primary font-alfredinoSemirounded uppercase"
                                numberOfLines={1}
                                ellipsizeMode="tail">
                                {voucher?.description || voucher?.code}
                              </Text>
                              {Boolean(
                                Number(voucher?.min_discount_amount)
                              ) && (
                                <Text className="text-xs text-primary font-jostRegular">
                                  Min. Spend RM
                                  {voucher?.min_discount_amount}
                                </Text>
                              )}
                              {Boolean(
                                Number(voucher?.max_discount_amount)
                              ) && (
                                <Text className="text-xs text-primary font-jostRegular">
                                  Max. Discount RM
                                  {voucher?.max_discount_amount}
                                </Text>
                              )}
                              <Text className="text-xs text-primary font-jostRegular">
                                Valid until{" "}
                                {moment(voucher?.end_date).format(
                                  "MMM DD, YYYY"
                                )}
                              </Text>
                            </View>
                          </View>
                          {appliedItemVouchers?.some(
                            item =>
                              item?.cart_item_code ===
                                itemVoucher?.product?.item_code &&
                              item?.cart_item_id === itemVoucher?.product?.id &&
                              item?.voucher_line_id === voucher?.line_id &&
                              item?.product_line_id ===
                                itemVoucher?.product?.line_id
                          ) ? (
                            <View className="flex flex-row items-center justify-center">
                              <Ionicons
                                name="checkmark-circle"
                                size={24}
                                color={color.primary.DEFAULT}
                              />
                            </View>
                          ) : (
                            <View className="flex flex-row items-center justify-center">
                              <Ionicons
                                name="checkmark-circle-outline"
                                size={24}
                                color={color.primary.DEFAULT}
                              />
                            </View>
                          )}
                        </View>
                      </View>
                    </Pressable>
                  ))}
                </View>
              ))}
          </View>
        ) : (
          <View className="flex-1 items-center justify-center">
            <Text className="text-primary font-alfredinoSemirounded uppercase">
              No available item voucher/s
            </Text>
          </View>
        )}

        {isAvailableItemVoucher && (
          <View
            className="flex flex-col items-center justify-center bg-white rounded-t-3xl p-4"
            style={{
              shadowColor: "#000",
              shadowOffset: {
                width: 0,
                height: 1,
              },
              shadowOpacity: 0.22,
              shadowRadius: 2.22,
              elevation: 3,
              paddingBottom: bottom,
            }}>
            {Boolean(appliedItemVouchers.length) && (
              <Text className="text-sm text-primary font-jostMedium">
                {appliedItemVouchers.length} voucher/s selected
              </Text>
            )}
            <Pressable
              className="py-2 rounded-full flex flex-row items-center justify-center bg-primary w-full mt-4"
              onPress={onItemVoucherProceed}>
              <Text className="text-white text-base font-alfredinoSemirounded uppercase">
                PROCEED
              </Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default ItemVouchersScreen;
