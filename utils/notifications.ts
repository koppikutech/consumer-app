import { router } from "expo-router";

/**
 * Handles the user interaction when a notification is clicked.
 *
 * This function determines whether the notification includes route parameters
 * and navigates to the appropriate screen using Expo Router.
 *
 * @param {any} data - The data payload from the notification,
 * which includes route information and optional parameters.
 */
export const handleNotificationClick = (
  data: Record<string, string> | undefined | object
) => {
  const rawData = data as Record<string, string>;
  if (!rawData || !rawData.route) return;

  const originalRoute = rawData?.route ?? ""; // keep before mapping
  const route = getMappedRoute(originalRoute);

  // remove "route" key so only params remain
  const rawParams = Object.fromEntries(
    Object.entries(rawData).filter(([k]) => k !== "route")
  );

  const params =
    Object.keys(rawParams).length > 0
      ? getMappedParams(originalRoute, rawParams)
      : undefined;

  if (params) {
    router.navigate({ pathname: route as any, params });
  } else {
    router.push(route as any);
  }
};

function getMappedRoute(route: string): string {
  const key = route.toUpperCase() as keyof typeof ROUTE_MAPPING;
  return ROUTE_MAPPING[key] ?? route;
}

function getMappedParams(route: string, params: Record<string, string>) {
  const key = route.toUpperCase() as keyof typeof ROUTE_PARAMS_MAPPING;
  const paramMapping = ROUTE_PARAMS_MAPPING[key];
  if (!paramMapping) return params;

  return Object.entries(params).reduce((acc, [k, v]) => {
    const mappedKey = (paramMapping as any)[k] ?? k;
    acc[mappedKey] = v;
    return acc;
  }, {} as Record<string, string>);
}

const ROUTE_MAPPING = {
  CAROUSEL: "/(carousel)",
  MENU: "/order",
  "NEREAST OUTLET": "/(outlet)",
  "NEAREST OUTLET": "/(outlet)",
  "OUTLET STATES": "/(outlet)/state-outlets",
  "OUTLETS BY STATE": "/(outlet)/state",
  "ITEM WITH REWARD": "/(product-with-rewards)",
  ITEM: "/(product)",
  PROFILE: "/(profile)",
  "ORDER HISTORY": "/(profile)/order-history",
  REWARDS: "/(rewards)",
  "REWARD DETAILS": "/(rewards)/[item]",
};

const ROUTE_PARAMS_MAPPING = {
  CAROUSEL: {
    id: "id",
  },
  "OUTLETS BY STATE": {
    "STATE NAME": "name",
    "STATE CODE": "code",
  },
  "ITEM WITH REWARD": {
    "ITEM CODE": "ItemCode",
    "REWARD ID": "rewardId",
  },
  ITEM: {
    "ITEM CODE": "ItemCode",
  },
  "REWARD DETAILS": {
    ID: "item",
  },
};
