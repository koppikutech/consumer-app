import CustomButton from "@/components/CustomButton";
import useColorPalette from "@/hooks/useColorPalette";
import { AntDesign } from "@expo/vector-icons";
import { createContext, useContext, useState } from "react";
import {
  Platform,
  Pressable,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import * as StoreReview from "expo-store-review";
import * as Linking from "expo-linking";
import useRequest from "@/hooks/useRequest";
import { useAuthStore } from "@/store/auth.store";

type RequestReviewContextType = {
  requestReviewModalOpen: () => void;
  requestReviewModalClose: () => void;
};

const RequestReviewContext = createContext<RequestReviewContextType | null>(
  null
);

const STARS = [1, 2, 3, 4, 5];
const RATING_LABELS = ["Terrible!", "Bad!", "Average!", "Good!", "Excellent!"];
const APPLE_ID = 6742596914;
//! Android: com.thelaminar.koppiku_stg or iOS: com.thelaminar.koppiku-stg
const PACKAGE_NAME = "com.thelaminar.koppiku";
const WHATSAPP_NUMBER = 60106622448;

export const RequestReviewProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const request = useRequest();
  const { customerId } = useAuthStore();
  const color = useColorPalette();
  const { height, width } = useWindowDimensions();

  const [isRequestReviewModalOpen, setIsRequestReviewModalOpen] =
    useState(false);
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [reviewText, setReviewText] = useState<string>("");

  const requestReviewModalOpen = async () => {
    //check if the user has rated the app
    const response = await request.get<0 | 1>(
      `/api/zeoniq/app/customer/get-vote?user_id=${customerId}`
    );

    if (!response?.success) return;

    //if not then the request review custom modal will show
    setIsRequestReviewModalOpen(!Boolean(response?.data));
  };

  const requestReviewModalClose = () => {
    setIsRequestReviewModalOpen(false);
    setSelectedRating(null);
  };

  const onSelectRating = async (rating: number) => {
    if (rating === selectedRating) {
      setSelectedRating(null);
      return;
    }

    if (rating >= 4) {
      //asume user has already rated the app
      await request.post<0 | 1>(`/api/zeoniq/app/customer/set-vote`, {
        user_id: customerId,
      });

      // Open App Store / Play Store review prompt
      if (await StoreReview.isAvailableAsync()) {
        await StoreReview.requestReview();
      } else {
        // fallback: open app store page manually
        const appStoreUrl =
          Platform.OS === "ios"
            ? `https://apps.apple.com/app/apple-store/id${APPLE_ID}?action=write-review`
            : `market://details?id=${PACKAGE_NAME}&showAllReviews=true`;
        Linking.openURL(appStoreUrl);
      }
      setSelectedRating(rating);
      requestReviewModalClose();
    } else {
      setSelectedRating(rating);
    }
  };

  const onSubmitRating = async () => {
    console.log("Submit");

    // Send review via WhatsApp
    const message = encodeURIComponent(
      `Rating: ${selectedRating}\nReview: ${reviewText}`
    );
    const phoneNumber = WHATSAPP_NUMBER;
    Linking.openURL(`https://wa.me/${phoneNumber}?text=${message}`);
    requestReviewModalClose();
  };

  return (
    <RequestReviewContext.Provider
      value={{ requestReviewModalOpen, requestReviewModalClose }}>
      {children}
      {isRequestReviewModalOpen && (
        <View className="flex-1 absolute top-0 left-0 right-0 bottom-0 z-10">
          {/* Backdrop */}
          <Pressable className="flex-1 bg-black opacity-60" onPress={() => {}}>
            <View className="flex-1 bg-black opacity-60" />
          </Pressable>
          {/* Backdrop */}

          <View className="absolute top-0 left-0 right-0 bottom-0 justify-center items-center">
            <View
              className="border border-gray bg-white p-4 rounded-xl w-3/4"
              style={{
                width: width * 0.8,
              }}>
              <Text className="text-2xl font-bold text-center text-black font-jostRegular">
                Did you like the app?
              </Text>
              <Text className="text-base text-center text-gray-500 font-jostRegular">
                Let us know what you think!
              </Text>

              <View className="flex-row justify-center items-center mt-4">
                {STARS.map(star => (
                  <Pressable
                    key={star}
                    className="flex-row items-center mr-2"
                    onPress={() => onSelectRating(star)}>
                    <AntDesign
                      name={star <= selectedRating! ? "star" : "staro"}
                      size={40}
                      color={color.primary.DEFAULT}
                    />
                  </Pressable>
                ))}
              </View>

              {selectedRating && selectedRating > 0 && (
                <Text className="text-lg text-center text-primary font-jostRegular my-4">
                  {RATING_LABELS[selectedRating - 1]}
                </Text>
              )}

              {selectedRating && selectedRating <= 3 && (
                <TextInput
                  className={`border border-gray rounded-md p-2 text-black ${
                    selectedRating > 0 ? "" : "mt-4"
                  }`}
                  placeholder="Write your review here..."
                  multiline
                  numberOfLines={3}
                  onChangeText={text => setReviewText(text)}
                  style={{
                    height: height * 0.1,
                    textAlignVertical: "top",
                  }}
                />
              )}

              {selectedRating && selectedRating <= 3 && (
                <View className="flex flex-row mt-4">
                  <CustomButton
                    title="Cancel"
                    variant="text"
                    handlePress={requestReviewModalClose}
                    containerStyles="flex-1 mr-2 p-3 rounded-xl"
                    textStyles="text-base text-primary text-center font-jostMedium"
                  />

                  <CustomButton
                    title="Submit"
                    handlePress={onSubmitRating}
                    containerStyles="flex-1 rounded-xl p-3"
                    textStyles="text-base text-white text-center font-jostMedium"
                  />
                </View>
              )}
            </View>
          </View>
        </View>
      )}
    </RequestReviewContext.Provider>
  );
};

const useRequestReview = () => {
  const context = useContext(RequestReviewContext);
  if (!context) {
    throw new Error(
      "useRequestReview must be used within a RequestReviewProvider"
    );
  }
  return context;
};

export default useRequestReview;
