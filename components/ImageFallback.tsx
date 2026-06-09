import {
  View,
  Text,
  Image,
  ImageSourcePropType,
  ImageStyle,
  StyleProp,
  ViewStyle,
  ActivityIndicator,
  ImageResizeMode,
  TextStyle,
} from "react-native";
import React, { useState } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";

type ImageFallbackProps = {
  source: ImageSourcePropType;
  imageStyle?: StyleProp<ImageStyle>;
  viewStyle?: StyleProp<ViewStyle>;
  resizeMode?: ImageResizeMode;
  imageErrorTextStyle?: StyleProp<TextStyle>;
};

const ImageFallback = ({
  source,
  imageStyle,
  viewStyle,
  resizeMode,
  imageErrorTextStyle,
}: ImageFallbackProps) => {
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading"
  );

  return (
    <View
      style={[
        {
          width: "100%",
          height: "100%",
          borderRadius: 16,
          overflow: "hidden",
          justifyContent: "center",
          alignItems: "center",
        },
        viewStyle,
      ]}>
      {status === "loading" && (
        <ActivityIndicator animating size={40} color="#FFFFFF" />
      )}

      {status === "error" && (
        <View
          style={{
            position: "absolute",
            justifyContent: "center",
            alignItems: "center",
          }}>
          <MaterialCommunityIcons name="image-off" size={48} color="#FFFFFF" />
          <Text
            style={[
              {
                color: "#FFFFFF",
                fontSize: 14,
                marginTop: 8,
                textAlign: "center",
              },
              imageErrorTextStyle,
            ]}>
            Failed to load
          </Text>
        </View>
      )}

      <Image
        source={source}
        style={[
          {
            width: "100%",
            height: "100%",
            borderRadius: 16,
            position: "absolute",
          },
          imageStyle,
        ]}
        resizeMode={resizeMode ?? "cover"}
        onLoad={() => {
          setStatus("success");
        }}
        onError={() => {
          setStatus("error");
        }}
      />
    </View>
  );
};

export default ImageFallback;
