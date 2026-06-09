export type RoomServiceSpot = {
  id: number;
  name: string;
  description: string | null;
};

export type RoomServiceConfig = {
  enabled: boolean;
  /** Hours of the day (0–23) when room service is available at this outlet */
  available_hours: number[];
  spots: RoomServiceSpot[];
};

export type Outlet = {
  code: string;
  name: string;
  address: string;
  distance: number;
  coordinates: Coordinates;
  service_hours: {
    Status: "Open" | "Closed";
    Close: string;
    Open: string;
  };
  room_service?: RoomServiceConfig;
};

export type Coordinates = {
  latitude: number;
  longitude: number;
};
