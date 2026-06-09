import RequestResponse from "./RequestResponse";

export interface GenerateOTPResponse extends RequestResponse {
  data: {
    min_expire: number;
  };
}

export interface ValidateOTPResponse extends RequestResponse {
  data: {
    token: string;
    customer_info: {
      id: number;
      email: string;
      first_name: string;
      last_name: string;
    };
  };
}
