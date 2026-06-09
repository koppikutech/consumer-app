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
};

export type Coordinates = {
  latitude: number;
  longitude: number;
};
