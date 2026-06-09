type OutletType = {
  code: string;
  name: string;
  address: string;
  city: string;
  postal_code: string;
  country_code: string;
  state_code: string;
  contact: Contact;
  coordinates: Coordinates;
  distance: number;
  service_hours: {
    Status: "Open" | "Closed";
    Close: string;
    Open: string;
  };
};

export type Contact = {
  email: null;
  phone: null;
  mobile: null;
};

export type Coordinates = {
  latitude: number;
  longitude: number;
};

export default OutletType;
