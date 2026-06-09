type CurlecErrorType = {
  code: number;
  description: string;
  details: {
    error: Details;
  };
  error: Details;
};

export type Details = {
  code: string;
  description: string;
  metadata: Metadata;
  reason: string;
  source: string;
  step: string;
};

export type Metadata = {
  order_id: string;
  payment_id: string;
};

export default CurlecErrorType;
