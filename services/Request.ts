import axios, { AxiosError, AxiosRequestConfig, AxiosResponse } from "axios";

interface ErrorResponse {
  message?: string;
  error?: string;
}

export interface RequestResponse<T = unknown> {
  success: boolean;
  data: T;
  isCancel?: boolean;
  errorMessage?: string;
  isAccountSuspended?: boolean;
}

interface DisplayLoading {
  show: () => void;
  hide: () => void;
}

class Request {
  #base_url: string;
  #config: AxiosRequestConfig;
  #loading: DisplayLoading;
  #logout: () => void;

  constructor(
    base_url: string,
    config: AxiosRequestConfig,
    loading: DisplayLoading,
    logout: () => void
  ) {
    this.#base_url = base_url;
    this.#config = config;
    this.#loading = loading;
    this.#logout = logout;
  }

  addBaseURL = (url: string) => {
    return `${this.#base_url}${url}`;
  };

  addConfig = (config?: AxiosRequestConfig) => {
    return {
      ...this.#config,
      ...config,
    };
  };

  successHandler = <T>(response: AxiosResponse<T>): RequestResponse<T> => {
    return {
      success: true,
      ...response,
      data: response.data,
    };
  };

  errorHandler = <T>(
    response: AxiosError<T & ErrorResponse>
  ): RequestResponse<T> => {
    const isAccountSuspended =
      response?.response?.data?.message === "Account has been suspended" ||
      false;

    if (isAccountSuspended || response?.status === 401) {
      this.#logout();
    }

    return {
      success: isAccountSuspended,
      ...response,
      data: response?.response?.data || (response as unknown as T),
      isCancel: axios.isCancel(response),
      errorMessage:
        response?.response?.data?.message ??
        response?.response?.data?.error ??
        (response?.response as unknown as string) ??
        "Something went wrong. Please try again.",
      isAccountSuspended:
        response?.response?.data?.message === "Account has been suspended",
    };
  };

  get = async <T = unknown>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<RequestResponse<T>> => {
    try {
      this.#loading.show();
      const response = await axios.get<T>(this.addBaseURL(url), {
        ...this.addConfig(config),
      });
      return this.successHandler(response);
    } catch (error) {
      return this.errorHandler(error as AxiosError<T & ErrorResponse>);
    } finally {
      this.#loading.hide();
    }
  };

  post = async <T = unknown>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<RequestResponse<T>> => {
    try {
      this.#loading.show();
      const response = await axios.post<T>(this.addBaseURL(url), data, {
        ...this.addConfig(config),
      });
      return this.successHandler(response);
    } catch (error) {
      return this.errorHandler(error as AxiosError<T & ErrorResponse>);
    } finally {
      this.#loading.hide();
    }
  };

  put = async <T = unknown>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<RequestResponse<T>> => {
    try {
      this.#loading.show();
      const response = await axios.put<T>(this.addBaseURL(url), data, {
        ...this.addConfig(config),
      });
      return this.successHandler(response);
    } catch (error) {
      return this.errorHandler(error as AxiosError<T & ErrorResponse>);
    } finally {
      this.#loading.hide();
    }
  };

  patch = async <T = unknown>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<RequestResponse<T>> => {
    try {
      this.#loading.show();
      const response = await axios.patch<T>(this.addBaseURL(url), data, {
        ...this.addConfig(config),
      });
      return this.successHandler(response);
    } catch (error) {
      return this.errorHandler(error as AxiosError<T & ErrorResponse>);
    } finally {
      this.#loading.hide();
    }
  };

  delete = async <T = unknown>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<RequestResponse<T>> => {
    try {
      this.#loading.show();
      const response = await axios.delete<T>(this.addBaseURL(url), {
        ...this.addConfig(config),
      });
      return this.successHandler(response);
    } catch (error) {
      return this.errorHandler(error as AxiosError<T & ErrorResponse>);
    } finally {
      this.#loading.hide();
    }
  };
}

export default Request;
