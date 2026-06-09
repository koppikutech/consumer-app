import { Href } from "expo-router";

export type RouteNotificationResponse = {
  type: string;
  route: Href;
};

export type RouteWithIDParamsNotificationResponse =
  RouteNotificationResponse & {
    params: Record<string, never>;
  };
