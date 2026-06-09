interface RequestResponse<T> {
  status: number;
  message: string;
  data: T;
}

export default RequestResponse;
