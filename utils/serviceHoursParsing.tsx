import moment from "moment";
import { Text } from "react-native";

const serviceHoursParsing = (serviceHours?: {
  Status: "Open" | "Closed";
  Open?: string;
  Close?: string;
}) => {
  if (!serviceHours)
    return (
      <Text
        className="text-xs font-jostBold text-primary"
        numberOfLines={1}
        ellipsizeMode="tail">
        Unavailable
      </Text>
    );

  if (
    serviceHours.Status === "Closed" &&
    (!serviceHours.Open || !serviceHours.Close)
  )
    return (
      <Text
        className="text-xs font-jostBold text-primary"
        numberOfLines={1}
        ellipsizeMode="tail">
        Closed
      </Text>
    );

  if (
    serviceHours.Status === "Open" &&
    (!serviceHours.Open || !serviceHours.Close)
  )
    return (
      <Text
        className="text-primary text-xs"
        numberOfLines={1}
        ellipsizeMode="tail">
        <Text className="font-jostBold" numberOfLines={1} ellipsizeMode="tail">
          Open •{" "}
        </Text>
        <Text
          className="font-jostRegular"
          numberOfLines={1}
          ellipsizeMode="tail">
          24 Hours
        </Text>
      </Text>
    );

  if (serviceHours.Status === "Open")
    return (
      <Text
        className="text-primary text-xs"
        numberOfLines={1}
        ellipsizeMode="tail">
        <Text className="font-jostBold" numberOfLines={1} ellipsizeMode="tail">
          Open •{" "}
        </Text>
        <Text
          className="font-jostRegular"
          numberOfLines={1}
          ellipsizeMode="tail">
          Closes at {moment(serviceHours.Close, "HH:mm").format("hh:mm a")}
        </Text>
      </Text>
    );

  return (
    <Text
      className="text-primary text-xs"
      numberOfLines={1}
      ellipsizeMode="tail">
      <Text className="font-jostBold" numberOfLines={1} ellipsizeMode="tail">
        Closed •{" "}
      </Text>
      <Text className="font-jostRegular" numberOfLines={1} ellipsizeMode="tail">
        Opens at {moment(serviceHours.Open, "HH:mm").format("hh:mm a")}
      </Text>
    </Text>
  );
};

export default serviceHoursParsing;
