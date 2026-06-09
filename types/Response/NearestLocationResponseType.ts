import OutletType from "../Model/Outlet/OutletType";

export type NearLocationResponseType = {
  customer: Customer;
  location: Location;
  outlet: OutletType;
  menu: Menu[];
  menu_source: string;
};

export type Customer = {
  id: number;
  name: string;
  coordinates: Coordinates;
};

export type Coordinates = {
  latitude: string;
  longitude: string;
};

export type Location = {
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

export type Menu = {
  title: string;
  icon: string;
  default_icon: string;
  items: Item[];
};

export type Item = {
  Id: number;
  ItemCode: string;
  Title: string;
  BasePrice: number;
  Thumbnail: string;
  Status: "A" | "U";
};
